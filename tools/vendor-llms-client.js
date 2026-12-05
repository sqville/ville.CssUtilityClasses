/**
 * Ville UI — Unified 7-Vendor CSS & LLMs Reference Engine (`tools/vendor-llms-client.js`)
 *
 * Manages local machine-readable `llms/<vendor>/` corpora across all 7 themes in the
 * Ville UI 1.0 Roster (`STRAT-THEME-1.0`):
 *  1. `heroui`     -> Flagship `"ville"` theme (Hero UI v3)
 *  2. `mantine`    -> `"mantine"` theme (Mantine v8/v9)
 *  3. `shadcn`     -> `"shadcn"` theme (shadcn/ui + Tailwind v4 / OKLCH)
 *  4. `materialui` -> `"mui"` theme (Material UI v9)
 *  5. `carbon`     -> `"carbon"` theme (IBM Carbon v11 `@carbon/styles` v1.119.0)
 *  6. `fluent`     -> `"fluent"` theme (Microsoft Fluent 2 / WinUI 3)
 *  7. `obsidian`   -> `"obsidian"` theme (Obsidian Desktop/PWA CSS Variables)
 *
 * Commands:
 *   node tools/vendor-llms-client.js status
 *   node tools/vendor-llms-client.js build-local
 *   node tools/vendor-llms-client.js sync [vendor]
 *   node tools/vendor-llms-client.js query <vendor|all> <searchTerm>
 */

const fs = require("fs");
const path = require("path");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const LLMS_ROOT = path.join(PROJECT_ROOT, "llms");
const RESOURCE_VILLE = path.join(PROJECT_ROOT, "source", "resource", "ville");
const VENDORS_CSS_DIR = path.join(RESOURCE_VILLE, "css", "vendors");
const THEME_CLASS_ROOT = path.join(
  PROJECT_ROOT,
  "source",
  "class",
  "ville",
  "cssuc",
  "theme"
);

const VENDOR_CATALOG = {
  heroui: {
    themeKey: "ville",
    title: "Hero UI v3 (Flagship 'ville' Theme)",
    dir: "heroui",
    mapFile: "ville-map.json",
    cssDir: "ville",
    mcpServer: "@heroui/react-mcp@latest (stdio)",
    remoteFiles: [
      { url: "https://heroui.com/react/llms.txt", filename: "llms.txt" },
      { url: "https://heroui.com/react/llms-full.txt", filename: "llms-full.txt" },
      {
        url: "https://heroui.com/react/llms-components.txt",
        filename: "llms-components.txt"
      },
      {
        url: "https://heroui.com/react/llms-patterns.txt",
        filename: "llms-patterns.txt"
      }
    ]
  },
  mantine: {
    themeKey: "mantine",
    title: "Mantine v8/v9 ('mantine' Theme)",
    dir: "mantine",
    mapFile: "mantine-map.json",
    cssDir: "mantine",
    mcpServer: "@mantine/mcp-server@latest (stdio)",
    nodeModulePkg: "@mantine/core",
    remoteFiles: [
      { url: "https://mantine.dev/llms.txt", filename: "llms.txt" },
      { url: "https://mantine.dev/llms-full.txt", filename: "llms-full.txt" }
    ]
  },
  shadcn: {
    themeKey: "shadcn",
    title: "shadcn/ui ('shadcn' Theme)",
    dir: "shadcn",
    mapFile: "shadcn-map.json",
    cssDir: "shadcn",
    mcpServer: "shadcn@latest mcp (stdio)",
    nodeModulePkg: "shadcn",
    remoteFiles: [
      { url: "https://ui.shadcn.com/llms.txt", filename: "llms.txt" }
    ]
  },
  materialui: {
    themeKey: "mui",
    title: "Material UI v9 ('mui' Theme)",
    dir: "materialui",
    mapFile: "mui-map.json",
    cssDir: "mui",
    mcpServer: "@mui/mcp@latest (stdio)",
    remoteFiles: [
      { url: "https://mui.com/material-ui/llms.txt", filename: "llms.txt" }
    ]
  },
  carbon: {
    themeKey: "carbon",
    title: "IBM Carbon v11 ('carbon' Theme — @carbon/styles)",
    dir: "carbon",
    mapFile: "carbon-map.json",
    cssDir: "carbon",
    mcpServer: "https://mcp.carbondesignsystem.com/mcp (streamable-http)",
    nodeModulePkg: "@carbon/styles",
    remoteFiles: []
  },
  fluent: {
    themeKey: "fluent",
    title: "Microsoft Fluent 2 ('fluent' Theme)",
    dir: "fluent",
    mapFile: "fluent-map.json",
    cssDir: "fluent",
    mcpServer: "Local Fluent 2 Token & Slot Corpus",
    remoteFiles: []
  },
  obsidian: {
    themeKey: "obsidian",
    title: "Obsidian Desktop/PWA ('obsidian' Theme)",
    dir: "obsidian",
    mapFile: "obsidian-map.json",
    cssDir: "obsidian",
    mcpServer: "Local Obsidian Token & Modifier Corpus",
    remoteFiles: []
  }
};

