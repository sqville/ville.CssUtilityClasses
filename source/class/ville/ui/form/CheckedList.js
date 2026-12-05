/**
 * Mode 3 / Path B Checkable Multi-Select List (`ville.ui.form.CheckedList` — `STRAT-WIDGET-08`, `STRAT-CORE-09`).
 *
 * Replaces Qooxdoo v7.9's `qx.ui.form.CheckedList` (which instantiated a heavyweight
 * child `qx.ui.form.CheckBox` widget per row) with a zero-leak `MDataView` listbox:
 *  - Renders pre-compiled `<template>` rows with a crisp leading checkbox indicator
 *    (`[data-slot="checkbox"]`), `aria-multiselectable="true"`, and `aria-checked="true|false"`.
 *  - Preserves 100% of Qooxdoo's `CheckedList` & `IMultiSelection` developer contract:
 *    `getChecked()`, `setChecked(itemsOrValues)`, `resetChecked()`, `changeChecked`,
 *    `selectAll()`, `addToSelection(item)`, `removeFromSelection(item)`, `getSelection()`,
 *    `setSelection(items)`, `getModelSelection()`, `setModelSelection()`, plus modern
 *    `setItems([...])`, `setModel(new ville.data.Array([...]))`, and `filterText` (`CSS.highlights`).
 */
