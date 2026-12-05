/**
 * Ville UI's `QxLayout`-Style Take on `qx.ui.table.Table` (`ville.ui.table.Table` — `STRAT-WIDGET-08`, `STRAT-CORE-07`, `STRAT-CORE-09`).
 *
 * Layers Qooxdoo's high-level `qx.ui.table.Table` developer ergonomics directly onto
 * Ville UI's pure semantic HTML5 `<table>` foundation (`SimpleTable`):
 *  - **Zero `TableScroller` / `TableClipper` / `TablePane` Bloat**: Renders a real semantic
 *    `<table>` (`<thead>`, `<tbody>`, `<tfoot>`, `<tr>`, `<th scope="col">`, `<td>`) inside a
 *    native overflow scroll container (`scrollend`) with sticky `<thead>` (`position: sticky`).
 *  - **100% `ITableModel` / `ville.ui.table.model.Simple` Contract**:
 *    Accepts `new ville.ui.table.Table(tableModel)` or `setTableModel(model)`, automatically
 *    synchronizing columns, sorting (`sortByColumn`), filtering (`searchQuery`), and edits (`setValue`).
 *  - **Two-Tier Vertical Scaling (`STRAT-WIDGET-08`)**:
 *    * **Tier 1 (< `virtualThreshold` rows, default 250)**: Native CSS `content-visibility: auto` on `<tr>`.
 *    * **Tier 2 (>= `virtualThreshold` rows, up to 100,000+ rows)**: Windowed `<tbody>` rendering
 *      only the visible viewport slice (~35 rows) + top/bottom `<tr class="ville-table-spacer">` rows
 *      driven by native `scroll` / `scrollend` events at 60/120 FPS.
 *  - **Wide-Table & Pinned Columns Architecture (`2026-12-04`)**:
 *    * Supports dozens of columns cleanly via `wideMode` (`"auto" | "true" | "false"`), `minColumnWidth`,
 *      horizontal `MScrollShadow`, **Frozen/Pinned Left & Right Columns** (`pinnedLeftColumns`,
 *      `pinnedRightColumns` via CSS `position: sticky` + dynamic scroll-edge elevation shadow),
 *      per-column visibility (`setColumnVisible(col, bool)`), and an interactive `#top-layer`
 *      **Column Visibility Chooser Popover** (`columnMenuVisible: true`).
 *  - **Inline Double-Click Cell Editing**, **Pointer-Captured Column Resizing**, and
 *    **Zero-DOM-Mutation Live Search Highlighting (`CSS.highlights`)**.
 *
 * @childControl toolbar-bar {ville.ui.core.Box} Optional top utility bar hosting the Column Visibility Popover button
 * @childControl scroll-viewport {ville.ui.core.Box} Native overflow scroll wrapper around the semantic `<table>`
 * @childControl table-el {ville.ui.core.Widget} The inner semantic `<table>` element
 * @childControl statusbar {ville.ui.basic.Label} Footer status bar displaying row, column & selection counts
 */