const ALIAS_TO_VENDOR = {
  ville: "heroui",
  heroui: "heroui",
  hero: "heroui",
  mantine: "mantine",
  shadcn: "shadcn",
  mui: "materialui",
  material: "materialui",
  materialui: "materialui",
  carbon: "carbon",
  ibm: "carbon",
  fluent: "fluent",
  fluent2: "fluent",
  obsidian: "obsidian"
};

function resolveVendorKey(input) {
  const clean = String(input || "").trim().toLowerCase();
  return ALIAS_TO_VENDOR[clean] || null;
}

function extractAppearanceMappings(themeKey) {
  const appJsPath = path.join(THEME_CLASS_ROOT, themeKey, "Appearance.js");
  if (!fs.existsSync(appJsPath)) return [];
  const text = fs.readFileSync(appJsPath, "utf8");
  const results = [];

  // Match appearance keys and their primary cssUtilityClass strings
  const blockRe =
    /(?:^|\n)\s{4}(?:"([^"]+)"|([a-zA-Z0-9_-]+))\s*:\s*\{([\s\S]*?)\n\s{4}\}/g;
  let m;
  while ((m = blockRe.exec(text)) !== null) {
    const key = m[1] || m[2];
    const body = m[3];
    const clsMatches = Array.from(
      body.matchAll(/cssUtilityClass\s*:\s*["'`]([^"'`]+)["'`]/g)
    ).map((x) => x[1].trim());
    const uniqueCls = Array.from(new Set(clsMatches));
    results.push({
      selector: key,
      classes: uniqueCls.length > 0 ? uniqueCls.join(" | ") : "(state/dynamic)"
    });
  }
  return results;
}

function extractCssVariablesAndSelectors(cssText) {
  const vars = [];
  const varRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = varRe.exec(cssText)) !== null) {
    if (vars.length < 180) {
      vars.push(`- \`${m[1]}\`: \`${m[2].trim()}\``);
    }
  }

  const selectors = [];
  const selRe = /^([.#a-zA-Z0-9_[\]="':\-\s,>+~]+)\s*\{/gm;
  while ((m = selRe.exec(cssText)) !== null) {
    const sel = m[1].trim().replace(/\s+/g, " ");
    if (
      sel &&
      !sel.startsWith("@") &&
      !sel.startsWith("/*") &&
      !selectors.includes(sel) &&
      selectors.length < 150
    ) {
      selectors.push(`- \`${sel}\``);
    }
  }

  return { vars, selectors };
}

function inspectInstalledNodeModule(pkgName) {
  if (!pkgName) return null;
  const pkgJsonPath = path.join(
    PROJECT_ROOT,
    "node_modules",
    ...pkgName.split("/"),
    "package.json"
  );
  if (!fs.existsSync(pkgJsonPath)) return null;
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));
    const pkgDir = path.dirname(pkgJsonPath);
    const extraNotes = [];

    if (pkgName === "@carbon/styles") {
      const scssCompDir = path.join(pkgDir, "scss", "components");
      if (fs.existsSync(scssCompDir)) {
        const comps = fs
          .readdirSync(scssCompDir, { withFileTypes: true })
          .filter((d) => d.isDirectory())
          .map((d) => d.name)
          .sort();
        extraNotes.push(
          `### Installed \`@carbon/styles\` v${pkg.version} Components (${comps.length} SCSS modules in \`node_modules/@carbon/styles/scss/components/\`)\n` +
            comps
              .map((c) => `- \`@carbon/styles/scss/components/${c}\` (\`.cds--${c}\`)`)
              .join("\n")
        );
      }
    } else if (pkgName === "@mantine/core") {
      const esmCompDir = path.join(pkgDir, "esm", "components");
      if (fs.existsSync(esmCompDir)) {
        const comps = fs
          .readdirSync(esmCompDir, { withFileTypes: true })
          .filter((d) => d.isDirectory())
          .map((d) => d.name)
          .sort();
        extraNotes.push(
          `### Installed \`@mantine/core\` v${pkg.version} Components (${comps.length} components in \`node_modules/@mantine/core/esm/components/\`)\n` +
            comps.map((c) => `- \`${c}\` (\`.mantine-${c}-root\`)`).join("\n")
        );
      }
    }

    return {
      version: pkg.version,
      description: pkg.description || "",
      extraMarkdown: extraNotes.join("\n\n")
    };
  } catch (_) {
    return null;
  }
}