qx.Class.define("ville.ui.form.CheckedList", {
  extend: ville.ui.list.List,
  implement: [
    ville.ui.core.IMultiSelection,
    ville.ui.form.IModelSelection,
    ville.ui.form.IField,
    ville.ui.form.IForm
  ],

  /**
   * @param {ville.data.Array|Array<Object|string|ville.ui.form.ListItem>|null} [modelOrItems=null] Optional initial observable `ville.data.Array` or items array.
   */
  construct(modelOrItems = null) {
    this._checkedItems = [];
    this._activeRowIndex = -1;
    this._syncingChecked = false;

    // @ts-ignore
    super(null);

    this.addClass("ville-checkedlist");
    this.setSelectionMode("additive");

    const el = this.getContentElement();
    el.setAttributes({
      role: "listbox",
      "aria-multiselectable": "true",
      tabindex: "0"
    });

    if (modelOrItems instanceof ville.data.Array) {
      this.setModel(modelOrItems);
    } else if (Array.isArray(modelOrItems)) {
      this.setItems(modelOrItems);
    }
  },

  events: {
    /** Fired whenever the checked item set changes (`CheckedList` contract). */
    changeChecked: "qx.event.type.Data"
  },

  members: {
    /** @type {ville.ui.form.ListItem[]} @protected */
    _checkedItems: null,

    /** @type {number} @protected */
    _activeRowIndex: -1,

    /** @type {boolean} @protected */
    _syncingChecked: false,

    /**
     * Renders `MDataView` rows and decorates each row with a leading `.ville-checkedlist-box`
     * checkbox indicator and `aria-checked` state.
     *
     * @override
     * @protected
     */
    _syncDataViewDom() {
      const domEl = this._ensureDomElement();
      if (!domEl) return;

      const checkedItems = this.getSelection();
      this._renderDataViewRows(domEl, {
        filterText: this.getFilterText() || "",
        selectedItems: checkedItems,
        activeIndex: this._activeRowIndex,
        showCheckmark: false,
        highlightQuery: this.getHighlightQuery() || this.getFilterText() || null
      });

      // Stamp leading visual checkbox box onto rendered option rows in the active slice
      const rows = domEl.querySelectorAll("[data-ville-index]");
      for (let i = 0; i < rows.length; i++) {
        const rowEl = /** @type {HTMLElement} */ (rows[i]);
        const isChecked = rowEl.getAttribute("data-selected") === "true";
        rowEl.setAttribute("aria-checked", isChecked ? "true" : "false");

        let box = /** @type {HTMLElement|null} */ (
          rowEl.querySelector('[data-slot="checkbox"]')
        );
        if (!box) {
          box = document.createElement("span");
          box.className = "ville-checkedlist-box";
          box.setAttribute("data-slot", "checkbox");
          box.setAttribute("aria-hidden", "true");
          rowEl.insertBefore(box, rowEl.firstChild);
        }
        box.setAttribute("data-checked", isChecked ? "true" : "false");
        box.innerHTML = "";
        if (isChecked) {
          const svg = ville.ui.icon.Default.createDomElement("CHECK", {
            size: 12,
            useSprite: true
          });
          if (svg) {
            box.appendChild(svg);
          }
        }
      }
    },

    /**
     * Toggles the clicked row's checked state on single click (no Ctrl/Cmd required).
     *
     * @override
     * @param {Object} e
     * @protected
     */
    _onListClick(e) {
      if (!this.getEnabled() || this.getSelectionMode() === "none") return;
      const nativeEvt =
        e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      const target = /** @type {HTMLElement|null} */ (
        nativeEvt ? nativeEvt.target : null
      );
      if (!target || typeof target.closest !== "function") return;

      const rowEl = target.closest("[data-ville-index]");
      if (!rowEl) return;

      const idx = Number(rowEl.getAttribute("data-ville-index"));
      const item = this.getItems()[idx];
      if (!item || !item.getEnabled()) return;

      this._activeRowIndex = idx;
      if (this.isSelected(item)) {
        this.removeFromSelection(item);
      } else {
        this.addToSelection(item);
      }

      this.fireDataEvent("itemClick", {
        index: idx,
        item,
        checked: this.isSelected(item),
        value: item.getEffectiveValue()
      });
    },

    /**
     * Keyboard navigation (`ArrowDown`/`ArrowUp` moves focus highlight; `Space`/`Enter` toggles check).
     *
     * @override
     * @param {Object} e
     * @protected
     */
    _onKeyDown(e) {
      if (!this.getEnabled() || this.getSelectionMode() === "none") return;
      const key = typeof e.getKey === "function" ? e.getKey() : e.key;
      const items = this.getItems();
      if (items.length === 0) return;

      if (key === "ArrowDown" || key === "ArrowUp") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const dir = key === "ArrowDown" ? 1 : -1;
        let nextIdx =
          this._activeRowIndex >= 0 ? this._activeRowIndex : dir > 0 ? -1 : items.length;
        for (let step = 0; step < items.length; step++) {
          nextIdx = (nextIdx + dir + items.length) % items.length;
          if (items[nextIdx].getEnabled()) {
            this._activeRowIndex = nextIdx;
            this._syncDataViewDom();
            break;
          }
        }
      } else if (key === " " || key === "Spacebar" || key === "Enter") {
        if (typeof e.preventDefault === "function") e.preventDefault();
        const idx = this._activeRowIndex >= 0 ? this._activeRowIndex : 0;
        const item = items[idx];
        if (item && item.getEnabled()) {
          this._activeRowIndex = idx;
          if (this.isSelected(item)) {
            this.removeFromSelection(item);
          } else {
            this.addToSelection(item);
          }
        }
      }
    },

    /*
    ---------------------------------------------------------------------------
      IMultiSelection & QOOXDOO v7.9 CheckedList CONTRACT
    ---------------------------------------------------------------------------
    */

    /**
     * Returns a shallow copy of currently checked `ListItem` descriptors.
     *
     * @override
     * @returns {ville.ui.form.ListItem[]}
     */
    getSelection() {
      return this._checkedItems ? this._checkedItems.slice() : [];
    },

    /**
     * Updates the checked items, synchronizes `value` as an array of checked effective values,
     * and fires both `changeSelection` and `changeChecked`.
     *
     * @override
     * @param {Array<ville.ui.form.ListItem|string|*>} items
     */
    setSelection(items) {
      const resolved = [];
      if (Array.isArray(items)) {
        for (const candidate of items) {
          const match = this.findItem(candidate);
          if (match && !resolved.includes(match)) {
            resolved.push(match);
          }
        }
      }

      const old = this.getSelection();
      if (qx.lang.Array.equals(old, resolved)) return;

      this._checkedItems = resolved;
      if (!this._syncingChecked) {
        this._syncingChecked = true;
        try {
          this.setValue(resolved.map((it) => it.getEffectiveValue()));
        } finally {
          this._syncingChecked = false;
        }
      }

      this._scheduleDataViewRender();
      this.fireDataEvent("changeSelection", resolved.slice(), old);
      this.fireDataEvent("changeChecked", resolved.slice(), old);
    },

    /**
     * Clears all checked items.
     *
     * @override
     */
    resetSelection() {
      this.setSelection([]);
    },

    /**
     * Returns `true` if `item` is currently checked.
     *
     * @override
     * @param {ville.ui.form.ListItem} item
     * @returns {boolean}
     */
    isSelected(item) {
      return Boolean(this._checkedItems && this._checkedItems.includes(item));
    },

    /**
     * Returns `true` if zero items are checked.
     *
     * @override
     * @returns {boolean}
     */
    isSelectionEmpty() {
      return !this._checkedItems || this._checkedItems.length === 0;
    },

    /**
     * Selects/checks all enabled items (`IMultiSelection` contract).
     */
    selectAll() {
      const enabledItems = this.getSelectables(false);
      this.setSelection(enabledItems);
    },

    /**
     * Adds `item` to the checked selection (`IMultiSelection` contract).
     *
     * @param {ville.ui.form.ListItem|string|*} item
     */
    addToSelection(item) {
      const match = this.findItem(item);
      if (!match || !match.getEnabled()) return;
      const current = this.getSelection();
      if (!current.includes(match)) {
        current.push(match);
        this.setSelection(current);
      }
    },

    /**
     * Removes `item` from the checked selection (`IMultiSelection` contract).
     *
     * @param {ville.ui.form.ListItem|string|*} item
     */
    removeFromSelection(item) {
      const match = this.findItem(item);
      if (!match) return;
      const current = this.getSelection();
      const idx = current.indexOf(match);
      if (idx !== -1) {
        current.splice(idx, 1);
        this.setSelection(current);
      }
    },

    /**
     * Returns all currently checked `ListItem` descriptors (`CheckedList` contract).
     *
     * @returns {ville.ui.form.ListItem[]}
     */
    getChecked() {
      return this.getSelection();
    },

    /**
     * Sets the checked items from an array of `ListItem`s, values, or labels (`CheckedList` contract).
     *
     * @param {Array<ville.ui.form.ListItem|string|*>} checkedItems
     */
    setChecked(checkedItems) {
      this.setSelection(Array.isArray(checkedItems) ? checkedItems : []);
    },

    /**
     * Unchecks all items (`CheckedList` contract).
     */
    resetChecked() {
      this.resetSelection();
    },

    /**
     * Returns the array of checked effective values.
     *
     * @returns {Array<*>}
     */
    getCheckedValues() {
      return this.getSelection().map((it) => it.getEffectiveValue());
    },

    /**
     * Synchronizes `value` (`Array` of values or single value) to checked items.
     *
     * @override
     * @param {*} value
     * @protected
     */
    _applyValue(value) {
      if (this._syncingChecked) return;
      this._syncingChecked = true;
      try {
        if (value === null || value === undefined) {
          this.setSelection([]);
        } else if (Array.isArray(value)) {
          this.setSelection(value);
        } else {
          this.setSelection([value]);
        }
      } finally {
        this._syncingChecked = false;
      }
    }
  },

  destruct() {
    this._checkedItems = null;
  }
});
