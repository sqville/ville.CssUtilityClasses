/**
 * VCU & Ville UI Master Atlas — Local Query CLI & MCP Server (`tools/vcu-mindmap-mcp.js`)
 *
 * Reads `llms/atlas/vcu-atlas.json` and `llms/atlas/web-and-qx79.json` plus live
 * filesystem telemetry across:
 *   1. /Users/sqville/Documents/My Projects/ville/ville.CssUtilityClasses
 *   2. /Users/sqville/Documents/SQville/Ville Software
 *   3. /Users/sqville/Herd
 *
 * Usage:
 *   node tools/vcu-mindmap-mcp.js status
 *   node tools/vcu-mindmap-mcp.js attention
 *   node tools/vcu-mindmap-mcp.js toe-hold [ATTN-01]
 *   node tools/vcu-mindmap-mcp.js standards
 *   node tools/vcu-mindmap-mcp.js qx79
 *   node tools/vcu-mindmap-mcp.js query <keyword>
 *   node tools/vcu-mindmap-mcp.js build
 *   node tools/vcu-mindmap-mcp.js mcp
 */

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const ATLAS_DIR = path.join(PROJECT_ROOT, "llms", "atlas");
const ATLAS_JSON_PATH = path.join(ATLAS_DIR, "vcu-atlas.json");
const WEB_QX_JSON_PATH = path.join(ATLAS_DIR, "web-and-qx79.json");
const ATLAS_LLMS_PATH = path.join(ATLAS_DIR, "llms.txt");
const VAULT_DASHBOARD_PATH =
  "/Users/sqville/Documents/SQville/Ville Software/Ville Software/Ville UI/00_Canvases & Hubs/VCU - Master Navigation Atlas.md";

function loadAtlas() {
  const atlas = JSON.parse(fs.readFileSync(ATLAS_JSON_PATH, "utf8"));
  if (fs.existsSync(WEB_QX_JSON_PATH)) {
    const webQx = JSON.parse(fs.readFileSync(WEB_QX_JSON_PATH, "utf8"));
    atlas.webStandardsMatrix = webQx.webStandardsMatrix;
    atlas.qx79CoverageMatrix = webQx.qx79CoverageMatrix;
  }
  return atlas;
}

function getLiveRepoTelemetry() {
  const uiDir = path.join(PROJECT_ROOT, "source", "class", "ville", "ui");
  const themeDir = path.join(PROJECT_ROOT, "source", "class", "ville", "theme");
  const llmsDir = path.join(PROJECT_ROOT, "llms");

  const safeDirs = (dir) =>
    fs.existsSync(dir)
      ? fs
          .readdirSync(dir, { withFileTypes: true })
          .filter((d) => d.isDirectory() && !d.name.startsWith("."))
          .map((d) => d.name)
      : [];

  return {
    uiNamespaces: safeDirs(uiDir),
    themes: safeDirs(themeDir),
    llmCorpora: safeDirs(llmsDir),
    xmindExists: fs.existsSync(
      path.join(PROJECT_ROOT, "VCU_and_Ville_UI_Master_MindMap.xmind")
    )
  };
}

function formatStatusReport(atlas) {
  const live = getLiveRepoTelemetry();
  const lines = [];
  lines.push(`# ${atlas.meta.title} (${atlas.meta.overallCompletionPct}% Overall)`);
  lines.push(`Active Climb: ${atlas.meta.activeReleaseTarget}`);
  lines.push(
    `Live Repo Check: ${live.uiNamespaces.length} ville.ui.* folders | ${live.themes.length} themes | ${live.llmCorpora.length} llms/ folders | Xmind 6-Sheet Workbook: ${live.xmindExists ? "READY" : "PENDING"}`
  );
  if (atlas.webStandardsMatrix && atlas.qx79CoverageMatrix) {
    lines.push(
      `Standards & Parity: Baseline 2025 = ${atlas.webStandardsMatrix.overallBaseline2025Pct}% (${atlas.webStandardsMatrix.approvedBaseline2026ExceptionsLive} Baseline 2026 Exceptions Live) | Qooxdoo v7.9 Core = ${atlas.qx79CoverageMatrix.coreRuntimeParityPct}% | Widget Browser = ${atlas.qx79CoverageMatrix.widgetBrowserParityPct}%`
    );
  }
  lines.push("");
  lines.push("## Verified Wins Banked");
  for (const w of atlas.winsSnapshot) {
    lines.push(`- [DONE] ${w}`);
  }
  lines.push("");
  lines.push("## 7 Ecosystem Pillars");
  for (const p of atlas.pillars) {
    lines.push(`- ${p.title} -> ${p.completionPct}% Done (${p.quality})`);
    lines.push(`  Path: ${p.path}`);
    lines.push(`  Delta: ${p.delta}`);
  }
  return lines.join("\n");
}

