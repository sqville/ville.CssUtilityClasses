# Qooxdoo v7.9.x $\rightarrow$ Ville UI (`@villeui/core` Path B) Migration Guide (`STRAT-QX7-02`)

> **Target Audience**: AI Coding Agents (Track 1) and Engineering Teams (Track 2) migrating existing Qooxdoo v7 applications to Ville UI (`@villeui/core` Path B).

---

## 1. Executive & Technical Feature Delta (Read First)

Before migrating a Qooxdoo v7 application, review how Ville UI (`@villeui/core` Path B) modernizes the runtime while preserving Qooxdoo's signature OOP class system (`qx.Class.define`), reactive properties, events, and single-value data binding:

| Architectural Layer | Legacy Qooxdoo v7 (`@qooxdoo/framework`) | Ville UI (`@villeui/core` Path B) | Business & Engineering Impact |
| :--- | :--- | :--- | :--- |
| **Runtime Kernel & Bundle Footprint** | ~160–280 `qx.*` runtime files (~650 KB+ unminified JS) including legacy polyfills, CLDR locale blobs, and IE/Flash/VML checks | **1 file (`ville-kernel.js`, ~15 KB)** + active `ville.*` classes (**`0` `qx.*` files loaded at runtime**) | **~85% reduction** in framework JS payload; sub-50 ms cold boot; zero legacy polyfill or Browserify bloat. |
| **Layout & Geometry Engine** | Synchronous JavaScript pixel solver (`qx.ui.core.queue.Layout`, `computeSizeHint`, `renderLayout` applying inline `position: absolute; left: Xpx; top: Ypx`) | **100% Native Browser CSS Flexbox & CSS Grid** (`ville.ui.core.Box`, `VStack`, `HGroup`, `AppShell`) | Eliminates layout thrashing, resize jitter, and forced synchronous reflows; unlocks responsive mobile/desktop viewports (`100dvh`, `@media`, container queries). |
| **DOM Semantics & Accessibility (WAI-ARIA)** | Deeply nested generic `<div>` trees with synthetic focus, scrollbars, and custom keyboard shims | **Semantic HTML5 Landmarks & Controls** (`<nav>`, `<header>`, `<main>`, `<button>`, `<input>`, `<select>`, `<dialog>`, `<table>`, `<progress>`) | Native screen-reader accessibility, browser form autofill, `Ctrl+F` find-in-page across tabs (`hidden="until-found"`), and native OS mobile pickers. |
| **Overlay & Stacking Management** | `qx.ui.window.Manager` + `qx.ui.popup.Manager` + manual `z-index` counter battles and full-screen blocker `<div>`s | **W3C `#top-layer` APIs**: Native `<dialog>.showModal()` (`ville.ui.overlay.Modal`) + Popover API (`popover="auto"`) + CSS Anchor Positioning | Overlays never clip inside `overflow: hidden` containers and never collide with application `z-index` layers. |
| **Data Views (`Table`, `List`, `Tree`)** | Multi-pane `TableScroller` / `TableClipper` / `TablePane` / `VirtualList` widget pooling (~45 classes) | **Two-Tier Semantic Data Views (`ville.ui.table.Table`, `MDataView`)**: Tier 1 CSS `content-visibility: auto` ($<250$ rows) + Tier 2 Windowed `<tbody>` ($100,000+$ rows) + W3C `CSS.highlights` | Retains 100% of `ITableModel` / `ville.ui.table.model.Simple` ergonomics while rendering real `<table>` markup with zero-DOM-mutation search highlighting. |
| **Client-Side Routing** | `qx.bom.History` (IE-era `#hash`-only string state) | **Dual-Engine `ville.core.Router` (`STRAT-EXC-02`)**: W3C **Navigation API** (`window.navigation`) with automatic HTML5 **History API** fallback | Clean pathname URLs (`/dashboard`, `/ranges/:id`) with zero `#`, native `URLPattern` parameter extraction, and automatic `AbortSignal` transition cancellation. |
| **Network, JSON Marshaling & Off-Thread Compute** | `qx.io.request.Xhr` + runtime-compiled `qx.data.marshal.Json` classes on the main thread | **`ville.data.store.Fetch`** (`fetch()` + `AbortController`) + ES6 `Proxy` **`ville.data.marshal.Json`** + **`ville.core.WorkerClient`** & **`ville.data.DuckDBService`** (`STRAT-CORE-12`) | Zero runtime class-generation overhead; heavy sorting, filtering, Parquet ingestion, and SQL joins run off-thread in Web Workers / WebAssembly. |
| **Theming & Design Systems** | JS-driven `Color.js`, `Decoration.js`, `Font.js`, `Appearance.js` inline style maps | **3-Layer CSS Bundle (`ville-build.js` + `lightningcss`)** with **7 Locked 1.0 Themes** (`ville` Hero UI flagship, `fluent`, `mantine`, `shadcn`, `obsidian`, `carbon`, `mui`) | Instant zero-FOUC CSS variable & `data-*` attribute theming; live runtime vendor-theme and dark/light color-scheme switching. |

