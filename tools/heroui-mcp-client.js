/**
 * Ville UI — Local Hero UI v3 Reference Query & Sync Utility (`tools/heroui-mcp-client.js`)
 *
 * Queries the local `llms/heroui/` (or `node_modules/@heroui/react/docs/`) specification
 * or syncs the latest Hero UI v3 React documentation files from `https://heroui.com/react/`:
 *  - https://heroui.com/react/llms.txt
 *  - https://heroui.com/react/llms-full.txt
 *  - https://heroui.com/react/llms-components.txt
 *  - https://heroui.com/react/llms-patterns.txt
 *
 * Usage:
 *   node tools/heroui-mcp-client.js list
 *   node tools/heroui-mcp-client.js query <ComponentName>
 *   node tools/heroui-mcp-client.js sync-llms
 */

const fs = require("fs");
const path = require("path");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const LLMS_DIR = path.join(PROJECT_ROOT, "llms", "heroui");
const LLMS_TXT_PATH = path.join(LLMS_DIR, "llms.txt");
const LLMS_FULL_PATH = path.join(LLMS_DIR, "llms-full.txt");
const LLMS_COMPONENTS_PATH = path.join(LLMS_DIR, "llms-components.txt");
const LLMS_PATTERNS_PATH = path.join(LLMS_DIR, "llms-patterns.txt");
const PKG_DOCS_DIR = path.join(
  PROJECT_ROOT,
  "node_modules",
  "@heroui",
  "react",
  "docs"
);

function readLocalReference() {
  if (fs.existsSync(LLMS_FULL_PATH)) {
    return fs.readFileSync(LLMS_FULL_PATH, "utf8");
  }
  if (fs.existsSync(LLMS_COMPONENTS_PATH)) {
    return fs.readFileSync(LLMS_COMPONENTS_PATH, "utf8");
  }
  const pkgLlms = path.join(PKG_DOCS_DIR, "llms.txt");
  if (fs.existsSync(pkgLlms)) {
    return fs.readFileSync(pkgLlms, "utf8");
  }
  if (fs.existsSync(LLMS_TXT_PATH)) {
    return fs.readFileSync(LLMS_TXT_PATH, "utf8");
  }
  return "";
}

function queryLocalComponent(query) {
  const needle = String(query || "").trim().toLowerCase();

  // Check if @heroui/react package docs exist locally in node_modules/@heroui/react/docs/components/
  const pkgCompFile = path.join(PKG_DOCS_DIR, "components", `${needle}.md`);
  if (needle && fs.existsSync(pkgCompFile)) {
    console.log(fs.readFileSync(pkgCompFile, "utf8"));
    return;
  }

  const text = readLocalReference();
  if (!text) {
    console.error("No local llms/heroui/llms.txt found.");
    process.exit(1);
  }
  if (!needle) {
    console.log(text);
    return;
  }
  const sections = text.split(/\n(?=## |\n### |# )/);
  const matches = sections.filter((s) => s.toLowerCase().includes(needle));
  if (matches.length === 0) {
    console.log(`No section matching "${query}" in local llms/heroui/.`);
  } else {
    console.log(matches.join("\n\n---\n\n"));
  }
}

async function syncLlmsFromWeb() {
  fs.mkdirSync(LLMS_DIR, { recursive: true });
  const urls = [
    {
      url: "https://heroui.com/react/llms.txt",
      out: LLMS_TXT_PATH
    },
    {
      url: "https://heroui.com/react/llms-full.txt",
      out: LLMS_FULL_PATH
    },
    {
      url: "https://heroui.com/react/llms-components.txt",
      out: LLMS_COMPONENTS_PATH
    },
    {
      url: "https://heroui.com/react/llms-patterns.txt",
      out: LLMS_PATTERNS_PATH
    }
  ];

  for (const item of urls) {
    console.log(`Fetching ${item.url} ...`);
    const res = await fetch(item.url, {
      headers: {
        "User-Agent": "VilleUI-HeroUI-Sync/1.0"
      }
    });
    if (!res.ok) {
      console.warn(`⚠️ Skipped ${item.url} (HTTP ${res.status})`);
      continue;
    }
    const body = await res.text();
    fs.writeFileSync(item.out, body, "utf8");
    console.log(
      `✅ Saved ${path.relative(PROJECT_ROOT, item.out)} (${(
        body.length / 1024
      ).toFixed(1)} KB)`
    );
  }
}

async function main() {
  const [, , cmd = "list", arg1] = process.argv;

  if (cmd === "list") {
    const text = readLocalReference();
    const headings = text
      .split("\n")
      .filter((l) => /^#{1,3}\s+/.test(l))
      .slice(0, 120)
      .join("\n");
    console.log(headings || "No headings found.");
    return;
  }

  if (cmd === "query") {
    queryLocalComponent(arg1);
    return;
  }

  if (cmd === "sync-llms") {
    await syncLlmsFromWeb();
    return;
  }

  queryLocalComponent(cmd);
}

main().catch((err) => {
  console.error("[heroui-mcp-client]", err.message || err);
  process.exit(1);
});
