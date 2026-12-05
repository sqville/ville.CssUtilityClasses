/**
 * tools/build-core-package.js — @villeui/core v1.0.0 ESM / CJS / SSR / NativeScript / CSS Package Builder
 * (`STRAT-BUILD-06`, `STRAT-BRAIN-01`, `STRAT-NATIVE-01`, `ATTN-04`, `ATTN-09` — v1.0 Guadalupe)
 *
 * Packages all pure Path B `ville.*` classes from `source/class/ville/**` and
 * `compiled/source/transpiled/ville/**` (topologically ordered via load dependencies
 * and standalone source header inspection) into a clean, side-effect-safe `dist/`
 * distribution ready for Vite 8, Laravel 13 + Inertia v3, Node SSR, and NativeScript V8:
 *  - `dist/kernel.mjs` & `dist/kernel.cjs` & `dist/kernel.d.ts` (`@villeui/core/kernel`)
 *  - `dist/index.mjs` & `dist/index.cjs` & `dist/index.d.ts` (`@villeui/core`)
 *  - `dist/ssr.mjs` & `dist/ssr.cjs` & `dist/ssr.d.ts` (`@villeui/core/ssr`)
 *  - `dist/nativescript.mjs` & `dist/nativescript.cjs` & `dist/nativescript.d.ts` (`@villeui/core/nativescript`)
 *  - `dist/villeui.css` & `dist/themes/{ville,mantine,obsidian,shadcn,fluent,carbon,mui}.css`
 */

const fs = require("fs");
const path = require("path");

let lightningcss = null;
try {
  lightningcss = require("lightningcss");
} catch (_) {}

const VENDORS = ["ville", "mantine", "obsidian", "shadcn", "fluent", "carbon", "mui"];

/**
 * Curated top-level named exports exposed from `@villeui/core` alongside `{ ville, qx }`.
 */