function buildLocalVendorReference(vendorKey) {
  const cfg = VENDOR_CATALOG[vendorKey];
  const vendorDir = path.join(LLMS_ROOT, cfg.dir);
  fs.mkdirSync(vendorDir, { recursive: true });

  const tokensCssPath = path.join(VENDORS_CSS_DIR, cfg.cssDir, "tokens.css");
  const compsCssPath = path.join(VENDORS_CSS_DIR, cfg.cssDir, "components.css");

  const appearanceMappings = extractAppearanceMappings(cfg.themeKey);
  const tokensCss = fs.existsSync(tokensCssPath)
    ? fs.readFileSync(tokensCssPath, "utf8")
    : "";
  const compsCss = fs.existsSync(compsCssPath)
    ? fs.readFileSync(compsCssPath, "utf8")
    : "";

  const tokenExtract = extractCssVariablesAndSelectors(tokensCss);
  const compExtract = extractCssVariablesAndSelectors(compsCss);
  const pkgInfo = inspectInstalledNodeModule(cfg.nodeModulePkg);

  const mapLines = appearanceMappings.map(
    (entry) => `| \`${entry.selector}\` | \`${entry.classes}\` |`
  );

  const md = [
    `# ${cfg.title} — Ville UI 1.0 Theme Parity & LLM Specification`,
    ``,
    `- **Ville UI Theme Key**: \`"${cfg.themeKey}"\``,
    `- **Appearance Class**: \`ville.cssuc.theme.${cfg.themeKey}.Appearance\` (${appearanceMappings.length} appearance entries)`,
    `- **CSS Slice Map**: \`source/resource/ville/${cfg.mapFile}\``,
    `- **Layer 2 Token Sheet**: \`source/resource/ville/css/vendors/${cfg.cssDir}/tokens.css\``,
    `- **Layer 2 Component Sheet**: \`source/resource/ville/css/vendors/${cfg.cssDir}/components.css\``,
    `- **Emitted CSS Bundle**: \`compiled/source/resource/villeuiapp/css/bundle.${cfg.themeKey}.min.css\``,
    `- **MCP / Reference Channel**: \`${cfg.mcpServer}\``,
    pkgInfo
      ? `- **Installed Local NPM Package**: \`${cfg.nodeModulePkg}@${pkgInfo.version}\``
      : null,
    ``,
    `## 1. Ville UI Appearance Selector -> Vendor Class Mapping (\`ville.cssuc.theme.${cfg.themeKey}.Appearance\`)`,
    ``,
    `| Ville UI Appearance Selector | Vendor CSS Class / Utility Mapping |`,
    `| :--- | :--- |`,
    ...mapLines,
    ``,
    `## 2. Layer 2 Design Tokens (\`vendors/${cfg.cssDir}/tokens.css\`)`,
    ``,
    ...(tokenExtract.vars.length > 0
      ? tokenExtract.vars
      : ["*(Uses global or inline tokens)*"]),
    ``,
    `## 3. Layer 2 Component Selectors (\`vendors/${cfg.cssDir}/components.css\`)`,
    ``,
    ...(compExtract.selectors.length > 0
      ? compExtract.selectors
      : ["*(Uses Layer 1 + utility mappings)*"]),
    pkgInfo && pkgInfo.extraMarkdown
      ? `\n## 4. Local Node Modules Inventory\n\n${pkgInfo.extraMarkdown}`
      : ""
  ]
    .filter((l) => l !== null)
    .join("\n");

  const refPath = path.join(vendorDir, "ville-theme-reference.md");
  fs.writeFileSync(refPath, md, "utf8");

  const llmsTxtPath = path.join(vendorDir, "llms.txt");
  if (!fs.existsSync(llmsTxtPath) || cfg.remoteFiles.length === 0) {
    fs.writeFileSync(llmsTxtPath, md, "utf8");
  }

  return {
    vendorKey,
    themeKey: cfg.themeKey,
    refPath,
    llmsTxtPath,
    mapCount: appearanceMappings.length,
    tokenCount: tokenExtract.vars.length,
    selectorCount: compExtract.selectors.length
  };
}

