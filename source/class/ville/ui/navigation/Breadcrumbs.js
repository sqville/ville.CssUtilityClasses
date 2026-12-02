/**
 * Semantic WAI-ARIA Breadcrumb Trail (`ville.ui.navigation.Breadcrumbs` — `STRAT-WIDGET-09`).
 *
 * Renders a single-root semantic `<nav aria-label="Breadcrumb">` containing an
 * ordered `<ol class="ville-breadcrumbs-list">` of `<li>` items and separator spans,
 * with zero child `Widget` overhead per breadcrumb item and a single delegated
 * `"click"` listener that fires the `"itemClick"` data event (`{ index, item, value, label }`).
 *
 * @example
 * const breadcrumbs = new ville.ui.navigation.Breadcrumbs([
 *   { label: "Ranges", value: "all-ranges" },
 *   { label: "All Ranges", value: "all-ranges" },
 *   { label: "Guadalupe Mountains", current: true }
 * ]);
 */
qx.Class.define("ville.ui.navigation.Breadcrumbs", {
  extend: ville.ui.core.Widget,

  /**
   * @param {Array<Object|string>|null} [items=null] Initial breadcrumb items array.
   * @param {string} [separator=">"] Separator character between breadcrumb items.
   */
  construct(items = null, separator = ">") {
    // @ts-ignore
    super();

    this.__items = [];
    this.setAttribute("aria-label", "Breadcrumb");

    if (separator != null) {
      this.setSeparator(separator);
    }

    this.getContentElement().addListener("click", this._onBreadcrumbClick, this);

    if (Array.isArray(items)) {
      this.setItems(items);
    }
  },

  events: {
    /**
     * Fired when a non-current breadcrumb link is clicked.
     * Event data: `{ index: number, item: Object, value: string, label: string }`.
     */
    itemClick: "qx.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "breadcrumbs"
    },

    /** Separator text or symbol between breadcrumb items (defaults to `">"`). */
    separator: {
      check: "String",
      init: ">",
      apply: "_renderBreadcrumbs"
    }
  },

  members: {
    /** @type {Array<{label: string, value: string|null, href: string|null, current: boolean}>} @private */
    __items: null,

    /**
     * @override
     * @returns {ville.html.Element} Semantic `<nav aria-label="Breadcrumb">` root element.
     * @protected
     */
    _createContentElement() {
      return new ville.html.Element("nav");
    },

    /**
     * Replaces the breadcrumb trail items and re-renders the semantic `<ol><li>` markup.
     *
     * @param {Array<string|{label: string, value?: string, href?: string, current?: boolean}>} items
     * @returns {this}
     */
    setItems(items) {
      const raw = Array.isArray(items) ? items : [];
      this.__items = raw.map((entry, idx) => {
        const isLast = idx === raw.length - 1;
        if (typeof entry === "string") {
          return {
            label: entry,
            value: entry,
            href: null,
            current: isLast
          };
        }
        return {
          label: String(entry.label ?? entry.text ?? ""),
          value: entry.value !== undefined ? String(entry.value) : null,
          href: entry.href ? String(entry.href) : null,
          current: entry.current !== undefined ? Boolean(entry.current) : isLast
        };
      });
      this._renderBreadcrumbs();
      return this;
    },

    /**
     * Returns a shallow copy of the current breadcrumb items.
     *
     * @returns {Array<Object>}
     */
    getItems() {
      return this.__items ? this.__items.slice() : [];
    },

    /**
     * Renders the semantic `<ol><li>` breadcrumb markup.
     *
     * @protected
     */
    _renderBreadcrumbs() {
      const list = this.__items || [];
      const sep = this.getSeparator() || "/";
      const escape = (s) =>
        String(s ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

      if (list.length === 0) {
        this.getContentElement().setAttribute("html", "");
        ville.ui.core.Widget.scheduleFlush();
        return;
      }

      const liParts = [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const isLast = i === list.length - 1;
        const isCurrent = item.current || isLast;

        if (isCurrent) {
          liParts.push(
            `<li class="ville-breadcrumbs-item">` +
              `<span class="ville-breadcrumbs-current" aria-current="page">${escape(item.label)}</span>` +
            `</li>`
          );
        } else {
          liParts.push(
            `<li class="ville-breadcrumbs-item">` +
              `<button type="button" class="ville-breadcrumbs-link" data-bc-index="${i}">${escape(item.label)}</button>` +
              `<span class="ville-breadcrumbs-separator" aria-hidden="true">${escape(sep)}</span>` +
            `</li>`
          );
        }
      }

      this.getContentElement().setAttribute(
        "html",
        `<ol class="ville-breadcrumbs-list">${liParts.join("")}</ol>`
      );
      ville.ui.core.Widget.scheduleFlush();
    },

    /**
     * Delegated click handler for `.ville-breadcrumbs-link` items.
     *
     * @param {Object} e
     * @protected
     */
    _onBreadcrumbClick(e) {
      if (!this.getEnabled()) return;
      const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (nativeEvt ? nativeEvt.target : null);
      if (!target || typeof target.closest !== "function") return;

      const btn = target.closest("[data-bc-index]");
      if (!btn) return;

      const idx = Number(btn.getAttribute("data-bc-index"));
      const item = this.__items && this.__items[idx];
      if (!item) return;

      this.fireDataEvent("itemClick", {
        index: idx,
        item,
        value: item.value,
        label: item.label
      });
    }
  },

  destruct() {
    this.__items = null;
  }
});