const NAMED_EXPORT_MAP = {
  // Core, Router, Data, IO & NativeScript Bridge
  Router: "ville.core.Router",
  WorkerClient: "ville.core.WorkerClient",
  PartLoader: "ville.io.PartLoader",
  Transport: "ville.io.Transport",
  DataArray: "ville.data.Array",
  DuckDBService: "ville.data.DuckDBService",
  FetchStore: "ville.data.store.Fetch",
  FormController: "ville.data.controller.Form",
  JsonMarshal: "ville.data.marshal.Json",
  Serializer: "ville.html.Serializer",
  HtmlElement: "ville.html.Element",
  HtmlInput: "ville.html.Input",
  HtmlText: "ville.html.Text",
  NativeElement: "ville.native.Element",
  XPath: "ville.dom.XPath",
  ThemeMeta: "ville.ui.theme.manager.Meta",

  // Core Vessels & Layouts
  Widget: "ville.ui.core.Widget",
  Box: "ville.ui.core.Box",
  Paper: "ville.ui.core.Paper",
  Divider: "ville.ui.core.Divider",
  Spacer: "ville.ui.core.Spacer",
  AppShell: "ville.ui.layout.AppShell",
  HBox: "ville.ui.layout.HBox",
  VBox: "ville.ui.layout.VBox",
  HGroup: "ville.ui.layout.HGroup",
  VStack: "ville.ui.layout.VStack",
  Grid: "ville.ui.layout.Grid",
  SimpleGrid: "ville.ui.layout.SimpleGrid",
  Flex: "ville.ui.layout.Flex",
  Center: "ville.ui.layout.Center",
  Container: "ville.ui.layout.Container",
  Dock: "ville.ui.layout.Dock",
  Flow: "ville.ui.layout.Flow",
  Grow: "ville.ui.layout.Grow",

  // Typography & Basic
  Label: "ville.ui.basic.Label",
  Image: "ville.ui.basic.Image",
  Icon: "ville.ui.basic.Icon",
  Title: "ville.ui.typography.Title",
  Text: "ville.ui.typography.Text",
  Typography: "ville.ui.typography.Typography",

  // Forms, Buttons & Controls
  Form: "ville.ui.form.Form",
  FieldSet: "ville.ui.form.FieldSet",
  Button: "ville.ui.form.Button",
  ToggleButton: "ville.ui.form.ToggleButton",
  ActionIcon: "ville.ui.form.ActionIcon",
  ToggleActionIcon: "ville.ui.form.ToggleActionIcon",
  MenuButton: "ville.ui.form.MenuButton",
  SplitButton: "ville.ui.form.SplitButton",
  InputGroup: "ville.ui.form.InputGroup",
  TextField: "ville.ui.form.TextField",
  PasswordField: "ville.ui.form.PasswordField",
  PinInput: "ville.ui.form.PinInput",
  TextArea: "ville.ui.form.TextArea",
  Spinner: "ville.ui.form.Spinner",
  Slider: "ville.ui.form.Slider",
  CheckBox: "ville.ui.form.CheckBox",
  Switch: "ville.ui.form.Switch",
  RadioButton: "ville.ui.form.RadioButton",
  RadioGroup: "ville.ui.form.RadioGroup",
  RadioButtonGroup: "ville.ui.form.RadioButtonGroup",
  NativeSelect: "ville.ui.form.NativeSelect",
  SelectBox: "ville.ui.form.SelectBox",
  CheckedSelectBox: "ville.ui.form.CheckedSelectBox",
  CheckedList: "ville.ui.form.CheckedList",
  ComboBox: "ville.ui.form.ComboBox",
  DateField: "ville.ui.form.DateField",
  FileUpload: "ville.ui.form.FileUpload",
  ListItem: "ville.ui.form.ListItem",
  Tag: "ville.ui.form.Tag",

  // Navigation, Menus, Tabs, Disclosures & Overlays
  Anchor: "ville.ui.navigation.Anchor",
  Breadcrumbs: "ville.ui.navigation.Breadcrumbs",
  Burger: "ville.ui.navigation.Burger",
  NavLink: "ville.ui.navigation.NavLink",
  Menu: "ville.ui.menu.Menu",
  ToolBar: "ville.ui.toolbar.ToolBar",
  TabView: "ville.ui.tabview.TabView",
  TabPage: "ville.ui.tabview.Page",
  Disclosure: "ville.ui.disclosure.Disclosure",
  Accordion: "ville.ui.disclosure.Accordion",
  Modal: "ville.ui.overlay.Modal",
  Window: "ville.ui.overlay.Window",
  Drawer: "ville.ui.overlay.Drawer",
  Sheet: "ville.ui.overlay.Sheet",
  Popup: "ville.ui.overlay.Popup",
  ToolTip: "ville.ui.overlay.ToolTip",
  Notification: "ville.ui.overlay.Notification",
  ProgressBar: "ville.ui.indicator.ProgressBar",
  Meter: "ville.ui.indicator.Meter",

  // Data Views (List, Tree, Table & Models)
  SimpleList: "ville.ui.list.SimpleList",
  List: "ville.ui.list.List",
  Tree: "ville.ui.tree.Tree",
  TreeFolder: "ville.ui.tree.TreeFolder",
  TreeFile: "ville.ui.tree.TreeFile",
  SimpleTable: "ville.ui.table.SimpleTable",
  Table: "ville.ui.table.Table",
  SimpleTableModel: "ville.ui.table.model.Simple",
  FilteredTableModel: "ville.ui.table.model.Filtered",
  RemoteTableModel: "ville.ui.table.model.Remote"
};

function walkVilleClassDir(dir, prefix = "ville", out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkVilleClassDir(full, `${prefix}.${ent.name}`, out);
    } else if (ent.name.endsWith(".js")) {
      const base = ent.name.slice(0, -3);
      const clsName = `${prefix}.${base}`;
      if (clsName !== "ville.core.Kernel") {
        out.push(clsName);
      }
    }
  }
  return out;
}

/**
 * Extracts `extend`, `include`, and `implement` metadata directly from a raw
 * `source/class/ville/**` file when it is not yet listed in `compiled/source/db.json`
 * (enabling 100% standalone `@qooxdoo/compiler`-free builds — `STRAT-BRAIN-01`).
 */