function buildAllLocalReferences() {
  const results = [];
  for (const key of Object.keys(VENDOR_CATALOG)) {
    results.push(buildLocalVendorReference(key));
  }
  return results;
}

async function syncVendorFromWeb(vendorKey) {
  const cfg = VENDOR_CATALOG[vendorKey];
  if (!cfg) {
    throw new Error(`Unknown vendor '${vendorKey}'`);
  }
  const vendorDir = path.join(LLMS_ROOT, cfg.dir);
  fs.mkdirSync(vendorDir, { recursive: true });

  for (const item of cfg.remoteFiles || []) {
    const outPath = path.join(vendorDir, item.filename);
    try {
      console.log(`[${cfg.themeKey}] Fetching ${item.url} ...`);
      const res = await fetch(item.url, {
        headers: { "User-Agent": "VilleUI-Vendor-LLMs-Sync/1.0" }
      });
      if (!res.ok) {
        console.warn(
          `⚠️ [${cfg.themeKey}] Skipped ${item.url} (HTTP ${res.status})`
        );
        continue;
      }
      const body = await res.text();
      fs.writeFileSync(outPath, body, "utf8");
      console.log(
        `✅ [${cfg.themeKey}] Saved ${path.relative(PROJECT_ROOT, outPath)} (${(
          body.length / 1024
        ).toFixed(1)} KB)`
      );
    } catch (err) {
      console.warn(
        `⚠️ [${cfg.themeKey}] Could not fetch ${item.url}: ${err.message || err}`
      );
    }
  }

  buildLocalVendorReference(vendorKey);
}

function printStatus() {
  console.log(
    "=============================================================================="
  );
  console.log(
    " Ville UI 1.0 — 7-Theme Vendor LLMs.txt & MCP Corpus Status (STRAT-THEME-1.0)"
  );
  console.log(
    "=============================================================================="
  );
  for (const [, cfg] of Object.entries(VENDOR_CATALOG)) {
    const dirPath = path.join(LLMS_ROOT, cfg.dir);
    const files = fs.existsSync(dirPath)
      ? fs.readdirSync(dirPath).filter((f) => !f.startsWith("."))
      : [];
    const fileSummaries = files.map((f) => {
      const st = fs.statSync(path.join(dirPath, f));
      return `${f} (${(st.size / 1024).toFixed(1)} KB)`;
    });
    console.log(
      `• [${cfg.themeKey.padEnd(8)}] ${cfg.title}\n` +
        `    MCP:   ${cfg.mcpServer}\n` +
        `    Files: ${fileSummaries.length ? fileSummaries.join(", ") : "none"}`
    );
  }
  console.log(
    "=============================================================================="
  );
}