---

## 2. What Stays 100% Identical (Zero Rewrite Required)

1. **Class & Mixin Declarations**: `qx.Class.define`, `qx.Interface.define`, `qx.Mixin.define`, `qx.Theme.define`, `extend`, `implement`, `include`, `statics`, `properties`, `events`, `members`, `construct`, and `destruct` work without changes (resolved via zero-cost aliases in `ville-kernel.js`).
2. **Reactive Property System**: `check`, `init`, `nullable`, `apply`, `event`, `themeable`, `refine`, generated `get*` / `set*` / `reset*` / `toggle*` methods, and `change*` events behave identically.
3. **Single-Value Data Binding**: `source.bind("propA", target, "propB", options)` and `ville.data.Array` work out of the box.
4. **`ITableModel` & `Simple` Table Model**: `new ville.ui.table.model.Simple()`, `setColumns(headers, ids)`, `setData(rows)`, and `setValue(col, row, val)` drop directly into `new ville.ui.table.Table(model)`.

---

## 3. Intentional Architectural Departures (What Not to Port 1:1)

- **Do Not Set Pixel Geometry in JS (`setWidth(200)` / `setLayoutProperties({ left: 10, top: 20 })`) for Page Structure**:
  - Replace `qx.ui.layout.Canvas` / `Dock` pixel coordinates with `ville.ui.core.Box` (`"nav"`, `"header"`, `"main"`, `"section"`), `ville.ui.layout.VStack`, `ville.ui.layout.HGroup`, and CSS Grid / Flexbox classes in `source/resource/<app>/css/app.css`.
- **Do Not Subclass `qx.ui.table.cellrenderer.*` or `celleditor.*`**:
  - `ville.ui.table.Table` uses native CSS alignment (`setColumnAlignment(col, "right")`), `tabular-nums`, W3C `CSS.highlights` (`setHighlightQuery(q)`), and built-in double-click inline `<input>` editing (`model.setColumnEditable(col, true)`).
- **Do Not Use `qx.ui.window.Manager` or `qx.bom.History`**:
  - Use `ville.ui.overlay.Modal` (native Top-Layer `<dialog>`) and `ville.core.Router.getInstance()` (W3C Navigation API + History API fallback).

---

## 4. Two-Track Execution Workflow

### Track 1 — AI Agent Automated Migration (Recommended)
1. Feed the agent **`llms/migration/llms-qx7-migration.md`** and **`llms/migration/QX7_TO_VILLEUI_CLASS_MAP.json`**.
2. Run the automated baseline audit first:
   ```bash
   node tools/ville-migrate.js --analyze source/class/<your-app>
   ```
3. Migrate classes in bottom-up dependency order:
   - **Pass 1 (Data & Routing)**: `qx.data.store.Json` $\rightarrow$ `ville.data.store.Fetch`; `qx.bom.History` $\rightarrow$ `ville.core.Router`.
   - **Pass 2 (Leaf Controls & Forms)**: `qx.ui.form.*` $\rightarrow$ `ville.ui.form.*`; `qx.ui.basic.*` $\rightarrow$ `ville.ui.basic.*` / `ville.ui.typography.*`.
   - **Pass 3 (Containers, Tables & Overlays)**: `qx.ui.container.Composite` $\rightarrow$ `ville.ui.core.Box`; `qx.ui.table.Table` $\rightarrow$ `ville.ui.table.Table`; `qx.ui.window.Window` $\rightarrow$ `ville.ui.overlay.Modal`.
4. Verify zero legacy leaks:
   ```bash
   node check-ville-leaks.js
   ```

### Track 2 — Air-Gapped / Manual CLI Analysis (`tools/ville-migrate.js`)
For teams working in restricted/air-gapped environments without an external AI coding agent:
```bash
# Scan a Qooxdoo v7 source tree and print a file-by-file migration report
node tools/ville-migrate.js --analyze /path/to/qx7-project/source/class

# Emit a Markdown + JSON migration readiness report
node tools/ville-migrate.js --analyze /path/to/qx7-project/source/class --out migration-report.md
```