function parseRawSourceClassInfo(srcText) {
  const info = { dependsOn: {} };
  const extMatch = srcText.match(/\bextend\s*:\s*([a-zA-Z0-9_.]+)/);
  if (extMatch) {
    info.extends = extMatch[1].replace(/^qx\./, "ville.");
  }
  const incMatch = srcText.match(/\binclude\s*:\s*\[([^\]]*)\]/);
  if (incMatch) {
    info.include = incMatch[1]
      .split(",")
      .map((s) => s.trim().replace(/^qx\./, "ville."))
      .filter(Boolean);
  }
  const impMatch = srcText.match(/\bimplement\s*:\s*\[([^\]]*)\]/);
  if (impMatch) {
    info.implement = impMatch[1]
      .split(",")
      .map((s) => s.trim().replace(/^qx\./, "ville."))
      .filter(Boolean);
  }
  return info;
}

/**
 * Normalizes raw `qx.Class.define(...)` source files into standalone ES2025 runtime
 * code when a pre-transpiled file is not present in `compiled/source/transpiled/`,
 * transforming `super(...)` in `construct` to `<extendClass>.call(this, ...)` and
 * `super.<method>(...)` in `members` to `<extendClass>.prototype.<method>.call(this, ...)`.
 */
function transpileRawVilleSource(srcText) {
  const extMatch = srcText.match(/\bextend\s*:\s*([a-zA-Z0-9_.]+)/);
  const superClass = extMatch ? extMatch[1] : "qx.core.Object";

  return srcText
    .replace(/\bsuper\.([a-zA-Z0-9_$]+)\s*\(\s*\)/g, `${superClass}.prototype.$1.call(this)`)
    .replace(
      /\bsuper\.([a-zA-Z0-9_$]+)\s*\(([^)]+)\)/g,
      `${superClass}.prototype.$1.call(this, $2)`
    )
    .replace(/\bsuper\s*\(\s*\)/g, `${superClass}.call(this)`)
    .replace(/\bsuper\s*\(([^)]+)\)/g, `${superClass}.call(this, $1)`);
}

/**
 * Topologically orders all `ville.*` classes using load dependencies,
 * `extends`, `include`, and `implement` edges.
 */
function sortVilleClassesTopologically(allClasses, classInfoMap) {
  const classSet = new Set(allClasses);
  const visited = new Set();
  const visiting = new Set();
  const ordered = [];

  function visit(cls) {
    if (visited.has(cls) || !classSet.has(cls)) return;
    if (visiting.has(cls)) return;
    visiting.add(cls);

    const info = classInfoMap[cls] || {};
    const deps = new Set();

    if (info.extends && classSet.has(info.extends)) {
      deps.add(info.extends);
    }
    for (const inc of info.include || []) {
      if (classSet.has(inc)) deps.add(inc);
    }
    for (const imp of info.implement || []) {
      if (classSet.has(imp)) deps.add(imp);
    }
    if (info.dependsOn) {
      for (const [depName, meta] of Object.entries(info.dependsOn)) {
        if (meta && meta.load && classSet.has(depName)) {
          deps.add(depName);
        }
      }
    }

    for (const d of deps) {
      visit(d);
    }

    visiting.delete(cls);
    visited.add(cls);
    ordered.push(cls);
  }

  const priorityOrder = allClasses.slice().sort((a, b) => {
    const score = (n) =>
      n.startsWith("ville.lang.") || n.startsWith("ville.util.")
        ? 0
        : n.startsWith("ville.core.") || n.startsWith("ville.event.")
        ? 1
        : n.startsWith("ville.data.") ||
          n.startsWith("ville.html.") ||
          n.startsWith("ville.native.")
        ? 2
        : n.startsWith("ville.theme.") || n.startsWith("ville.ui.theme.")
        ? 3
        : n.startsWith("ville.ui.core.")
        ? 4
        : 5;
    return score(a) - score(b) || a.localeCompare(b);
  });

  for (const cls of priorityOrder) {
    visit(cls);
  }

  return ordered;
}