function queryVendorCorpus(vendorArg, searchTerm) {
  const keys =
    !vendorArg || vendorArg === "all"
      ? Object.keys(VENDOR_CATALOG)
      : [resolveVendorKey(vendorArg)].filter(Boolean);

  if (keys.length === 0) {
    console.error(
      `Unknown vendor '${vendorArg}'. Valid vendors: ville/heroui, mantine, shadcn, mui/materialui, carbon, fluent, obsidian, or all.`
    );
    process.exit(1);
  }

  const needle = String(searchTerm || "").trim().toLowerCase();

  for (const k of keys) {
    const cfg = VENDOR_CATALOG[k];
    const dirPath = path.join(LLMS_ROOT, cfg.dir);
    if (!fs.existsSync(dirPath)) continue;

    const candidateFiles = [
      "llms-components.txt",
      "llms-full.txt",
      "llms.txt",
      "ville-theme-reference.md"
    ];

    let combined = "";
    for (const f of candidateFiles) {
      const fp = path.join(dirPath, f);
      if (fs.existsSync(fp)) {
        combined += "\n" + fs.readFileSync(fp, "utf8");
        break;
      }
    }
    const refFp = path.join(dirPath, "ville-theme-reference.md");
    if (
      fs.existsSync(refFp) &&
      !combined.includes("Ville UI Appearance Selector")
    ) {
      combined += "\n" + fs.readFileSync(refFp, "utf8");
    }

    if (!needle) {
      console.log(`\n=== [${cfg.themeKey}] ${cfg.title} ===`);
      console.log(
        combined
          .split("\n")
          .filter((l) => /^#{1,3}\s+/.test(l))
          .slice(0, 60)
          .join("\n")
      );
      continue;
    }

    const sections = combined.split(/\n(?=## |\n### |# )/);
    const hits = sections.filter((s) => s.toLowerCase().includes(needle));
    if (hits.length > 0) {
      console.log(
        `\n=== [${cfg.themeKey}] ${cfg.title} (${hits.length} matching section(s)) ===\n`
      );
      console.log(hits.slice(0, 4).join("\n\n---\n\n"));
    }
  }
}

async function main() {
  const [, , cmd = "status", arg1, arg2] = process.argv;

  if (cmd === "status" || cmd === "list") {
    printStatus();
    return;
  }

  if (cmd === "build-local") {
    const built = buildAllLocalReferences();
    for (const b of built) {
      console.log(
        `✅ [${b.themeKey.padEnd(8)}] Generated ${path.relative(
          PROJECT_ROOT,
          b.refPath
        )} (${b.mapCount} appearance entries, ${b.tokenCount} tokens, ${
          b.selectorCount
        } rules)`
      );
    }
    printStatus();
    return;
  }

  if (cmd === "sync") {
    const targetKey = arg1 ? resolveVendorKey(arg1) : null;
    const keys = targetKey ? [targetKey] : Object.keys(VENDOR_CATALOG);
    for (const k of keys) {
      await syncVendorFromWeb(k);
    }
    printStatus();
    return;
  }

  if (cmd === "query") {
    if (!arg2 && arg1) {
      queryVendorCorpus("all", arg1);
    } else {
      queryVendorCorpus(arg1, arg2);
    }
    return;
  }

  queryVendorCorpus("all", cmd);
}

main().catch((err) => {
  console.error("[vendor-llms-client]", err.message || err);
  process.exit(1);
});
