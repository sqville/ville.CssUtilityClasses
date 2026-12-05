#!/usr/bin/env node
/**
 * Ville UI Track 2 Offline / Air-Gapped Qooxdoo v7 Migration Analyzer
 * (`tools/ville-migrate.js` — `STRAT-QX7-02`).
 *
 * Scans any Qooxdoo v7 `source/class` directory, matches every `qx.*` reference
 * against `llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json`, classifies each source
 * file by migration complexity (`Tier 1 Drop-In`, `Tier 2 Property/Layout Update`,
 * `Tier 3 Web-API Native Upgrade`), and outputs a terminal or Markdown report.
 *
 * Usage:
 *   node tools/ville-migrate.js --analyze [source/class/dir] [--out report.md]
 */

const fs = require("fs");
const path = require("path");

const LOCAL_MAP_PATH = path.resolve(__dirname, "QX7_TO_VILLEUI_CLASS_MAP.json");
const REPO_MAP_PATH = path.resolve(
  __dirname,
  "../llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json"
);
const MAP_PATH = fs.existsSync(LOCAL_MAP_PATH) ? LOCAL_MAP_PATH : REPO_MAP_PATH;

function walkJsFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walkJsFiles(full, fileList);
    } else if (entry.endsWith(".js")) {
      fileList.push(full);
    }
  }
  return fileList;
}

function analyzeDirectory(targetDir) {
  const classMapData = JSON.parse(fs.readFileSync(MAP_PATH, "utf8"));
  const mappings = classMapData.classes || {};
  const files = walkJsFiles(targetDir);

  const qxRegex = /\bqx\.[a-zA-Z0-9_.]+/g;
  const ignoredKernelAliases = new Set([
    "qx.Class.define",
    "qx.Interface.define",
    "qx.Mixin.define",
    "qx.Theme.define",
    "qx.core.Object",
    "qx.core.Init",
    "qx.event.type.Event",
    "qx.event.type.Data",
    "qx.util.ResourceManager"
  ]);

  const fileReports = [];
  const summaryCounts = {
    totalFiles: files.length,
    cleanPathBFiles: 0,
    tier1Hits: 0,
    tier2Hits: 0,
    tier3Hits: 0,
    unmappedHits: 0
  };
  const symbolFrequency = new Map();

  for (const file of files) {
    const src = fs.readFileSync(file, "utf8");
    const relPath = path.relative(process.cwd(), file);
    const matches = src.match(qxRegex) || [];
    const findings = [];
    const seenInFile = new Set();

    for (const rawSym of matches) {
      if (ignoredKernelAliases.has(rawSym)) continue;
      // Find longest prefix in mappings
      let matchedKey = null;
      const parts = rawSym.split(".");
      for (let len = parts.length; len >= 2; len--) {
        const candidate = parts.slice(0, len).join(".");
        if (mappings[candidate]) {
          matchedKey = candidate;
          break;
        }
      }

      const key = matchedKey || rawSym;
      if (ignoredKernelAliases.has(key) || seenInFile.has(key)) continue;
      seenInFile.add(key);

      symbolFrequency.set(key, (symbolFrequency.get(key) || 0) + 1);

      if (matchedKey) {
        const info = mappings[matchedKey];
        if (info.tier === "tier1_drop_in") summaryCounts.tier1Hits++;
        else if (info.tier === "tier2_property_or_layout") summaryCounts.tier2Hits++;
        else if (info.tier === "tier3_web_api_native") summaryCounts.tier3Hits++;

        findings.push({
          sourceSymbol: matchedKey,
          targetSymbol: info.target,
          tier: info.tier,
          pattern: info.pattern,
          notes: info.notes
        });
      } else if (rawSym.startsWith("qx.ui.") || rawSym.startsWith("qx.bom.") || rawSym.startsWith("qx.io.")) {
        summaryCounts.unmappedHits++;
        findings.push({
          sourceSymbol: rawSym,
          targetSymbol: "Custom / Review Required",
          tier: "unmapped",
          pattern: "Manual",
          notes: "Inspect usage against Ville UI Path B component catalog."
        });
      }
    }

    if (findings.length === 0) {
      summaryCounts.cleanPathBFiles++;
    } else {
      fileReports.push({ file: relPath, findings });
    }
  }

  return {
    targetDir: path.relative(process.cwd(), targetDir) || ".",
    summaryCounts,
    fileReports,
    topSymbols: Array.from(symbolFrequency.entries()).sort((a, b) => b[1] - a[1])
  };
}

function formatMarkdownReport(report) {
  const s = report.summaryCounts;
  const lines = [
    `# Ville UI (` + "`@villeui/core`" + `) Migration Readiness Report (` + "`STRAT-QX7-02`" + `)`,
    ``,
    `- **Scanned Directory**: \`${report.targetDir}\``,
    `- **Total JS Files Scanned**: **${s.totalFiles}**`,
    `- **Already 100% Path B Clean Files**: **${s.cleanPathBFiles}**`,
    `- **Files Requiring Migration**: **${report.fileReports.length}**`,
    `  - **Tier 1 (1:1 Drop-In Replacement)**: ${s.tier1Hits} symbol occurrences`,
    `  - **Tier 2 (Property / CSS Layout Upgrade)**: ${s.tier2Hits} symbol occurrences`,
    `  - **Tier 3 (Web API Native Upgrade)**: ${s.tier3Hits} symbol occurrences`,
    `  - **Unmapped Legacy Symbols**: ${s.unmappedHits} symbol occurrences`,
    ``
  ];

  if (report.fileReports.length === 0) {
    lines.push(
      `## Status: 100% Ville UI Path B Compliant`,
      `Zero legacy \`qx.ui.*\`, \`qx.bom.*\`, or \`qx.io.*\` dependencies detected.`
    );
    return lines.join("\n");
  }

  lines.push(`## File-by-File Migration Plan`, ``);
  for (const fr of report.fileReports) {
    lines.push(`### \`${fr.file}\``);
    for (const f of fr.findings) {
      lines.push(
        `- **\`${f.sourceSymbol}\`** $\\rightarrow$ **\`${f.targetSymbol}\`** (\`${f.tier}\` · \`${f.pattern}\`): ${f.notes}`
      );
    }
    lines.push(``);
  }

  return lines.join("\n");
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let targetDir = path.resolve(process.cwd(), "source/class/villeuiapp");
  let outPath = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--analyze" && args[i + 1] && !args[i + 1].startsWith("--")) {
      targetDir = path.resolve(process.cwd(), args[++i]);
    } else if (args[i] === "--out" && args[i + 1]) {
      outPath = path.resolve(process.cwd(), args[++i]);
    }
  }

  const report = analyzeDirectory(targetDir);
  const md = formatMarkdownReport(report);
  console.log(md);

  if (outPath) {
    fs.writeFileSync(outPath, md, "utf8");
    console.log(`\n✅ Saved migration report to ${path.relative(process.cwd(), outPath)}`);
  }
}

module.exports = {
  analyzeDirectory,
  formatMarkdownReport
};