qx.Class.define("ville.ui.table.Table", {
  extend: ville.ui.core.Box,

  /**
   * @param {ville.ui.table.ITableModel|null} [tableModel=null] Optional initial table model.
   */
  construct(tableModel = null) {
    // @ts-ignore
    super(new ville.ui.layout.VBox(0));
    this.addClass("ville-table");

    this.__columnWidths = {};
    this.__columnAlignments = {};
    this.__hiddenColumns = new Set();
    this.__selectedRowIndices = new Set();
    this.__scrollTop = 0;

    this._createChildControl("scroll-viewport");
    this._createChildControl("statusbar");

    this.__vendorThemeListenerId = ville.ui.theme.manager.Meta.getInstance().addListener(
      "changeVendorTheme",
      this._scheduleTableRender,
      this
    );

    if (tableModel) {
      this.setTableModel(tableModel);
    } else {
      this.setTableModel(new ville.ui.table.model.Simple());
    }
  },

  events: {
    /** Fired when a row is clicked/selected. Data: `{ rowIndex, rowData, selectedIndices }` */
    rowSelect: "qx.event.type.Data",

    /** Fired when the selection changes (`changeSelection` compatibility). */
    changeSelection: "qx.event.type.Data",

    /** Fired when an editable cell's value is modified by the user. Data: `{ row, col, value, oldValue }` */
    dataEdited: "qx.event.type.Data",

    /** Fired when a cell is tapped/clicked. Data: `{ row, col }` */
    cellTap: "qx.event.type.Data",

    /** Fired when a cell is double-clicked. Data: `{ row, col }` */
    cellDbltap: "qx.event.type.Data",

    /** Fired when column visibility changes. Data: `{ columnIndex, visible }` */
    columnVisibilityChanged: "qx.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "table"
    },

    /** Attached `ville.ui.table.ITableModel` (e.g. `ville.ui.table.model.Simple`). */
    tableModel: {
      check: "ville.ui.table.ITableModel",
      nullable: true,
      init: null,
      apply: "_applyTableModel",
      event: "changeTableModel"
    },

    /** Row height in pixels used for `contain-intrinsic-size` and Tier 2 windowing. */
    rowHeight: {
      check: "Integer",
      init: 34,
      apply: "_scheduleTableRender"
    },

    /** Row count threshold at which Tier 2 windowed `<tbody>` virtualization activates. */
    virtualThreshold: {
      check: "Integer",
      init: 250,
      apply: "_scheduleTableRender"
    },

    /** Maximum viewport height of the scrollable table area (in pixels or CSS string). */
    viewportHeight: {
      init: 260,
      apply: "_applyViewportHeight"
    },

    /** Whether alternating rows are striped (`false`, `true` / `"odd"`, or `"even"`). */
    striped: {
      init: true,
      apply: "_scheduleTableRender"
    },

    /** Whether hovering over a `<tbody>` row highlights it (`data-hover`). */
    highlightOnHover: {
      check: "Boolean",
      init: true,
      apply: "_scheduleTableRender"
    },

    /** Whether vertical borders are drawn between columns (`data-with-column-border`). */
    withColumnBorders: {
      check: "Boolean",
      init: true,
      apply: "_scheduleTableRender"
    },

    /** Whether horizontal borders are drawn between rows (`data-with-row-border`). */
    withRowBorders: {
      check: "Boolean",
      init: true,
      apply: "_scheduleTableRender"
    },

    /** Whether the footer status bar (`"Showing X of Y rows"`) is visible. */
    statusBarVisible: {
      check: "Boolean",
      init: true,
      apply: "_applyStatusBarVisible"
    },

    /**
     * Whether table cells are rendered in compact single-line mode (`true` by default):
     * cell content does not wrap and truncates with an ellipsis (`text-overflow: ellipsis`)
     * while exposing the full cell value via a native hover `title` tooltip.
     */
    compact: {
      check: "Boolean",
      init: true,
      apply: "_applyCompact",
      event: "changeCompact"
    },

    /**
     * Number of leading visible columns frozen to the left edge (`position: sticky; left: ...`).
     */
    pinnedLeftColumns: {
      check: "Integer",
      init: 0,
      apply: "_scheduleTableRender",
      event: "changePinnedLeftColumns"
    },

    /**
     * Number of trailing visible columns frozen to the right edge (`position: sticky; right: ...`).
     */
    pinnedRightColumns: {
      check: "Integer",
      init: 0,
      apply: "_scheduleTableRender",
      event: "changePinnedRightColumns"
    },

    /**
     * Minimum column width in pixels applied when rendering wide horizontal tables (`default: 115`).
     */
    minColumnWidth: {
      check: "Integer",
      init: 115,
      apply: "_scheduleTableRender"
    },

    /**
     * Horizontal wide-table sizing mode:
     * - `"auto"` (default): Activates `width: max-content; min-width: 100%` automatically when
     *   visible column count >= `8` or when `pinnedLeftColumns` / `pinnedRightColumns` > `0`.
     * - `"true"`: Always sizes table horizontally to `max-content` with horizontal scrolling.
     * - `"false"`: Stretches/fits columns within `100%` container width.
     */
    wideMode: {
      check: ["auto", "true", "false"],
      init: "auto",
      apply: "_scheduleTableRender"
    },

    /**
     * Whether to display a header bar with an interactive `Columns (visible/total)` Popover
     * checklist for toggling columns in wide tables (`false` by default).
     */
    columnMenuVisible: {
      check: "Boolean",
      init: false,
      apply: "_applyColumnMenuVisible"
    },

    /** Built-in Empty State outline icon name (`ville.ui.icon.Default.GLYPHS` key) shown when `rowCount === 0`. */
    emptyIcon: {
      check: "String",
      init: "SEARCH",
      apply: "_scheduleTableRender"
    },

    /** Built-in Empty State primary heading shown when `rowCount === 0`. */
    emptyTitle: {
      check: "String",
      init: "No records found",
      apply: "_scheduleTableRender"
    },

    /** Built-in Empty State secondary message shown below `emptyTitle` when `rowCount === 0`. */
    emptySubtitle: {
      check: "String",
      nullable: true,
      init: "Try adjusting your search or filter criteria.",
      apply: "_scheduleTableRender"
    },

    /** Selection mode (`"none"`, `"single"`, `"multi"`). */
    selectionMode: {
      check: ["none", "single", "multi"],
      init: "single"
    },

    /** Live search substring highlighted across visible cells via `CSS.highlights`. */
    highlightQuery: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyHighlightQuery"
    }
  },

  members: {
    /** @type {Object<number, number|string>} @private */
    __columnWidths: null,

    /** @type {Object<number, "left"|"center"|"right">} @private */
    __columnAlignments: null,

    /** @type {Set<number>} @private */
    __hiddenColumns: null,

    /** @type {Set<number>} @private */
    __selectedRowIndices: null,

    /** @type {number} @private */
    __scrollTop: 0,

    /** @type {boolean} @private */
    __renderScheduled: false,

    /** @type {string[]} @private */
    __modelListenerIds: null,

    /** @type {HTMLElement|null} @private */
    __colMenuPopoverEl: null,

    /** @type {ville.ui.form.Button|null} @private */
    __colMenuBtn: null,

    _createChildControlImpl(id) {
      let control;

      switch (id) {
        case "toolbar-bar": {
          control = new ville.ui.core.Box("div");
          control.addClass("ville-table-colmenu-bar");

          const hint = new ville.ui.basic.Label("Horizontal scroll & column pinning active");
          hint.addClass("ville-table-colmenu-hint");
          this.__colBarHint = hint;

          const btn = new ville.ui.form.Button("Columns");
          btn.setSize("xs");
          btn.setVariant("default");
          btn.addListener("execute", () => this._toggleColumnMenuPopover());
          this.__colMenuBtn = btn;

          control.add(hint, btn);
          this._addAt(control, 0);
          break;
        }

        case "scroll-viewport": {
          const vpH = this.getViewportHeight();
          control = new ville.ui.core.Box();
          control.addClass("ville-table-viewport");
          control.setStyles({
            flex: "1 1 0%",
            minHeight: "0",
            overflowY: "auto",
            overflowX: "auto",
            maxHeight: typeof vpH === "number" ? `${vpH}px` : String(vpH),
            width: "100%",
            position: "relative"
          });
          const vpEl = control.getContentElement();
          vpEl.addListener("scroll", () => {
            const domVp = vpEl.getDomElement();
            if (!domVp) return;
            this._syncHorizontalScrollState(domVp);

            const nextTop = domVp.scrollTop;
            const model = this.getTableModel();
            const rowCount = model ? model.getRowCount() : 0;
            const isRemote = Boolean(model && typeof model.prefetchRows === "function");
            if (rowCount >= this.getVirtualThreshold() || isRemote) {
              const rowH = this.getRowHeight() || 34;
              if (Math.abs(nextTop - this.__scrollTop) >= rowH * 2) {
                this.__scrollTop = nextTop;
                this._renderTableDom();
              }
            }
          });

          const tableWidget = this._createChildControl("table-el");
          control.add(tableWidget);
          this._add(control, { flex: 1 });
          break;
        }

        case "table-el": {
          control = new ville.ui.core.Box("table");
          control.addClass("ville-simpletable");
          const tblEl = control.getContentElement();
          tblEl.setAttributes({
            "data-with-table-border": "true",
            "data-tabular-nums": "true"
          });
          tblEl.addListener("click", this._onTableClick, this);
          tblEl.addListener("dblclick", this._onTableDblClick, this);
          tblEl.addListener("keydown", this._onTableKeyDown, this);
          tblEl.addListener("pointerdown", this._onHeaderResizePointerDown, this);
          break;
        }

        case "statusbar":
          control = new ville.ui.basic.Label("0 rows");
          control.addClass("ville-table-statusbar");
          control.setStyles({
            fontSize: "0.75rem",
            opacity: "0.75",
            padding: "6px 10px"
          });
          this._add(control);
          break;
      }

      return control || super._createChildControlImpl(id);
    },

    /**
     * Updates `data-scrolled-x` and `data-scrolled-right` attributes on the outer `.ville-table`
     * so pinned left/right columns cast an elevation shadow only while scrolled horizontally.
     *
     * @param {HTMLElement} [domVp]
     * @private
     */
    _syncHorizontalScrollState(domVp) {
      const vp =
        domVp ||
        this.getChildControl("scroll-viewport", true)
          ?.getContentElement()
          ?.getDomElement();
      if (!vp) return;
      const maxScrollLeft = Math.max(0, vp.scrollWidth - vp.clientWidth);
      const hasLeftScroll = vp.scrollLeft > 2;
      const hasRightScroll = maxScrollLeft - vp.scrollLeft > 2;
      this.setAttribute("data-scrolled-x", hasLeftScroll ? "true" : "false");
      this.setAttribute("data-scrolled-right", hasRightScroll ? "true" : "false");
    },

    _applyColumnMenuVisible(value) {
      if (value) {
        this.getChildControl("toolbar-bar").show();
        this._scheduleTableRender();
      } else {
        const bar = this.getChildControl("toolbar-bar", true);
        if (bar) bar.exclude();
      }
    },

    /**
     * Shows or hides a specific column by model index (`0..columnCount-1`).
     *
     * @param {number} columnIndex
     * @param {boolean} visible
     */
    setColumnVisible(columnIndex, visible) {
      if (visible) {
        this.__hiddenColumns.delete(columnIndex);
      } else {
        this.__hiddenColumns.add(columnIndex);
      }
      this.fireDataEvent("columnVisibilityChanged", {
        columnIndex,
        visible: Boolean(visible)
      });
      this._scheduleTableRender();
    },

    /**
     * Returns `true` if `columnIndex` is currently visible.
     *
     * @param {number} columnIndex
     * @returns {boolean}
     */
    isColumnVisible(columnIndex) {
      return !this.__hiddenColumns.has(columnIndex);
    },

    /**
     * Resets all hidden columns back to visible.
     */
    showAllColumns() {
      this.__hiddenColumns.clear();
      this._scheduleTableRender();
    },

    /**
     * Opens/toggles the `#top-layer` Column Visibility checklist popover anchored below `__colMenuBtn`.
     *
     * @private
     */
    _toggleColumnMenuPopover() {
      const model = this.getTableModel();
      if (!model || typeof document === "undefined") return;

      if (!this.__colMenuPopoverEl || !this.__colMenuPopoverEl.isConnected) {
        const pop = document.createElement("div");
        pop.className = "ville-table-colmenu-popover";
        pop.setAttribute("popover", "auto");
        document.body.appendChild(pop);
        this.__colMenuPopoverEl = pop;
      }

      const pop = this.__colMenuPopoverEl;
      if (typeof pop.matches === "function" && pop.matches(":popover-open")) {
        pop.hidePopover();
        return;
      }

      this._populateColumnMenuDom(pop, model);

      const btnDom = this.__colMenuBtn
        ? this.__colMenuBtn.getContentElement().getDomElement()
        : null;
      if (btnDom) {
        const r = btnDom.getBoundingClientRect();
        pop.style.top = `${Math.round(r.bottom + 6)}px`;
        pop.style.left = `${Math.max(12, Math.round(r.right - 235))}px`;
      }

      if (typeof pop.showPopover === "function") {
        pop.showPopover();
      }
    },

    _populateColumnMenuDom(pop, model) {
      pop.innerHTML = "";
      const colCount = model.getColumnCount();

      const hdr = document.createElement("div");
      hdr.className = "ville-table-colmenu-header";

      const title = document.createElement("span");
      title.textContent = "Visible Columns";

      const showAllBtn = document.createElement("button");
      showAllBtn.type = "button";
      showAllBtn.className = "ville-table-colmenu-reset";
      showAllBtn.textContent = "Show all";
      showAllBtn.addEventListener("click", () => {
        this.showAllColumns();
        this._populateColumnMenuDom(pop, model);
      });

      hdr.appendChild(title);
      hdr.appendChild(showAllBtn);
      pop.appendChild(hdr);

      const list = document.createElement("div");
      list.className = "ville-table-colmenu-list";

      const pinL = this.getPinnedLeftColumns();
      for (let c = 0; c < colCount; c++) {
        const row = document.createElement("label");
        row.className = "ville-table-colmenu-item";

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = this.isColumnVisible(c);

        // Prevent hiding the very last visible column
        cb.addEventListener("change", () => {
          const visibleAfter =
            colCount - this.__hiddenColumns.size + (cb.checked ? 1 : -1);
          if (visibleAfter < 1) {
            cb.checked = true;
            return;
          }
          this.setColumnVisible(c, cb.checked);
        });

        const txt = document.createElement("span");
        txt.textContent = model.getColumnName(c) || `Column ${c + 1}`;

        row.appendChild(cb);
        row.appendChild(txt);

        if (c < pinL) {
          const badge = document.createElement("span");
          badge.className = "ville-table-colmenu-pin-badge";
          badge.textContent = "Pinned";
          row.appendChild(badge);
        }

        list.appendChild(row);
      }

      pop.appendChild(list);
    },

    _applyViewportHeight(value) {
      const vp = this.getChildControl("scroll-viewport", true);
      if (vp) {
        vp.setStyle(
          "maxHeight",
          typeof value === "number" ? `${value}px` : String(value)
        );
      }
    },

    _applyStatusBarVisible(value) {
      const sb = this.getChildControl("statusbar", true);
      if (sb) {
        value ? sb.show() : sb.exclude();
      }
    },

    _applyCompact(value) {
      const flag = value ? "true" : "false";
      this._setAttribute("data-compact", flag);
      const tableWidget = this.getChildControl("table-el", true);
      if (tableWidget) {
        tableWidget.setAttribute("data-compact", flag);
      }
      this._scheduleTableRender();
    },

    /**
     * Generates the inline SVG markup for the built-in Empty State icon (`this.getEmptyIcon()`).
     *
     * @returns {string}
     * @protected
     */
    _getEmptyStateIconSvg() {
      const iconKey = String(this.getEmptyIcon() || "SEARCH")
        .toUpperCase()
        .replace(/-/g, "_");
      const glyph =
        (ville.ui.icon &&
          ville.ui.icon.Default &&
          ville.ui.icon.Default.GLYPHS &&
          (ville.ui.icon.Default.GLYPHS[iconKey] ||
            ville.ui.icon.Default.GLYPHS.SEARCH)) ||
        null;
      if (!glyph) return "";
      const viewBox = glyph.viewBox || "0 0 24 24";
      const fill = glyph.fill || "none";
      const stroke = glyph.stroke || "currentColor";
      const strokeWidth = glyph.strokeWidth
        ? ` stroke-width="${glyph.strokeWidth}"`
        : ' stroke-width="2"';
      const strokeLinecap = glyph.strokeLinecap
        ? ` stroke-linecap="${glyph.strokeLinecap}"`
        : ' stroke-linecap="round"';
      const strokeLinejoin = glyph.strokeLinejoin
        ? ` stroke-linejoin="${glyph.strokeLinejoin}"`
        : ' stroke-linejoin="round"';
      const inner = glyph.markup || `<path d="${glyph.path || ""}"/>`;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="20px" height="20px" fill="${fill}" stroke="${stroke}"${strokeWidth}${strokeLinecap}${strokeLinejoin} aria-hidden="true">${inner}</svg>`;
    },

    _applyTableModel(value, old) {
      if (old && this.__modelListenerIds) {
        for (const id of this.__modelListenerIds) {
          old.removeListenerById(id);
        }
      }
      this.__modelListenerIds = [];
      this.__selectedRowIndices.clear();
      this.__hiddenColumns.clear();
      this.__scrollTop = 0;

      if (value) {
        this.__modelListenerIds.push(
          value.addListener("dataChanged", this._scheduleTableRender, this),
          value.addListener("metaDataChanged", this._scheduleTableRender, this),
          value.addListener("sorted", this._scheduleTableRender, this)
        );
        if (typeof value.getSearchQuery === "function") {
          this.__modelListenerIds.push(
            value.addListener(
              "changeSearchQuery",
              (e) => this.setHighlightQuery(e.getData()),
              this
            )
          );
        }
      }

      this._scheduleTableRender();
    },

    /**
     * Sets the width of a specific column in pixels (or CSS string).
     *
     * @param {number} columnIndex
     * @param {number|string} width
     */
    setColumnWidth(columnIndex, width) {
      this.__columnWidths[columnIndex] =
        typeof width === "number" ? `${width}px` : String(width);
      this._scheduleTableRender();
    },

    /**
     * Sets horizontal alignment (`"left"`, `"center"`, `"right"`) for a specific column.
     *
     * @param {number} columnIndex
     * @param {"left"|"center"|"right"} align
     */
    setColumnAlignment(columnIndex, align) {
      this.__columnAlignments[columnIndex] = align;
      this._scheduleTableRender();
    },

    /**
     * Returns the selected row indices as an array of integers.
     *
     * @returns {number[]}
     */
    getSelectedRowIndices() {
      return Array.from(this.__selectedRowIndices);
    },

    /**
     * Returns the data maps for all currently selected rows.
     *
     * @returns {Array<Object>}
     */
    getSelectedRows() {
      const model = this.getTableModel();
      if (!model) return [];
      return this.getSelectedRowIndices().map((idx) =>
        typeof model.getRowDataAsMap === "function"
          ? model.getRowDataAsMap(idx)
          : model.getRowData(idx)
      );
    },

    /**
     * Selects the specified row index (or array of indices).
     *
     * @param {number|number[]} rowIndexOrArr
     */
    setSelectedRowIndices(rowIndexOrArr) {
      this.__selectedRowIndices.clear();
      const list = Array.isArray(rowIndexOrArr) ? rowIndexOrArr : [rowIndexOrArr];
      for (const idx of list) {
        if (typeof idx === "number" && idx >= 0) {
          this.__selectedRowIndices.add(idx);
        }
      }
      this._scheduleTableRender();
    },

    /**
     * Clears the current row selection.
     */
    resetSelection() {
      this.__selectedRowIndices.clear();
      this._scheduleTableRender();
    },

    _scheduleTableRender() {
      if (this.__renderScheduled) return;
      this.__renderScheduled = true;
      queueMicrotask(() => {
        this.__renderScheduled = false;
        if (!this.isDisposed()) {
          this._renderTableDom();
        }
      });
    },

    /**
     * Parses a configured column width (`"150px"`, `150`) or falls back to `minColumnWidth`.
     *
     * @param {number} colIdx
     * @returns {number}
     * @private
     */
    _estimateColumnWidthPx(colIdx) {
      const raw = this.__columnWidths[colIdx];
      if (typeof raw === "number") return raw;
      if (typeof raw === "string" && raw.endsWith("px")) {
        const parsed = parseFloat(raw);
        if (Number.isFinite(parsed)) return parsed;
      }
      return this.getMinColumnWidth() || 115;
    },

    /**
     * Renders the semantic `<thead>` and Tier 1 / Tier 2 `<tbody>` (or Empty State) into `table-el`,
     * including CSS `position: sticky` left/right pinned columns for wide tables.
     *
     * @protected
     */
    _renderTableDom() {
      const tableWidget = this.getChildControl("table-el", true);
      const model = this.getTableModel();
      if (!tableWidget || !model) return;

      const isCompact = Boolean(this.getCompact());
      this._setAttribute("data-compact", flagBool(isCompact));
      tableWidget.setAttribute("data-compact", flagBool(isCompact));

      const totalCols = model.getColumnCount();
      const visibleCols = [];
      for (let c = 0; c < totalCols; c++) {
        if (!this.__hiddenColumns.has(c)) {
          visibleCols.push(c);
        }
      }

      const pinLeftCount = Math.max(
        0,
        Math.min(visibleCols.length, this.getPinnedLeftColumns() || 0)
      );
      const pinRightCount = Math.max(
        0,
        Math.min(
          Math.max(0, visibleCols.length - pinLeftCount),
          this.getPinnedRightColumns() || 0
        )
      );

      const widePref = this.getWideMode();
      const isWide =
        widePref === "true" ||
        (widePref === "auto" &&
          (visibleCols.length >= 8 || pinLeftCount > 0 || pinRightCount > 0));

      tableWidget.setAttribute("data-wide", isWide ? "true" : "false");
      this.setAttribute("data-wide", isWide ? "true" : "false");

      // Update Column Menu button readout if enabled
      if (this.getColumnMenuVisible() && this.__colMenuBtn) {
        this.__colMenuBtn.setLabel(`Columns (${visibleCols.length}/${totalCols})`);
        if (this.__colBarHint) {
          const pinNote =
            pinLeftCount > 0
              ? `${pinLeftCount} left column${pinLeftCount > 1 ? "s" : ""} pinned · Scroll horizontally →`
              : `${visibleCols.length} columns active`;
          this.__colBarHint.setValue(pinNote);
        }
      }

      // Pre-compute initial sticky left & right offsets across visibleCols
      const leftOffsets = {};
      let accLeft = 0;
      for (let v = 0; v < pinLeftCount; v++) {
        const colIdx = visibleCols[v];
        leftOffsets[v] = accLeft;
        accLeft += this._estimateColumnWidthPx(colIdx);
      }

      const rightOffsets = {};
      let accRight = 0;
      for (
        let v = visibleCols.length - 1;
        v >= visibleCols.length - pinRightCount;
        v--
      ) {
        const colIdx = visibleCols[v];
        rightOffsets[v] = accRight;
        accRight += this._estimateColumnWidthPx(colIdx);
      }

      const minColPx = this.getMinColumnWidth() || 115;
      const rowCount = model.getRowCount();
      const totalUnfiltered =
        typeof model.getUnfilteredRowCount === "function"
          ? model.getUnfilteredRowCount()
          : rowCount;
      const sortCol = model.getSortColumnIndex();
      const sortAsc = model.isSortAscending();

      const escape = (str) =>
        String(str ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

      const withRowBorders = this.getWithRowBorders();
      const withColBorders = this.getWithColumnBorders();
      const hoverAttr = this.getHighlightOnHover() ? ' data-hover="true"' : "";
      const rowBorderAttr = withRowBorders ? ' data-with-row-border="true"' : "";
      const colBorderAttr = withColBorders ? ' data-with-column-border="true"' : "";
      const stripedVal = this.getStriped();
      const stripedAttr =
        stripedVal === true || stripedVal === "odd"
          ? ' data-striped="odd"'
          : stripedVal === "even"
          ? ' data-striped="even"'
          : "";

      const activeVendor =
        ville.ui.theme.manager.Meta.getInstance().getVendorTheme() ||
        ville.core.Environment.get("ville.cssEngine") ||
        "ville";
      const isMantine = activeVendor === "mantine";
      const theadCls = isMantine
        ? "m_b242d975 mantine-Table-thead ville-simpletable-thead"
        : "ville-simpletable-thead";
      const trCls = isMantine
        ? "m_4e7aa4fd mantine-Table-tr ville-simpletable-tr"
        : "ville-simpletable-tr";
      const thCls = isMantine
        ? "m_4e7aa4f3 mantine-Table-th ville-simpletable-th"
        : "ville-simpletable-th";
      const tbodyCls = isMantine
        ? "m_b2404537 mantine-Table-tbody ville-simpletable-tbody"
        : "ville-simpletable-tbody";
      const tdCls = isMantine
        ? "m_4e7aa4ef mantine-Table-td ville-simpletable-td"
        : "ville-simpletable-td";

      const parts = [];

      // 1. Sticky Semantic <thead> with sort indicators, pinned attributes & pointer-captured resize handles
      if (visibleCols.length > 0) {
        parts.push(`<thead class="${theadCls}" data-sticky="true">`);
        parts.push(`<tr class="${trCls}"${rowBorderAttr}>`);

        for (let v = 0; v < visibleCols.length; v++) {
          const c = visibleCols[v];
          const colName = model.getColumnName(c) || "";
          const sortable = model.isColumnSortable(c);
          const editable = model.isColumnEditable(c);
          const isSorted = sortCol === c;
          const ariaSort = isSorted
            ? ` aria-sort="${sortAsc ? "ascending" : "descending"}"`
            : "";
          const sortIndicator = sortable
            ? isSorted
              ? sortAsc
                ? " ▲"
                : " ▼"
              : " ⇅"
            : "";
          const editBadge = editable ? " ✎" : "";
          const align = this.__columnAlignments[c] || "left";
          const explicitW = this.__columnWidths[c];
          const widthStyle = explicitW
            ? `width:${escape(explicitW)};min-width:${escape(explicitW)};`
            : isWide
            ? `min-width:${minColPx}px;`
            : "";
          const cursorStyle = sortable ? "cursor:pointer;user-select:none;" : "";

          let pinAttrs = "";
          let pinStyles = "";
          if (v < pinLeftCount) {
            pinAttrs += ' data-pinned="left"';
            if (v === pinLeftCount - 1) {
              pinAttrs += ' data-pinned-edge="left"';
            }
            pinStyles = `left:${leftOffsets[v]}px;`;
          } else if (v >= visibleCols.length - pinRightCount) {
            pinAttrs += ' data-pinned="right"';
            if (v === visibleCols.length - pinRightCount) {
              pinAttrs += ' data-pinned-edge="right"';
            }
            pinStyles = `right:${rightOffsets[v]}px;`;
          }

          parts.push(
            `<th scope="col" class="${thCls}" data-col-index="${c}" data-vis-index="${v}"${pinAttrs}${
              sortable ? ' data-sortable="true" tabindex="0"' : ""
            }${colBorderAttr}${ariaSort} style="text-align:${align};${widthStyle}${pinStyles}${cursorStyle}">` +
              `<span>${escape(colName)}${editBadge}</span>` +
              `<span class="ville-simpletable-sort-icon" aria-hidden="true">${sortIndicator}</span>` +
              `<span class="ville-table-col-resizer" data-resize-col="${c}" style="position:absolute;top:0;right:0;bottom:0;width:6px;cursor:col-resize;"></span>` +
            `</th>`
          );
        }

        parts.push(`</tr></thead>`);
      }

      // 2. Semantic <tbody> (Built-in Empty State when rowCount === 0, else Tier 1 / Tier 2 rows)
      parts.push(`<tbody class="${tbodyCls}">`);

      const threshold = this.getVirtualThreshold() || 250;
      const rowH = this.getRowHeight() || 34;
      const isRemoteModel = typeof model.prefetchRows === "function";
      const useTier2 = rowCount >= threshold || isRemoteModel;

      let startRow = 0;
      let endRow = rowCount;

      if (rowCount === 0 || visibleCols.length === 0) {
        const isBusyRemote =
          isRemoteModel &&
          typeof model.getBusy === "function" &&
          model.getBusy();
        const iconSvg = this._getEmptyStateIconSvg();
        const emptyTitle = escape(
          isBusyRemote
            ? "Loading remote dataset..."
            : this.getEmptyTitle() || "No records found"
        );
        const emptySub =
          !isBusyRemote && this.getEmptySubtitle()
            ? `<div class="ville-table-empty-subtitle">${escape(
                this.getEmptySubtitle()
              )}</div>`
            : "";
        parts.push(
          `<tr class="ville-table-empty-row">` +
            `<td colspan="${Math.max(1, visibleCols.length)}" class="ville-table-empty-cell">` +
              `<div class="ville-table-empty-state">` +
                `<div class="ville-table-empty-icon-box">${iconSvg}</div>` +
                `<div class="ville-table-empty-title">${emptyTitle}</div>` +
                `${emptySub}` +
              `</div>` +
            `</td>` +
          `</tr>`
        );
      } else {
        if (useTier2) {
          const vp = this.getChildControl("scroll-viewport", true);
          const vpDom = vp ? vp.getContentElement().getDomElement() : null;
          const scrollTop = vpDom ? vpDom.scrollTop : this.__scrollTop;
          const viewportH =
            (vpDom && vpDom.clientHeight) ||
            Number(this.getViewportHeight()) ||
            260;
          const overscan = 10;
          startRow = Math.max(0, Math.floor(scrollTop / rowH) - overscan);
          endRow = Math.min(
            rowCount,
            Math.ceil((scrollTop + viewportH) / rowH) + overscan
          );
        }

        if (isRemoteModel && endRow > startRow) {
          model.prefetchRows(startRow, Math.max(startRow, endRow - 1));
        }

        if (useTier2 && startRow > 0) {
          parts.push(
            `<tr class="ville-table-spacer-top" aria-hidden="true" style="height:${
              startRow * rowH
            }px;"><td colspan="${Math.max(1, visibleCols.length)}" style="padding:0;border:0;"></td></tr>`
          );
        }

        for (let r = startRow; r < endRow; r++) {
          const isSelected = this.__selectedRowIndices.has(r);
          const rowLoaded =
            !isRemoteModel ||
            typeof model.isRowLoaded !== "function" ||
            model.isRowLoaded(r);
          const selAttr = isSelected
            ? ' data-selected="true" aria-selected="true"'
            : ' aria-selected="false"';
          const loadingAttr = !rowLoaded ? ' data-loading="true"' : "";
          const cvStyle = useTier2
            ? `height:${rowH}px;`
            : `content-visibility:auto;contain-intrinsic-size:auto ${rowH}px;`;

          parts.push(
            `<tr class="${trCls}" data-row-index="${r}" tabindex="0"${rowBorderAttr}${hoverAttr}${stripedAttr}${selAttr}${loadingAttr} style="${cvStyle}">`
          );

          for (let v = 0; v < visibleCols.length; v++) {
            const c = visibleCols[v];
            const val = rowLoaded ? model.getValue(c, r) : "⋯";
            const escapedVal = escape(val);
            const align =
              this.__columnAlignments[c] ||
              (typeof val === "number" ? "right" : "left");
            const editableAttr =
              rowLoaded && model.isColumnEditable(c)
                ? ' data-editable="true"'
                : "";
            const titleAttr =
              isCompact && rowLoaded && escapedVal
                ? ` title="${escapedVal}"`
                : "";
            const explicitW = this.__columnWidths[c];
            const widthStyle = explicitW
              ? `width:${escape(explicitW)};min-width:${escape(explicitW)};max-width:${escape(explicitW)};`
              : isWide
              ? `min-width:${minColPx}px;`
              : "";

            let pinAttrs = "";
            let pinStyles = "";
            if (v < pinLeftCount) {
              pinAttrs += ' data-pinned="left"';
              if (v === pinLeftCount - 1) {
                pinAttrs += ' data-pinned-edge="left"';
              }
              pinStyles = `left:${leftOffsets[v]}px;`;
            } else if (v >= visibleCols.length - pinRightCount) {
              pinAttrs += ' data-pinned="right"';
              if (v === visibleCols.length - pinRightCount) {
                pinAttrs += ' data-pinned-edge="right"';
              }
              pinStyles = `right:${rightOffsets[v]}px;`;
            }

            parts.push(
              `<td class="${tdCls}" data-row-index="${r}" data-col-index="${c}" data-vis-index="${v}"${pinAttrs}${editableAttr}${colBorderAttr}${titleAttr} style="text-align:${align};${widthStyle}${pinStyles}">${escapedVal}</td>`
            );
          }

          parts.push(`</tr>`);
        }

        if (useTier2 && endRow < rowCount) {
          parts.push(
            `<tr class="ville-table-spacer-bottom" aria-hidden="true" style="height:${
              (rowCount - endRow) * rowH
            }px;"><td colspan="${Math.max(1, visibleCols.length)}" style="padding:0;border:0;"></td></tr>`
          );
        }
      }

      parts.push(`</tbody>`);

      tableWidget.getContentElement().setAttribute("html", parts.join(""));

      // Update statusbar readout
      const sb = this.getChildControl("statusbar", true);
      if (sb) {
        const remoteBlocks =
          isRemoteModel && typeof model.getCachedBlockCount === "function"
            ? ` · Remote LRU (${model.getCachedBlockCount()} cached blocks)`
            : "";
        const tierLabel = useTier2
          ? `Tier 2 Virtual Window (${endRow - startRow} DOM rows)${remoteBlocks}`
          : `Tier 1 CSS content-visibility`;
        const filterLabel =
          rowCount !== totalUnfiltered
            ? `${rowCount} of ${totalUnfiltered} rows`
            : `${rowCount} rows`;
        const colLabel =
          visibleCols.length !== totalCols
            ? ` · ${visibleCols.length}/${totalCols} cols`
            : ` · ${totalCols} cols`;
        const pinLabel =
          pinLeftCount > 0 || pinRightCount > 0
            ? ` · Pinned (${pinLeftCount}L${pinRightCount > 0 ? "/" + pinRightCount + "R" : ""})`
            : "";
        const selCount = this.__selectedRowIndices.size;
        const selLabel = selCount > 0 ? ` · ${selCount} selected` : "";
        const compactLabel = isCompact ? " · Compact" : "";
        sb.setValue(
          `${filterLabel}${colLabel}${pinLabel}${selLabel}${compactLabel} · ${tierLabel}`
        );
      }

      ville.ui.core.Widget.scheduleFlush();

      // After DOM flush: sync exact measured sticky column offsets + horizontal scroll shadow + CSS.highlights
      queueMicrotask(() => {
        if (this.isDisposed()) return;
        const domTbl = /** @type {HTMLTableElement|null} */ (
          tableWidget.getContentElement().getDomElement()
        );
        if (domTbl && (pinLeftCount > 0 || pinRightCount > 0)) {
          this._reconcilePinnedColumnOffsets(domTbl, pinLeftCount, pinRightCount);
        }
        this._syncHorizontalScrollState();

        const q =
          this.getHighlightQuery() ||
          (typeof model.getSearchQuery === "function"
            ? model.getSearchQuery()
            : null);
        ville.ui.core.MDataView.applyCssHighlight(domTbl, q);
      });
    },

    /**
     * Measures live `<th>` widths after DOM flush so multi-column pinned `left` / `right`
     * offsets align to the exact sub-pixel even when column widths were not explicitly set.
     *
     * @param {HTMLTableElement} domTbl
     * @param {number} pinLeftCount
     * @param {number} pinRightCount
     * @private
     */
    _reconcilePinnedColumnOffsets(domTbl, pinLeftCount, pinRightCount) {
      const thList = Array.from(domTbl.querySelectorAll("thead th[data-vis-index]"));
      if (thList.length === 0) return;

      if (pinLeftCount > 1) {
        let sumL = 0;
        for (let v = 0; v < Math.min(pinLeftCount, thList.length); v++) {
          const px = `${Math.round(sumL)}px`;
          domTbl
            .querySelectorAll(`[data-vis-index="${v}"][data-pinned="left"]`)
            .forEach((cell) => {
              /** @type {HTMLElement} */ (cell).style.left = px;
            });
          sumL += /** @type {HTMLElement} */ (thList[v]).getBoundingClientRect().width;
        }
      }

      if (pinRightCount > 1) {
        let sumR = 0;
        for (
          let v = thList.length - 1;
          v >= Math.max(0, thList.length - pinRightCount);
          v--
        ) {
          const px = `${Math.round(sumR)}px`;
          domTbl
            .querySelectorAll(`[data-vis-index="${v}"][data-pinned="right"]`)
            .forEach((cell) => {
              /** @type {HTMLElement} */ (cell).style.right = px;
            });
          sumR += /** @type {HTMLElement} */ (thList[v]).getBoundingClientRect().width;
        }
      }
    },

    _applyHighlightQuery(value) {
      const tableWidget = this.getChildControl("table-el", true);
      const domTbl = tableWidget
        ? tableWidget.getContentElement().getDomElement()
        : null;
      ville.ui.core.MDataView.applyCssHighlight(domTbl, value);
    },

    _onTableClick(e) {
      if (!this.getEnabled()) return;
      const model = this.getTableModel();
      if (!model) return;

      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function") return;

      if (target.closest("[data-resize-col]") || target.tagName === "INPUT") {
        return;
      }

      const th = target.closest("th[data-col-index]");
      if (th) {
        const colIdx = Number(th.getAttribute("data-col-index"));
        if (model.isColumnSortable(colIdx)) {
          const nextAsc =
            model.getSortColumnIndex() === colIdx ? !model.isSortAscending() : true;
          model.sortByColumn(colIdx, nextAsc);
        }
        return;
      }

      const td = target.closest("td[data-row-index]");
      const tr = target.closest("tr[data-row-index]");
      if (!tr) return;

      const rowIdx = Number(tr.getAttribute("data-row-index"));
      const colIdx = td ? Number(td.getAttribute("data-col-index")) : 0;

      this.fireDataEvent("cellTap", { row: rowIdx, col: colIdx });

      const selMode = this.getSelectionMode();
      if (selMode !== "none") {
        if (selMode === "multi" && (nativeEvt.metaKey || nativeEvt.ctrlKey)) {
          if (this.__selectedRowIndices.has(rowIdx)) {
            this.__selectedRowIndices.delete(rowIdx);
          } else {
            this.__selectedRowIndices.add(rowIdx);
          }
        } else {
          this.__selectedRowIndices.clear();
          this.__selectedRowIndices.add(rowIdx);
        }

        this._renderTableDom();
        const rowData =
          typeof model.getRowDataAsMap === "function"
            ? model.getRowDataAsMap(rowIdx)
            : model.getRowData(rowIdx);
        const selIndices = this.getSelectedRowIndices();
        this.fireDataEvent("rowSelect", {
          rowIndex: rowIdx,
          rowData,
          selectedIndices: selIndices
        });
        this.fireDataEvent("changeSelection", selIndices);
      }
    },

    _onTableDblClick(e) {
      if (!this.getEnabled()) return;
      const model = this.getTableModel();
      if (!model) return;

      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function") return;

      const td = /** @type {HTMLElement|null} */ (
        target.closest("td[data-row-index][data-col-index]")
      );
      if (!td || td.querySelector("input")) return;

      const rowIdx = Number(td.getAttribute("data-row-index"));
      const colIdx = Number(td.getAttribute("data-col-index"));

      this.fireDataEvent("cellDbltap", { row: rowIdx, col: colIdx });

      if (!model.isColumnEditable(colIdx)) return;

      const oldVal = model.getValue(colIdx, rowIdx);
      const isNumeric = typeof oldVal === "number";
      const input = document.createElement("input");
      input.type = isNumeric ? "number" : "text";
      input.value = oldVal !== undefined && oldVal !== null ? String(oldVal) : "";
      input.className = "ville-table-inline-editor";
      input.style.width = "100%";
      input.style.boxSizing = "border-box";
      input.style.font = "inherit";
      input.style.padding = "2px 4px";

      let committed = false;
      const commit = (save) => {
        if (committed) return;
        committed = true;
        if (save) {
          const nextVal = isNumeric ? Number(input.value) : input.value;
          if (nextVal !== oldVal) {
            model.setValue(colIdx, rowIdx, nextVal);
            this.fireDataEvent("dataEdited", {
              row: rowIdx,
              col: colIdx,
              value: nextVal,
              oldValue: oldVal
            });
          } else {
            this._renderTableDom();
          }
        } else {
          this._renderTableDom();
        }
      };

      input.addEventListener("keydown", (ke) => {
        if (ke.key === "Enter") {
          ke.preventDefault();
          commit(true);
        } else if (ke.key === "Escape") {
          ke.preventDefault();
          commit(false);
        }
      });
      input.addEventListener("blur", () => commit(true), { once: true });

      td.textContent = "";
      td.appendChild(input);
      input.focus();
      input.select();
    },

    _onHeaderResizePointerDown(e) {
      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function") return;

      const handle = /** @type {HTMLElement|null} */ (
        target.closest("[data-resize-col]")
      );
      if (!handle) return;

      const th = handle.closest("th");
      if (!th) return;

      if (typeof e.preventDefault === "function") {
        e.preventDefault();
      }
      if (typeof e.stopPropagation === "function") {
        e.stopPropagation();
      }

      const colIdx = Number(handle.getAttribute("data-resize-col"));
      const startX = nativeEvt.clientX;
      const startWidth = th.getBoundingClientRect().width;
      const pointerId = nativeEvt.pointerId;

      if (pointerId != null && typeof handle.setPointerCapture === "function") {
        try {
          handle.setPointerCapture(pointerId);
        } catch (_) {}
      }

      const onMove = (me) => {
        const nextW = Math.max(56, Math.round(startWidth + (me.clientX - startX)));
        const wPx = `${nextW}px`;
        th.style.width = wPx;
        th.style.minWidth = wPx;
        this.__columnWidths[colIdx] = wPx;
      };

      const onUp = () => {
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onUp);
        handle.removeEventListener("pointercancel", onUp);
        this._scheduleTableRender();
      };

      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onUp);
      handle.addEventListener("pointercancel", onUp);
    },

    _onTableKeyDown(e) {
      if (!this.getEnabled()) return;
      const model = this.getTableModel();
      if (!model) return;

      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function" || target.tagName === "INPUT") {
        return;
      }

      const key = typeof e.getKey === "function" ? e.getKey() : nativeEvt.key;

      const th = target.closest("th[data-col-index]");
      if (th && (key === "Enter" || key === " " || key === "Spacebar")) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const colIdx = Number(th.getAttribute("data-col-index"));
        if (model.isColumnSortable(colIdx)) {
          const nextAsc =
            model.getSortColumnIndex() === colIdx ? !model.isSortAscending() : true;
          model.sortByColumn(colIdx, nextAsc);
        }
        return;
      }

      const tr = target.closest("tr[data-row-index]");
      if (!tr) return;

      const rowIdx = Number(tr.getAttribute("data-row-index"));
      const rowCount = model.getRowCount();

      if (key === "ArrowDown" || key === "ArrowUp") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const nextIdx =
          key === "ArrowDown"
            ? Math.min(rowCount - 1, rowIdx + 1)
            : Math.max(0, rowIdx - 1);
        this.setSelectedRowIndices([nextIdx]);
        const rowData =
          typeof model.getRowDataAsMap === "function"
            ? model.getRowDataAsMap(nextIdx)
            : model.getRowData(nextIdx);
        this.fireDataEvent("rowSelect", {
          rowIndex: nextIdx,
          rowData,
          selectedIndices: [nextIdx]
        });
        this.fireDataEvent("changeSelection", [nextIdx]);
        queueMicrotask(() => {
          const tblEl = this.getChildControl("table-el", true)?.getContentElement()?.getDomElement();
          const nextTr = /** @type {HTMLElement|null} */ (
            tblEl ? tblEl.querySelector(`tr[data-row-index="${nextIdx}"]`) : null
          );
          if (nextTr) nextTr.focus();
        });
      }
    }
  },

  destruct() {
    if (this.__colMenuPopoverEl && this.__colMenuPopoverEl.isConnected) {
      this.__colMenuPopoverEl.remove();
      this.__colMenuPopoverEl = null;
    }
    if (this.__vendorThemeListenerId) {
      ville.ui.theme.manager.Meta.getInstance().removeListenerById(
        this.__vendorThemeListenerId
      );
      this.__vendorThemeListenerId = null;
    }
    const model = this.getTableModel();
    if (model && this.__modelListenerIds) {
      for (const id of this.__modelListenerIds) {
        model.removeListenerById(id);
      }
    }
    this.__modelListenerIds = null;
    this.__columnWidths = null;
    this.__columnAlignments = null;
    this.__hiddenColumns = null;
    this.__selectedRowIndices = null;
  }
});

function flagBool(v) {
  return v ? "true" : "false";
}