function formatAttentionReport(atlas) {
  const lines = ["# VCU & Ville UI Attention Radar (Ranked P0 -> P2)", ""];
  for (const a of atlas.attentionRadar) {
    lines.push(`## ${a.id} [${a.priority}] — ${a.title} (${a.completionPct}% Done)`);
    lines.push(`- Where: ${a.where}`);
    lines.push(`- Why it needs attention: ${a.whyUrgent}`);
    lines.push(`- Remaining delta: ${a.delta}`);
    lines.push(`- <2-Min Toe-Hold: ${a.toeHoldUnder2Min}`);
    lines.push("");
  }
  return lines.join("\n");
}

function formatToeHold(atlas, idFilter) {
  const needle = String(idFilter || "").trim().toUpperCase();
  const list = needle
    ? atlas.attentionRadar.filter((a) => a.id.toUpperCase() === needle)
    : atlas.attentionRadar.slice(0, 2);

  if (list.length === 0) {
    return `No Attention Radar item matching "${idFilter}". Valid IDs: ${atlas.attentionRadar
      .map((a) => a.id)
      .join(", ")}`;
  }

  return list
    .map(
      (a) =>
        `⚡ ${a.id} (${a.priority})\n` +
        `   Goal: ${a.title} [${a.completionPct}% -> 100%]\n` +
        `   Open: ${a.where}\n` +
        `   <2-Min Micro-Slice Toe-Hold: ${a.toeHoldUnder2Min}`
    )
    .join("\n\n");
}

function formatRoadmap(atlas) {
  const lines = ["# 7 West Texas Mountain Ranges Release Roadmap", ""];
  for (const m of atlas.mountainRoadmap) {
    lines.push(
      `- ${m.order}. ${m.version} ${m.codename} — ${m.completionPct}% (${m.status})\n` +
        `  Scope: ${m.theme}\n` +
        `  Delta: ${m.remainingDelta}`
    );
  }
  return lines.join("\n");
}

function formatWebStandards(atlas) {
  const ws = atlas.webStandardsMatrix;
  if (!ws) return "No webStandardsMatrix loaded.";
  const lines = [
    `# Ville UI Web Standards, Baseline 2025 (${ws.overallBaseline2025Pct}%) & Baseline 2026 Matrix`,
    ws.summary,
    ""
  ];
  for (const g of ws.groups) {
    lines.push(`## ${g.title} — ${g.completionPct}% (${g.status})`);
    lines.push(g.notes);
    for (const it of g.items) {
      lines.push(
        `- **${it.spec}** [${it.baseline}] -> ${it.status}\n` +
          `  Where: ${it.where}\n` +
          `  Replaces: ${it.replaces}`
      );
    }
    lines.push("");
  }
  return lines.join("\n");
}

