#!/usr/bin/env node
/**
 * Ville UI v1.0 (`Guadalupe`) Dogfooded Static Site Generator (`ATTN-07` — `STRAT-BUILD-03`)
 * (`tools/build-ssg-site.js` — `npm run build:ssg`).
 *
 * Uses `@villeui/core` + `@villeui/core/ssr` (`ville.html.Serializer.renderToString`)
 * and our Flagship Green `"ville"` theme (`dist/villeui.css`) to dogfood Ville UI's
 * own OOP widget catalog in headless Node.js and emit production static HTML pages
 * for `VilleSoftware.com` and `villeui.com` into `/Users/sqville/Documents/My Projects/ville/villewebsite/dist/`.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_OUT_DIR = path.resolve(ROOT, "../villewebsite/dist");

function buildSsgSites(options = {}) {
  const outDir = path.resolve(ROOT, options.out || DEFAULT_OUT_DIR);
  fs.mkdirSync(path.join(outDir, "projects"), { recursive: true });
  fs.mkdirSync(path.join(outDir, "villeui"), { recursive: true });
  fs.mkdirSync(path.join(outDir, "services"), { recursive: true });
  fs.mkdirSync(path.join(outDir, "assets"), { recursive: true });

  const ssr = require(path.join(ROOT, "dist/ssr.cjs"));
  const core = require(path.join(ROOT, "dist/index.cjs"));
  const { renderToString } = ssr;
  const {
    ville,
    qx,
    VStack,
    HGroup,
    SimpleGrid,
    Box,
    Paper,
    Divider,
    Title,
    Text,
    Button,
    Anchor,
    NavLink,
    Tag,
    SimpleTable
  } = core;

  // Activate Flagship Green "ville" theme for SSR class resolution
  const appMgr = qx?.theme?.manager?.Appearance?.getInstance?.();
  if (appMgr && ville?.theme?.ville?.Appearance) {
    appMgr.setTheme(ville.theme.ville.Appearance);
  }

  // Copy dist/villeui.css & villeui_logo.svg into static assets/
  const cssSrc = path.join(ROOT, "dist/villeui.css");
  if (fs.existsSync(cssSrc)) {
    fs.copyFileSync(cssSrc, path.join(outDir, "assets/villeui.css"));
  }
  const logoSrc = path.join(ROOT, "source/resource/villeuiapp/images/villeui_logo.svg");
  if (fs.existsSync(logoSrc)) {
    fs.copyFileSync(logoSrc, path.join(outDir, "assets/villeui_logo.svg"));
  }
  // Also publish client-agnostic LLM Evaluation Pack under /llms/ for hosted LLM evaluation
  const llmsOutDir = path.join(outDir, "llms");
  fs.mkdirSync(llmsOutDir, { recursive: true });
  const evalSrc = path.join(ROOT, "llms/evaluation/llms-villeui-v1-evaluator.md");
  if (fs.existsSync(evalSrc)) {
    fs.copyFileSync(evalSrc, path.join(llmsOutDir, "llms-villeui-v1-evaluator.md"));
  }
  const mapSrc = path.join(ROOT, "llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json");
  if (fs.existsSync(mapSrc)) {
    fs.copyFileSync(mapSrc, path.join(llmsOutDir, "QX7_TO_VILLEUI_CLASS_MAP.json"));
  }
  // Preserve CNAME for GitHub Pages deployment
  const cnameSrc = path.resolve(ROOT, "../villewebsite/CNAME");
  if (fs.existsSync(cnameSrc)) {
    fs.copyFileSync(cnameSrc, path.join(outDir, "CNAME"));
  }

  function buildSharedHeader(activePage) {
    const header = new Box("header");
    header.addClass("ville-ssg-header");
    header.setStyles({
      display: "flex",
      "align-items": "center",
      "justify-content": "space-between",
      padding: "1rem 2rem",
      "border-bottom": "1px solid var(--ville-border-color, #e4e4e7)"
    });

    const brandRow = new HGroup({ gap: "sm", align: "center" });
    const brandTitle = new Title(3, "Ville Software · Ville UI 1.0");
    brandRow.add(brandTitle);

    const navRow = new HGroup({ gap: "md", align: "center" });
    const links = [
      { label: "Home", href: "/", id: "home" },
      { label: "Ville UI v1.0", href: "/villeui/", id: "villeui" },
      { label: "Projects", href: "/projects/", id: "projects" },
      { label: "Services & Big Brains", href: "/services/", id: "services" },
      { label: "GitHub", href: "https://github.com/Ville-Software", id: "github" }
    ];
    for (const l of links) {
      const a = new Anchor(l.label, "a", null, l.href);
      if (l.id === activePage) {
        a.setStyle("font-weight", "700");
      }
      navRow.add(a);
    }

    header.add(brandRow, navRow);
    return header;
  }

  function buildSharedFooter() {
    const footer = new Box("footer");
    footer.setStyles({
      padding: "2rem",
      "margin-top": "3rem",
      "border-top": "1px solid var(--ville-border-color, #e4e4e7)",
      "font-size": "0.875rem"
    });
    const copy = new Text(
      "© 2026 Ville Software (Chris Eskew / sqville). Ville UI (@villeui/core v1.0.0 Guadalupe) code & stylesheets are MIT Licensed. Ville UI 4-leaf plant emblem (villeui_logo.svg) adapted from SuasPlantas by Ulisses under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/)."
    );
    footer.add(copy);
    return footer;
  }

  function wrapHtmlDocument({ title, description, activePage, buildBody }) {
    const rootShell = new VStack({ gap: "lg" });
    rootShell.setDomId("ville-app");
    rootShell.add(buildSharedHeader(activePage), buildBody(), buildSharedFooter());

    const bodyHtml = renderToString(rootShell);

    return [
      `<!DOCTYPE html>`,
      `<html lang="en" data-ville-theme="ville" data-mantine-color-scheme="light">`,
      `<head>`,
      `  <meta charset="utf-8">`,
      `  <meta name="viewport" content="width=device-width, initial-scale=1.0">`,
      `  <title>${title}</title>`,
      `  <meta name="description" content="${description}">`,
      `  <link rel="stylesheet" href="/assets/villeui.css">`,
      `  <style>`,
      `    body { margin: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", "Inter", sans-serif; background: #fafafa; color: #18181b; line-height: 1.6; }`,
      `    main { max-width: 1120px; margin: 0 auto; padding: 2rem; }`,
      `    .ville-hero-card { background: #ffffff; border: 1px solid #e4e4e7; border-radius: 16px; padding: 2.5rem; box-shadow: 0 4px 20px rgba(0,0,0,0.04); }`,
      `    .ville-grid-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.25rem; margin-top: 1.5rem; }`,
      `    .ville-card-item { background: #ffffff; border: 1px solid #e4e4e7; border-radius: 12px; padding: 1.5rem; }`,
      `  </style>`,
      `</head>`,
      `<body>`,
      `  ${bodyHtml}`,
      `</body>`,
      `</html>`,
      ``
    ].join("\n");
  }

  // 1. Home Page (`index.html` — VilleSoftware.com)
  const homeHtml = wrapHtmlDocument({
    title: "Ville Software — Qooxdoo Modernization, Ville UI 1.0 & Agentic Engineering",
    description:
      "Meet your Qooxdoo, Ville UI 1.0, Laravel & Google Antigravity Open Source Software engineering partner.",
    activePage: "home",
    buildBody: () => {
      const main = new Box("main");
      const hero = new Paper();
      hero.addClass("ville-hero-card");

      const badge = new Tag("Ville UI v1.0.0 Guadalupe (LTS) · 100% Pure ES2025 .js");
      const h1 = new Title(
        1,
        "Meet your Qooxdoo, Web Standards & Open Source Software engineering partner."
      );
      const lead = new Text(
        "Ville Software builds Ville UI (@villeui/core v1.0.0 Guadalupe)—the zero-qx.*, 7-Theme Chameleon OOP UI framework built on Max Baseline 2025–2026 Web Standards, with <1ms Node.js SSR for Laravel + Inertia v3 and native iOS/Android support via @villeui/nativescript."
      );
      const ctaRow = new HGroup({ gap: "md" });
      ctaRow.add(
        new Anchor("Explore Ville UI 1.0 →", "a", null, "/villeui/"),
        new Anchor("View MIT Projects Grid →", "a", null, "/projects/"),
        new Anchor("Three Big Brains Consulting →", "a", null, "/services/")
      );
      hero.add(badge, h1, lead, ctaRow);

      const sectionTitle = new Title(2, "What We Do (Powered by Our Three Big Brains)");
      const grid = new Box("section");
      grid.addClass("ville-grid-cards");

      const pillars = [
        {
          title: "1. Qooxdoo v7 Big Brain & Modernization Moat",
          desc: "20 years of hands-on Qooxdoo architecture (anchored on the 1&1 Internet AG late-2015 handover cutoff) + our deterministic ville-migrate.js CLI (77 mapped classes, verified on ville.Wax with 0 unmapped symbols) and 6-point v5/v6 -> v7 Pre-Flight Playbook."
        },
        {
          title: "2. Ville UI 1.0 for Web, Laravel SSR & NativeScript",
          desc: "100% pure .js + JSDoc (zero .ts ceremony), ~15 KB zero-qx.* kernel, 205 Path B classes, 7-Theme Chameleon CSS Foundry (ville, mantine, shadcn, obsidian, carbon, mui, fluent), <1ms Node.js SSR, and @villeui/nativescript for iOS & Android."
        },
        {
          title: "3. Google Antigravity & Agentic UI Foundry",
          desc: "Agent-First engineering workspaces, 4-Pillar IP & License Risk Guardrails (villeui audit:risk), custom sovereign UI namespaces (<ns>.ui.* with 3-Layer Origins Lineage), and token-conserving @villeui/agent-ui micro-UIs."
        }
      ];

      for (const p of pillars) {
        const card = new Paper();
        card.addClass("ville-card-item");
        card.add(new Title(3, p.title), new Text(p.desc));
        grid.add(card);
      }

      main.add(hero, sectionTitle, grid);
      return main;
    }
  });

  // 2. Projects Page (`projects/index.html` — Antfu-style MIT Project Grid from VCU - Website Draft.md)
  const projectsHtml = wrapHtmlDocument({
    title: "MIT Open Source Projects — Ville Software & Ville UI",
    description:
      "MIT-licensed open source projects by Ville Software: Ville UI 1.0, Laravel Starter Kit, Ville UI SSG, NativeScript bridge, and Qooxdoo v7 modernization tools.",
    activePage: "projects",
    buildBody: () => {
      const main = new Box("main");
      main.add(
        new Title(1, "MIT Open Source Projects & Ecosystem Grid"),
        new Text(
          "Every project below is dogfooded via Ville UI's own ville.html.Serializer SSG engine and audited by villeui audit:risk."
        )
      );

      const groups = [
        {
          heading: "Current Flagship Focus (v1.0 Guadalupe)",
          items: [
            {
              name: "Ville UI (@villeui/core v1.0.0)",
              desc: "Zero-qx.* ES2025 OOP & reactive-property UI framework across 26 semantic widget namespaces and 7 Chameleon CSS themes."
            },
            {
              name: "Ville UI for Laravel & Inertia v3",
              desc: "<1ms Node.js Widget SSR (ville.html.Serializer), dual-mode PartLoader, JsonMarshal ES6 Proxies, and pure-.js starter contract."
            },
            {
              name: "@villeui/nativescript (iOS & Android)",
              desc: "Ville UI's VuiDX counterpart to heroui-native: runs pure ES2025 VuiDX widgets and .bind() directly on NativeScript V8."
            },
            {
              name: "Ville UI SSG & AI Agent MCPs",
              desc: "Zero-Playwright static site generation via renderToString() + 6 offline vendor & VCU Master Atlas MCP servers."
            }
          ]
        },
        {
          heading: "Qooxdoo v7 Big Brain & Modernization Assets",
          items: [
            {
              name: "villeui migrate (STRAT-QX7-02)",
              desc: "Calibrated 77-symbol Qooxdoo v7 -> Ville UI analyzer & codemod CLI verified at 100% symbol coverage on ville.Wax."
            },
            {
              name: "ville.Fluent & ville.Carbon",
              desc: "Microsoft Fluent 2 and IBM Carbon Design System token & appearance lineages harvested into Ville UI's 7-Theme Foundry."
            },
            {
              name: "ville.Wax, ville.Embed & ville.Connect",
              desc: "Hybrid mobile/desktop shell testbed, on-demand Iconify pure-CSS mask generator (npm run icons:gen), and workflow canvas concepts."
            }
          ]
        }
      ];

      for (const g of groups) {
        main.add(new Title(2, g.heading));
        const grid = new Box("section");
        grid.addClass("ville-grid-cards");
        for (const it of g.items) {
          const card = new Paper();
          card.addClass("ville-card-item");
          card.add(new Title(3, it.name), new Text(it.desc));
          grid.add(card);
        }
        main.add(grid);
      }
      return main;
    }
  });

  // 3. Ville UI 1.0 Overview Page (`villeui/index.html` — villeui.com)
  const villeUiHtml = wrapHtmlDocument({
    title: "Ville UI v1.0.0 (Guadalupe) — Outlast Framework Churn on Web, Laravel & NativeScript",
    description:
      "Ville UI v1.0.0: 205 pure Path B classes, ~15 KB zero-qx.* kernel, 7-Theme Chameleon CSS Foundry, Node.js SSR, and @villeui/nativescript.",
    activePage: "villeui",
    buildBody: () => {
      const main = new Box("main");
      const hero = new Paper();
      hero.addClass("ville-hero-card");
      hero.add(
        new Title(1, "Ville UI v1.0.0 (Guadalupe — 8,751 ft)"),
        new Text(
          "All 7 West Texas Mountain Range milestones summited: Hueco (v0.1) -> Franklin (v0.2) -> Eagle (v0.3) -> Chinati (v0.4) -> Chisos (v0.5) -> Davis (v0.9) -> Guadalupe (v1.0 LTS)."
        )
      );

      const table = new SimpleTable(
        ["Package Export", "Target Runtime", "What It Delivers in v1.0.0"],
        [
          [
            "@villeui/core",
            "Browser / Vite / ESM & CJS",
            "205 pure Path B classes, 26 semantic widget namespaces, Standards-Backed QxLayout, DuckDB-WASM & WebTransport."
          ],
          [
            "@villeui/core/kernel",
            "Browser / Node / NativeScript V8",
            "~15 KB zero-DOM ES2025 OOP, reactive properties, SingleValueBinding, and ES6 Proxy JsonMarshal."
          ],
          [
            "@villeui/core/ssr",
            "Node.js / Laravel 13 + Inertia v3",
            "Zero-Playwright <1ms ville.html.Serializer.renderToString() for SSR and SSG."
          ],
          [
            "@villeui/core/nativescript",
            "NativeScript V8 (iOS & Android)",
            "ville.native.Element Layer C2 bridge mapping VuiDX widgets and .bind() to @nativescript/core Views."
          ],
          [
            "@villeui/core/css & /themes/*",
            "7-Theme Chameleon CSS Foundry",
            "Flagship Hero Green (ville), Mantine, shadcn/ui, Obsidian, IBM Carbon, Material UI, and Microsoft Fluent 2."
          ]
        ]
      );

      main.add(hero, new Title(2, "v1.0.0 Package Architecture Matrix"), table);
      return main;
    }
  });

  // 4. Services & Three Big Brains Page (`services/index.html`)
  const servicesHtml = wrapHtmlDocument({
    title: "Services & Three Big Brains — Ville Software",
    description:
      "Qooxdoo v5/v6/v7 to Ville UI modernization retainers, Laravel full-stack architecture, and Google Antigravity agentic engineering setups.",
    activePage: "services",
    buildBody: () => {
      const main = new Box("main");
      main.add(
        new Title(1, "Ville Software Consulting & Modernization Services"),
        new Text(
          "High-leverage Time & Materials (T&M) retainers and fixed-scope modernization sprints backed by 20 years of Qooxdoo expertise and our Three Big Brains."
        )
      );

      const grid = new Box("section");
      grid.addClass("ville-grid-cards");
      const tiers = [
        {
          title: "Qooxdoo v5 / v6 / v7 -> Ville UI 1.0 Modernization",
          desc: "Two-stage risk-averse stabilization (v5/v6 -> v7 Pre-Flight Playbook + automated villeui migrate v7 -> Ville UI 1.0 conversion) preserving 100% of your QxLayout and data-binding investments."
        },
        {
          title: "Make Ville UI Your Own (<ns>.ui.* Sovereign Foundry)",
          desc: "Custom-namespaced pure-.js Ville UI distribution with 3-Layer Origins Lineage (@origin, $$villeOrigin, ville-origins.lock.json) pre-wired for your team and AI agents."
        },
        {
          title: "Agent-First Workspace & 4-Pillar Risk Governance",
          desc: "Two-Lane Google Antigravity + VS Code setup, local offline llms/ MCP servers, and automated MIT/CC-BY-SA compliance guardrails (villeui audit:risk)."
        }
      ];
      for (const t of tiers) {
        const card = new Paper();
        card.addClass("ville-card-item");
        card.add(new Title(3, t.title), new Text(t.desc));
        grid.add(card);
      }
      main.add(grid);
      return main;
    }
  });

  fs.writeFileSync(path.join(outDir, "index.html"), homeHtml, "utf8");
  fs.writeFileSync(path.join(outDir, "projects/index.html"), projectsHtml, "utf8");
  fs.writeFileSync(path.join(outDir, "villeui/index.html"), villeUiHtml, "utf8");
  fs.writeFileSync(path.join(outDir, "services/index.html"), servicesHtml, "utf8");

  console.log(
    `✅ [ATTN-07 SSG] Dogfooded @villeui/core/ssr (ville.html.Serializer) -> emitted 4 static pages + Flagship Green CSS in ${outDir}`
  );
  return {
    outDir,
    pages: [
      "index.html",
      "projects/index.html",
      "villeui/index.html",
      "services/index.html"
    ]
  };
}

if (require.main === module) {
  buildSsgSites();
}

module.exports = { buildSsgSites };