function resolveThemeVendorInputs(cwd, vendor) {
  const mechanicsDir = path.resolve(cwd, "source/resource/ville/css/mechanics");
  const mechanicsFiles = [
    "properties.css",
    "popover.css",
    "dialog.css",
    "pwa-shell.css",
    "icons.css"
  ]
    .map((f) => path.join(mechanicsDir, f))
    .filter((f) => fs.existsSync(f));

  let mapPath;
  let stylesRoot;

  if (vendor === "mantine") {
    mapPath = path.resolve(cwd, "source/resource/ville/mantine-map.json");
    const localMantine = path.resolve(cwd, "source/resource/mantine/core/styles");
    stylesRoot = fs.existsSync(localMantine)
      ? localMantine
      : path.resolve(cwd, "node_modules/@mantine/core/styles");
  } else {
    mapPath = path.resolve(cwd, `source/resource/ville/${vendor}-map.json`);
    stylesRoot = path.resolve(cwd, `source/resource/ville/css/vendors/${vendor}`);
  }

  const vendorFiles = [];
  if (fs.existsSync(mapPath) && fs.existsSync(stylesRoot)) {
    const mapJson = JSON.parse(fs.readFileSync(mapPath, "utf8"));
    const orderList = mapJson.order || [];
    const allRel = new Set(orderList);
    for (const v of Object.values(mapJson.map || {})) {
      if (Array.isArray(v)) v.forEach((f) => allRel.add(f));
      else if (v) allRel.add(v);
    }
    const sorted = Array.from(allRel).sort((a, b) => {
      const ia = orderList.indexOf(a);
      const ib = orderList.indexOf(b);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
    for (const rel of sorted) {
      const full = path.join(stylesRoot, rel);
      if (fs.existsSync(full)) vendorFiles.push(full);
    }
  }

  return [...mechanicsFiles, ...vendorFiles];
}

function buildStandaloneThemeCss(cwd, distDir) {
  const themesDir = path.join(distDir, "themes");
  fs.mkdirSync(themesDir, { recursive: true });
  const emitted = [];

  for (const vendor of VENDORS) {
    const inputs = resolveThemeVendorInputs(cwd, vendor);
    const outPath = path.join(themesDir, `${vendor}.css`);
    const tmpEntry = path.join(cwd, `.temp-core-theme-${vendor}.css`);
    const imports = inputs.map((p) => `@import "${p.replace(/\\/g, "/")}";`).join("\n");
    fs.writeFileSync(tmpEntry, `${imports}\n`, "utf8");
    try {
      if (lightningcss && typeof lightningcss.bundle === "function") {
        const { code } = lightningcss.bundle({
          filename: tmpEntry,
          minify: true
        });
        fs.writeFileSync(outPath, code);
      } else {
        const raw = inputs.map((p) => fs.readFileSync(p, "utf8")).join("\n\n");
        fs.writeFileSync(outPath, raw, "utf8");
      }
      emitted.push(`themes/${vendor}.css`);
    } finally {
      if (fs.existsSync(tmpEntry)) fs.unlinkSync(tmpEntry);
    }
  }

  fs.copyFileSync(
    path.join(themesDir, "ville.css"),
    path.join(distDir, "villeui.css")
  );
  return emitted;
}

function buildCorePackage() {
  const cwd = process.cwd();
  const distDir = path.resolve(cwd, "dist");
  fs.mkdirSync(distDir, { recursive: true });

  const pkgJson = JSON.parse(
    fs.readFileSync(path.resolve(cwd, "package.json"), "utf8")
  );
  const pkgVersion = pkgJson.version || "1.0.0";

  const kernelSrcPath = path.resolve(cwd, "source/resource/ville/core/ville-kernel.js");
  const dbPath = path.resolve(cwd, "compiled/source/db.json");
  const transpiledDir = path.resolve(cwd, "compiled/source/transpiled");
  const sourceClassDir = path.resolve(cwd, "source/class");

  if (!fs.existsSync(kernelSrcPath)) {
    throw new Error(`Missing kernel at ${kernelSrcPath}`);
  }

  const kernelCodeRaw = fs.readFileSync(kernelSrcPath, "utf8");
  const kernelCodeEsm = kernelCodeRaw.replace(
    /\n\s*if\s*\(\s*typeof\s+module\s*!==\s*"undefined"\s*&&\s*module\.exports\s*\)\s*\{[\s\S]*?\n\s*\}\n/,
    "\n"
  );
  const db = fs.existsSync(dbPath)
    ? JSON.parse(fs.readFileSync(dbPath, "utf8"))
    : { classInfo: {} };
  const classInfoMap = Object.assign({}, db.classInfo || {});

  const transpiledClasses = walkVilleClassDir(path.join(transpiledDir, "ville"));
  const rawSourceClasses = walkVilleClassDir(path.join(sourceClassDir, "ville"));
  const allVilleClasses = Array.from(
    new Set([...transpiledClasses, ...rawSourceClasses])
  );

  for (const clsName of allVilleClasses) {
    if (!classInfoMap[clsName]) {
      const rawPath = path.join(sourceClassDir, clsName.replace(/\./g, "/") + ".js");
      if (fs.existsSync(rawPath)) {
        classInfoMap[clsName] = parseRawSourceClassInfo(
          fs.readFileSync(rawPath, "utf8")
        );
      }
    }
  }

  const orderedClasses = sortVilleClassesTopologically(
    allVilleClasses,
    classInfoMap
  );

  // 1. Standalone Kernel (`dist/kernel.mjs` & `dist/kernel.cjs` & `dist/kernel.d.ts`)
  const makeKernelPreamble = (kSrc) =>
    [
      `/* @villeui/core/kernel v${pkgVersion} — Zero-qx.* ES2025 OOP & Reactive-Property Kernel */`,
      `(function () {`,
      `  var g = typeof globalThis !== "undefined" ? globalThis : window;`,
      `  g.qx = g.qx || {};`,
      `  g.ville = g.ville || {};`,
      `  g.qx.$$environment = Object.assign({`,
      `    "qx.dynlocale": false,`,
      `    "qx.dyntheme": false,`,
      `    "ville.cssLayout": true,`,
      `    "ville.cssEngine": "ville",`,
      `    "ville.kernel.qxAliases": true`,
      `  }, g.qx.$$environment || {});`,
      `  g.qx.$$resources = g.qx.$$resources || {};`,
      `})();`,
      kSrc
    ].join("\n");

  const kernelPreambleEsm = makeKernelPreamble(kernelCodeEsm);
  const kernelPreambleCjs = makeKernelPreamble(kernelCodeRaw);

  const kernelEsm = `${kernelPreambleEsm}\nconst __ville = globalThis.ville;\nconst __qx = globalThis.qx;\nexport { __ville as ville, __qx as qx };\nexport default __ville;\n`;
  const kernelCjs = `${kernelPreambleCjs}\nmodule.exports = { ville: globalThis.ville, qx: globalThis.qx, default: globalThis.ville };\n`;

  fs.writeFileSync(path.join(distDir, "kernel.mjs"), kernelEsm, "utf8");
  fs.writeFileSync(path.join(distDir, "kernel.cjs"), kernelCjs, "utf8");
  fs.writeFileSync(
    path.join(distDir, "kernel.d.ts"),
    `export declare const ville: any;\nexport declare const qx: any;\nexport default ville;\n`,
    "utf8"
  );

  // 2. Full @villeui/core Library (`dist/index.mjs` & `dist/index.cjs` & `dist/index.d.ts`)
  const classChunks = [];
  for (const clsName of orderedClasses) {
    const transpiledFile = path.join(transpiledDir, clsName.replace(/\./g, "/") + ".js");
    const rawSourceFile = path.join(sourceClassDir, clsName.replace(/\./g, "/") + ".js");
    const useRaw =
      !fs.existsSync(transpiledFile) ||
      (fs.existsSync(rawSourceFile) &&
        fs.statSync(rawSourceFile).mtimeMs > fs.statSync(transpiledFile).mtimeMs);

    if (!useRaw && fs.existsSync(transpiledFile)) {
      const src = fs
        .readFileSync(transpiledFile, "utf8")
        .replace(/\/\/# sourceMappingURL=.*$/gm, "");
      classChunks.push(`/* === ${clsName} === */\n${src}`);
    } else if (fs.existsSync(rawSourceFile)) {
      const rawSrc = fs.readFileSync(rawSourceFile, "utf8");
      const transpiledSrc = transpileRawVilleSource(rawSrc);
      classChunks.push(`/* === ${clsName} (Standalone Transpiled) === */\n${transpiledSrc}`);
    }
  }

  const getPathExpr = (dotPath) => {
    const parts = dotPath.split(".");
    return `globalThis.${parts[0]}?.${parts.slice(1).join("?.")}`;
  };

  const namedConstLines = [];
  const namedExportNames = [];
  const dtsExportLines = [];

  for (const [exportName, dotPath] of Object.entries(NAMED_EXPORT_MAP)) {
    namedConstLines.push(`const ${exportName} = ${getPathExpr(dotPath)};`);
    namedExportNames.push(exportName);
    dtsExportLines.push(`export declare const ${exportName}: any;`);
  }

  const makeCoreBody = (preamble) =>
    [
      `/* @villeui/core v${pkgVersion} — ${orderedClasses.length} Pure Path B Classes (0 qx.* files, Side-Effect-Safe ESM/CJS) */`,
      preamble,
      ...classChunks,
      `const __ville = globalThis.ville;`,
      `const __qx = globalThis.qx;`,
      ...namedConstLines
    ].join("\n\n");

  const indexEsm = `${makeCoreBody(kernelPreambleEsm)}\n\nexport { __ville as ville, __qx as qx, ${namedExportNames.join(", ")} };\nexport default __ville;\n`;
  const indexCjs = `${makeCoreBody(kernelPreambleCjs)}\n\nmodule.exports = { ville: __ville, qx: __qx, default: __ville, ${namedExportNames.join(", ")} };\n`;

  fs.writeFileSync(path.join(distDir, "index.mjs"), indexEsm, "utf8");
  fs.writeFileSync(path.join(distDir, "index.cjs"), indexCjs, "utf8");
  fs.writeFileSync(
    path.join(distDir, "index.d.ts"),
    [
      `export declare const ville: any;`,
      `export declare const qx: any;`,
      ...dtsExportLines,
      `export default ville;`,
      ``
    ].join("\n"),
    "utf8"
  );

  // 3. Dedicated Node / Inertia v3 SSR Entry (`dist/ssr.mjs` & `dist/ssr.cjs` & `dist/ssr.d.ts`)
  const ssrEsm = [
    `import { ville, qx, Serializer } from "./index.mjs";`,
    ``,
    `export function renderToString(rootOrFactory, options = {}) {`,
    `  const target = typeof rootOrFactory === "function" ? rootOrFactory() : rootOrFactory;`,
    `  if (!target) return "";`,
    `  if (!Serializer || typeof Serializer.serialize !== "function") {`,
    `    throw new Error("ville.html.Serializer is not available in @villeui/core/ssr.");`,
    `  }`,
    `  return Serializer.serialize(target, options);`,
    `}`,
    ``,
    `export { ville, qx, Serializer };`,
    `export default { ville, qx, Serializer, renderToString };`,
    ``
  ].join("\n");

  const ssrCjs = [
    `const core = require("./index.cjs");`,
    `function renderToString(rootOrFactory, options = {}) {`,
    `  const target = typeof rootOrFactory === "function" ? rootOrFactory() : rootOrFactory;`,
    `  if (!target) return "";`,
    `  if (!core.Serializer || typeof core.Serializer.serialize !== "function") {`,
    `    throw new Error("ville.html.Serializer is not available in @villeui/core/ssr.");`,
    `  }`,
    `  return core.Serializer.serialize(target, options);`,
    `}`,
    `module.exports = {`,
    `  ville: core.ville,`,
    `  qx: core.qx,`,
    `  Serializer: core.Serializer,`,
    `  renderToString,`,
    `  default: { ville: core.ville, qx: core.qx, Serializer: core.Serializer, renderToString }`,
    `};`,
    ``
  ].join("\n");

  fs.writeFileSync(path.join(distDir, "ssr.mjs"), ssrEsm, "utf8");
  fs.writeFileSync(path.join(distDir, "ssr.cjs"), ssrCjs, "utf8");
  fs.writeFileSync(
    path.join(distDir, "ssr.d.ts"),
    [
      `/// <reference path="./index.d.ts" />`,
      `export declare const ville: any;`,
      `export declare const qx: any;`,
      `export declare const Serializer: any;`,
      `export declare function renderToString(rootOrFactory: any, options?: Record<string, any>): string;`,
      ``
    ].join("\n"),
    "utf8"
  );

  // 4. Dedicated NativeScript iOS & Android Entry (`dist/nativescript.{mjs,cjs,d.ts}` — `STRAT-NATIVE-01`)
  const nsEsm = [
    `import * as core from "./index.mjs";`,
    `const { NativeElement } = core;`,
    ``,
    `export function enableNativeScriptMode(nsCoreModule) {`,
    `  if (NativeElement && typeof NativeElement.registerNativeScriptCore === "function") {`,
    `    NativeElement.registerNativeScriptCore(nsCoreModule);`,
    `  }`,
    `  return NativeElement;`,
    `}`,
    ``,
    `export function renderNativeTree(rootOrFactory, options = {}) {`,
    `  if (!NativeElement || typeof NativeElement.renderNativeTree !== "function") {`,
    `    throw new Error("ville.native.Element is not available in @villeui/core/nativescript.");`,
    `  }`,
    `  return NativeElement.renderNativeTree(rootOrFactory, options);`,
    `}`,
    ``,
    `export * from "./index.mjs";`,
    `export default { ...core, enableNativeScriptMode, renderNativeTree };`,
    ``
  ].join("\n");

  const nsCjs = [
    `const core = require("./index.cjs");`,
    `function enableNativeScriptMode(nsCoreModule) {`,
    `  if (core.NativeElement && typeof core.NativeElement.registerNativeScriptCore === "function") {`,
    `    core.NativeElement.registerNativeScriptCore(nsCoreModule);`,
    `  }`,
    `  return core.NativeElement;`,
    `}`,
    `function renderNativeTree(rootOrFactory, options = {}) {`,
    `  if (!core.NativeElement || typeof core.NativeElement.renderNativeTree !== "function") {`,
    `    throw new Error("ville.native.Element is not available in @villeui/core/nativescript.");`,
    `  }`,
    `  return core.NativeElement.renderNativeTree(rootOrFactory, options);`,
    `}`,
    `module.exports = Object.assign({}, core, {`,
    `  enableNativeScriptMode,`,
    `  renderNativeTree,`,
    `  default: Object.assign({}, core, { enableNativeScriptMode, renderNativeTree })`,
    `});`,
    ``
  ].join("\n");

  fs.writeFileSync(path.join(distDir, "nativescript.mjs"), nsEsm, "utf8");
  fs.writeFileSync(path.join(distDir, "nativescript.cjs"), nsCjs, "utf8");
  fs.writeFileSync(
    path.join(distDir, "nativescript.d.ts"),
    [
      `export * from "./index.d.ts";`,
      `export declare const NativeElement: any;`,
      `export declare function enableNativeScriptMode(nsCoreModule?: any): any;`,
      `export declare function renderNativeTree(rootOrFactory: any, options?: Record<string, any>): any;`,
      ``
    ].join("\n"),
    "utf8"
  );

  // 5. Standalone 7-Theme CSS Stylesheets (`dist/villeui.css` & `dist/themes/*.css`)
  const emittedThemes = buildStandaloneThemeCss(cwd, distDir);

  console.log(
    `✅ [@villeui/core v${pkgVersion}] Built dist/{index,kernel,ssr,nativescript}.{mjs,cjs,d.ts} (${orderedClasses.length} Path B classes, 0 qx.* files)`
  );
  console.log(
    `✅ [@villeui/core v${pkgVersion}] Built dist/villeui.css & ${emittedThemes.length} standalone vendor stylesheets (${emittedThemes.join(", ")})`
  );
}

if (require.main === module) {
  buildCorePackage();
}

module.exports = { buildCorePackage };