function formatQx79Coverage(atlas) {
  const qx = atlas.qx79CoverageMatrix;
  if (!qx) return "No qx79CoverageMatrix loaded.";
  const lines = [
    `# Qooxdoo v7.9.3 Coverage & Parity Matrix (Core Runtime: ${qx.coreRuntimeParityPct}% | Widget Browser: ${qx.widgetBrowserParityPct}%)`,
    qx.summary,
    ""
  ];
  for (const c of qx.categories) {
    lines.push(`## ${c.title} — ${c.coveragePct}% (${c.status})`);
    for (const d of c.details) {
      lines.push(`- ${d}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

function searchAtlas(atlas, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) {
    return formatStatusReport(atlas);
  }
  const hits = [];

  for (const p of atlas.pillars) {
    const pBlob = JSON.stringify(p).toLowerCase();
    if (pBlob.includes(q)) {
      for (const item of p.items) {
        if (JSON.stringify(item).toLowerCase().includes(q) || p.title.toLowerCase().includes(q)) {
          hits.push(
            `[Pillar: ${p.title}]\n` +
              `  Item: ${item.name} (${item.completionPct}% — ${item.status})\n` +
              `  Path: ${item.path}\n` +
              `  Quality: ${item.quality}\n` +
              `  Relates To: ${item.relatesTo}\n` +
              `  Big Picture: ${item.bigPicture}\n` +
              `  Delta: ${item.delta}`
          );
        }
      }
    }
  }

  for (const a of atlas.attentionRadar) {
    if (JSON.stringify(a).toLowerCase().includes(q)) {
      hits.push(
        `[Attention Radar: ${a.id} — ${a.priority}]\n` +
          `  Title: ${a.title} (${a.completionPct}%)\n` +
          `  Where: ${a.where}\n` +
          `  Toe-Hold (<2m): ${a.toeHoldUnder2Min}`
      );
    }
  }

  if (atlas.webStandardsMatrix) {
    for (const g of atlas.webStandardsMatrix.groups) {
      for (const it of g.items) {
        if (JSON.stringify(it).toLowerCase().includes(q) || g.title.toLowerCase().includes(q)) {
          hits.push(
            `[Web Standard — ${g.title}]\n` +
              `  Spec: ${it.spec} (${it.baseline})\n` +
              `  Status: ${it.status} | Where: ${it.where}\n` +
              `  Replaces: ${it.replaces}`
          );
        }
      }
    }
  }

  if (atlas.qx79CoverageMatrix) {
    for (const c of atlas.qx79CoverageMatrix.categories) {
      for (const d of c.details) {
        if (d.toLowerCase().includes(q) || c.title.toLowerCase().includes(q)) {
          hits.push(`[Qooxdoo v7.9 — ${c.title} (${c.coveragePct}%)]\n  ${d}`);
        }
      }
    }
  }

  for (const r of atlas.directoryInventory.villeRepos) {
    if (JSON.stringify(r).toLowerCase().includes(q)) {
      hits.push(
        `[Ville Repo: ${r.name}] Category: ${r.category} (${r.pct}%) — ${r.verdict}`
      );
    }
  }

  for (const h of atlas.directoryInventory.herdProjects) {
    if (JSON.stringify(h).toLowerCase().includes(q)) {
      hits.push(
        `[Herd Laravel Project: ${h.name}] Role: ${h.role} (${h.pct}%) — ${h.stack}`
      );
    }
  }

  for (const m of atlas.mountainRoadmap) {
    if (JSON.stringify(m).toLowerCase().includes(q)) {
      hits.push(
        `[Mountain Milestone: ${m.version} ${m.codename}] ${m.completionPct}% (${m.status}) — ${m.theme} | Delta: ${m.remainingDelta}`
      );
    }
  }

  if (hits.length === 0) {
    return `No matches in VCU Atlas for "${query}".`;
  }
  return hits.join("\n\n");
}

function buildMarkdownArtifacts(atlas) {
  fs.mkdirSync(ATLAS_DIR, { recursive: true });
  const fullDoc = [
    formatStatusReport(atlas),
    "",
    formatAttentionReport(atlas),
    "",
    formatWebStandards(atlas),
    "",
    formatQx79Coverage(atlas),
    "",
    formatRoadmap(atlas)
  ].join("\n");

  fs.writeFileSync(ATLAS_LLMS_PATH, fullDoc, "utf8");
  console.log(`✅ Wrote ${path.relative(PROJECT_ROOT, ATLAS_LLMS_PATH)}`);

  const vaultDir = path.dirname(VAULT_DASHBOARD_PATH);
  if (fs.existsSync(vaultDir)) {
    const obsidianNote = [
      "---",
      "title: VCU - Master Navigation Atlas",
      "tags: [vcu, ville-ui, atlas, mindmap, baseline-2025, baseline-2026, qooxdoo-7-9]",
      `updated: ${atlas.meta.updated}`,
      "---",
      "",
      "> Companion Markdown index to the **6-Sheet `VCU_and_Ville_UI_Master_MindMap.xmind`** workbook (located in this folder and at the Vault root) and the local **`vcu-atlas` MCP server**.",
      "",
      fullDoc
    ].join("\n");
    fs.writeFileSync(VAULT_DASHBOARD_PATH, obsidianNote, "utf8");
    console.log(`✅ Wrote Obsidian hub note: ${VAULT_DASHBOARD_PATH}`);
  }
}

function getMcpToolsList() {
  return [
    {
      name: "get_ecosystem_overview",
      description:
        "Returns the complete VCU & Ville UI 7-Pillar overview, verified wins, paths, quality ratings, and completion percentages.",
      inputSchema: { type: "object", properties: {} }
    },
    {
      name: "get_attention_radar",
      description:
        "Returns the ranked P0->P2 Attention Radar showing what desperately needs attention, exact macOS paths, remaining deltas, and <2-minute micro-slice toe-holds.",
      inputSchema: { type: "object", properties: {} }
    },
    {
      name: "get_toehold",
      description:
        "Returns the zero-friction <2-minute micro-slice toe-hold for a specific Attention ID (ATTN-01..ATTN-08) or top 2 options.",
      inputSchema: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Optional Attention ID such as ATTN-01, ATTN-02, or ATTN-08"
          }
        }
      }
    },
    {
      name: "get_web_standards_baseline",
      description:
        "Returns Ville UI's HTML5, Modern CSS, Web API Baseline 2025, and Web API Baseline 2026 matrix (live features, STRAT-EXC exceptions, and parked post-1.0 APIs).",
      inputSchema: { type: "object", properties: {} }
    },
    {
      name: "get_qx79_coverage",
      description:
        "Returns Ville UI's Qooxdoo v7.9.3 Core Runtime (100%) and Widget Browser (94%) coverage matrix, including remaining compile.json excluded gaps and intentional modernizations.",
      inputSchema: { type: "object", properties: {} }
    },
    {
      name: "search_vcu_atlas",
      description:
        "Searches across all 18 Ville repos, 7 Herd Laravel kits, Obsidian vault folders, Web APIs, Qooxdoo v7.9 mappings, themes, widgets, and milestones.",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "Keyword, Web API, or component/repo name" }
        },
        required: ["query"]
      }
    },
    {
      name: "get_mountain_roadmap",
      description:
        "Returns the 7 West Texas Mountain Range release roadmap (v0.1 Hueco through v1.0 Guadalupe) with completion % and remaining deltas.",
      inputSchema: { type: "object", properties: {} }
    }
  ];
}

function handleRpcMessage(msg) {
  if (!msg || typeof msg !== "object") return null;
  const atlas = loadAtlas();

  if (msg.method === "initialize") {
    return {
      jsonrpc: "2.0",
      id: msg.id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "vcu-atlas", version: "1.1.0" }
      }
    };
  }

  if (msg.method === "notifications/initialized") {
    return null;
  }

  if (msg.method === "tools/list") {
    return {
      jsonrpc: "2.0",
      id: msg.id,
      result: { tools: getMcpToolsList() }
    };
  }

  if (msg.method === "tools/call") {
    const params = msg.params || {};
    const toolName = params.name;
    const args = params.arguments || {};
    let text = "";

    if (toolName === "get_ecosystem_overview") {
      text = formatStatusReport(atlas);
    } else if (toolName === "get_attention_radar") {
      text = formatAttentionReport(atlas);
    } else if (toolName === "get_toehold") {
      text = formatToeHold(atlas, args.id);
    } else if (toolName === "get_web_standards_baseline") {
      text = formatWebStandards(atlas);
    } else if (toolName === "get_qx79_coverage") {
      text = formatQx79Coverage(atlas);
    } else if (toolName === "search_vcu_atlas") {
      text = searchAtlas(atlas, args.query);
    } else if (toolName === "get_mountain_roadmap") {
      text = formatRoadmap(atlas);
    } else {
      return {
        jsonrpc: "2.0",
        id: msg.id,
        error: { code: -32601, message: `Unknown tool: ${toolName}` }
      };
    }

    return {
      jsonrpc: "2.0",
      id: msg.id,
      result: {
        content: [{ type: "text", text }]
      }
    };
  }

  if (msg.id !== undefined) {
    return {
      jsonrpc: "2.0",
      id: msg.id,
      result: {}
    };
  }
  return null;
}

function startMcpServer() {
  const rl = readline.createInterface({
    input: process.stdin,
    terminal: false
  });

  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("Content-Length:")) return;
    try {
      const parsed = JSON.parse(trimmed);
      const response = handleRpcMessage(parsed);
      if (response) {
        process.stdout.write(JSON.stringify(response) + "\n");
      }
    } catch (_err) {
      // Ignore non-JSON header lines
    }
  });
}

function main() {
  const [, , cmd = "status", arg1] = process.argv;

  if (cmd === "mcp") {
    startMcpServer();
    return;
  }

  const atlas = loadAtlas();

  if (cmd === "build") {
    buildMarkdownArtifacts(atlas);
    return;
  }
  if (cmd === "status") {
    console.log(formatStatusReport(atlas));
    return;
  }
  if (cmd === "attention") {
    console.log(formatAttentionReport(atlas));
    return;
  }
  if (cmd === "toe-hold" || cmd === "toehold") {
    console.log(formatToeHold(atlas, arg1));
    return;
  }
  if (cmd === "standards" || cmd === "baseline") {
    console.log(formatWebStandards(atlas));
    return;
  }
  if (cmd === "qx79" || cmd === "qooxdoo") {
    console.log(formatQx79Coverage(atlas));
    return;
  }
  if (cmd === "roadmap") {
    console.log(formatRoadmap(atlas));
    return;
  }
  if (cmd === "query") {
    console.log(searchAtlas(atlas, arg1));
    return;
  }

  console.log(searchAtlas(atlas, cmd));
}

main();
