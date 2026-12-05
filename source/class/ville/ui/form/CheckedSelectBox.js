/**
 * Mode 3 / Path B Multi-Select CheckedSelectBox (`ville.ui.form.CheckedSelectBox` — `STRAT-WIDGET-08`, `STRAT-CORE-09`).
 *
 * Replaces Qooxdoo v7.9's `qx.ui.form.CheckedSelectBox` (which depended on legacy
 * `AbstractSelectBox`, `qx.ui.popup.Popup`, `qx.ui.basic.Atom`, and per-row `CheckBox` widgets)
 * with a zero-leak Path B multi-select dropdown:
 *  - **Trigger Tag Bar**: Displays removable `ville.ui.form.Tag` chips for checked options
 *    (emitting Qooxdoo's `attachResultsTag` and `detachResultsTag` events so applications can
 *    customize chip appearance or models) or a placeholder caption when empty, plus a hidden
 *    `<input type="hidden">` for native `<form>` `FormData` submission.
 *  - **Top-Layer Popover (`ville.ui.overlay.Popup`, `popover="auto"`)**: Hosts an optional
 *    `"All / None"` header bar (`showAllNone: true`) with live `"X of Y checked"` counter and
 *    an embedded `ville.ui.form.CheckedList` (`MDataView`) that stays open while checking
 *    multiple options and dismisses automatically on outside click or `Escape`.
 *  - **100% Qooxdoo v7.9 Contract**: Implements `IMultiSelection`, `IModelSelection`, `IField`,
 *    and `IForm` (`getChecked`, `setChecked`, `resetChecked`, `selectAll`, `addToSelection`,
 *    `removeFromSelection`, `getSelection`, `setSelection`, `getModelSelection`, `changeChecked`,
 *    `changeSelection`, `changeValue`).
 *
 * @childControl tag-container {ville.ui.core.Box} Interactive combobox trigger hosting removable Tag chips
 * @childControl popup {ville.ui.overlay.Popup} Top-layer `#top-layer` popover hosting the All/None bar & CheckedList
 * @childControl all-none {ville.ui.core.Box} Header utility bar inside popup with Select All / Clear buttons
 * @childControl list {ville.ui.form.CheckedList} Embedded Path B checkable list inside popup
 */
qx.Class.define("ville.ui.form.CheckedSelectBox", {
  extend: ville.ui.core.Widget,
  include: [ville.ui.form.MForm, ville.ui.form.MModelSelection],
  implement: [
    ville.ui.core.IMultiSelection,
    ville.ui.form.IModelSelection,
    ville.ui.form.IField,
    ville.ui.form.IForm
  ],

  /**
   * @param {Array<string|Object|ville.ui.form.ListItem>} [items] Optional initial options array.
   * @param {Array<string|*>} [checkedValues] Optional initial checked values array.
   */
  construct(items, checkedValues) {
    // @ts-ignore
    super();

    this.addClass("ville-checked-selectbox");
    this.__activeTags = [];

    this.initVariant();
    this.initSize();
    this.initRadius();

    this._createChildControl("tag-container");
    this._createChildControl("popup");

    this.getContentElement().addListener("keydown", this._onKeyDown, this);

    if (Array.isArray(items) || items instanceof ville.data.Array) {
      this.setItems(items);
    }

    if (Array.isArray(checkedValues) && checkedValues.length > 0) {
      this.setChecked(checkedValues);
    } else {
      this._syncTagChips();
    }
  },

  events: {
    /** Fired when the selection changes (`IMultiSelection` contract). */
    changeSelection: "qx.event.type.Data",

    /** Fired when the checked items change (`CheckedSelectBox` contract). */
    changeChecked: "qx.event.type.Data",

    /**
     * Fired when a `ville.ui.form.Tag` chip is created and attached to the trigger bar.
     * Data: `{ tagWidget, item, itemModel }` (Qooxdoo v7.9 `CheckedSelectBox` parity).
     */
    attachResultsTag: "qx.event.type.Data",

    /**
     * Fired when a `ville.ui.form.Tag` chip is detached from the trigger bar.
     * Data: `{ tagWidget, item, itemModel }` (Qooxdoo v7.9 `CheckedSelectBox` parity).
     */
    detachResultsTag: "qx.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "selectbox"
    },

    /** Visual variant (`"default"`, `"filled"`, `"unstyled"`). */
    variant: {
      init: "default",
      check: ["default", "filled", "unstyled"],
      nullable: true,
      themeable: true,
      apply: "_applyVariant",
      event: "changeVariant"
    },

    /** Size scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`). */
    size: {
      init: "sm",
      check: ["xs", "sm", "md", "lg", "xl"],
      nullable: true,
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    },

    /** Border radius scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`). */
    radius: {
      init: "md",
      check: ["xs", "sm", "md", "lg", "xl"],
      nullable: true,
      themeable: true,
      apply: "_applyRadius",
      event: "changeRadius"
    },

    /** Array of currently checked effective values (`IField` contract). */
    value: {
      nullable: true,
      init: null,
      apply: "_applyValue",
      event: "changeValue"
    },

    /** Native form field `name` synced to an internal `<input type="hidden">`. */
    name: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyName"
    },

    /** Placeholder displayed in the trigger when zero items are checked. */
    placeholder: {
      check: "String",
      nullable: true,
      init: "Select options...",
      apply: "_applyPlaceholder"
    },

    /** Whether the top-layer dropdown popover is open. */
    opened: {
      check: "Boolean",
      init: false,
      apply: "_applyOpened",
      event: "changeOpened"
    },

    /** Whether the `"Select All / Clear"` bar is displayed at the top of the popover. */
    showAllNone: {
      check: "Boolean",
      init: true,
      apply: "_applyShowAllNone"
    },

    /**
     * Optional cap on individual `Tag` pills rendered in the trigger before collapsing
     * excess selections into a `"+N more"` summary badge (`null` renders all tags).
     */
    maxVisibleTags: {
      check: "Integer",
      nullable: true,
      init: null,
      apply: "_syncTagChips"
    },

    /** Maximum height of the scrollable `CheckedList` inside the popover (in pixels). */
    maxListHeight: {
      check: "Number",
      init: 240,
      themeable: true,
      apply: "_applyMaxListHeight"
    }
  },

  members: {
    /** @type {Array<{ tag: ville.ui.form.Tag, item: ville.ui.form.ListItem }>} @private */
    __activeTags: null,

    /** @type {ville.ui.core.Box|null} @private */
    __tagsFlowBox: null,

    /** @type {ville.ui.basic.Label|null} @private */
    __placeholderLabel: null,

    /** @type {ville.ui.basic.Label|null} @private */
    __countSummaryLabel: null,

    /** @type {ville.html.Element|null} @private */
    __hiddenInputEl: null,

    /** @type {boolean} @private */
    __syncingValue: false,

    /*
    ---------------------------------------------------------------------------
      CHILD CONTROLS
    ---------------------------------------------------------------------------
    */

    /**
     * @override
     * @param {string} id
     * @param {*} [hash]
     * @returns {ville.ui.core.Widget|null}
     * @protected
     */
    _createChildControlImpl(id, hash) {
      let control = null;

      switch (id) {
        case "tag-container":
        case "button": {
          control = new ville.ui.core.Box("div");
          control.setAppearance("selectbox/button");
          control.addClass("ville-checked-selectbox-trigger");

          const trigEl = control.getContentElement();
          const listId = `ville-checked-selectbox-list-${this.toHashCode()}`;
          trigEl.setAttributes({
            role: "combobox",
            tabindex: "0",
            "aria-haspopup": "listbox",
            "aria-expanded": "false",
            "aria-controls": listId
          });

          const tagsFlow = new ville.ui.core.Box("div");
          tagsFlow.addClass("ville-checked-selectbox-tags");
          this.__tagsFlowBox = tagsFlow;

          const placeholder = new ville.ui.basic.Label(
            this.getPlaceholder() || "Select options..."
          );
          placeholder.addClass("ville-checked-selectbox-placeholder");
          this.__placeholderLabel = placeholder;
          tagsFlow.add(placeholder);

          const chevronBox = new ville.ui.core.Box("span");
          chevronBox.addClass("ville-selectbox-chevron");
          chevronBox.setAttribute("aria-hidden", "true");
          const chevVdom = ville.ui.icon.Default.createElement(
            "CHEVRON_UP_DOWN",
            { size: 15, useSprite: true }
          );
          if (chevVdom) {
            chevronBox.getContentElement().add(chevVdom);
          }

          control.add(tagsFlow, chevronBox);

          const hiddenInput = new ville.html.Element("input", null, {
            type: "hidden",
            name: this.getName() || null,
            value: ""
          });
          this.__hiddenInputEl = hiddenInput;
          this.getContentElement().add(hiddenInput);

          control.addListener("click", (e) => {
            const nativeEvt =
              e && typeof e.getNativeEvent === "function"
                ? e.getNativeEvent()
                : e;
            const target = /** @type {HTMLElement|null} */ (nativeEvt?.target);
            if (target && typeof target.closest === "function" && target.closest(".ville-tag-remove")) {
              return;
            }
            if (this.isEnabled()) {
              this.toggle();
            }
          });

          this._add(control);
          break;
        }

        case "all-none": {
          control = new ville.ui.core.Box("div");
          control.addClass("ville-checked-selectbox-header");

          const actionGroup = new ville.ui.layout.HGroup();
          actionGroup.setGap("xs");

          const btnAll = new ville.ui.form.Button("Select All");
          btnAll.setSize("xs");
          btnAll.setVariant("default");
          btnAll.addListener("execute", () => {
            if (this.isEnabled()) {
              this.selectAll();
            }
          });

          const btnNone = new ville.ui.form.Button("Clear");
          btnNone.setSize("xs");
          btnNone.setVariant("default");
          btnNone.addListener("execute", () => {
            if (this.isEnabled()) {
              this.resetChecked();
            }
          });

          actionGroup.add(btnAll, btnNone);

          const countLbl = new ville.ui.basic.Label("0 checked");
          countLbl.addClass("ville-checked-selectbox-count");
          this.__countSummaryLabel = countLbl;

          control.add(actionGroup, countLbl);
          if (!this.getShowAllNone()) {
            control.exclude();
          }
          break;
        }

        case "list": {
          control = new ville.ui.form.CheckedList();
          control.setStyles({
            maxHeight: `${this.getMaxListHeight()}px`,
            overflowY: "auto",
            border: "0"
          });
          control
            .getContentElement()
            .setAttribute(
              "id",
              `ville-checked-selectbox-list-${this.toHashCode()}`
            );

          control.addListener("changeChecked", (e) => {
            const checked = e.getData() || [];
            const old = e.getOldData() || [];
            if (!this.__syncingValue) {
              this.__syncingValue = true;
              try {
                this.setValue(checked.map((it) => it.getEffectiveValue()));
              } finally {
                this.__syncingValue = false;
              }
            }
            this._syncTagChips();
            this._syncHeaderCount();
            this.fireDataEvent("changeSelection", checked, old);
            this.fireDataEvent("changeChecked", checked, old);
            this._dispatchNativeEvent("ville:change", {
              values: checked.map((it) => it.getEffectiveValue()),
              items: checked
            });
          });
          break;
        }

        case "popup": {
          control = new ville.ui.overlay.Popup();
          control.setPosition("bottom-left");
          control.placeToWidget(this);
          control.addClass("ville-checked-selectbox-popup");
          control.getContentElement().setStyles({
            minWidth: "anchor-size(width, 220px)",
            padding: "0.35rem"
          });

          const header = this.getChildControl("all-none");
          const list = this.getChildControl("list");
          control.add(header, list);

          control.addListener("changeOpened", (e) => {
            const isOpen = Boolean(e.getData());
            if (this.getOpened() !== isOpen) {
              this.setOpened(isOpen);
            }
          });
          break;
        }
      }

      return control || super._createChildControlImpl(id, hash);
    },

    /*
    ---------------------------------------------------------------------------
      ITEM MANAGEMENT DELEGATION (MDataView & Classic Qooxdoo `add`/`remove`)
    ---------------------------------------------------------------------------
    */

    /**
     * Replaces all options in the embedded `CheckedList`.
     *
     * @param {Array<string|Object|ville.ui.form.ListItem>|ville.data.Array} items
     * @returns {this}
     */
    setItems(items) {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      list.setItems(items);
      this._syncTagChips();
      this._syncHeaderCount();
      return this;
    },

    /**
     * Returns all option `ListItem`s.
     *
     * @returns {ville.ui.form.ListItem[]}
     */
    getItems() {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      return list.getItems();
    },

    /**
     * Qooxdoo compatibility alias for `getItems()`.
     *
     * @returns {ville.ui.form.ListItem[]}
     */
    getChildrenContainer() {
      return /** @type {any} */ (this.getChildControl("list"));
    },

    /**
     * Appends one or more options (`ListItem`, `{ label, value, icon }`, or string).
     *
     * @param {...(ville.ui.form.ListItem|Object|string)} items
     * @returns {this}
     */
    add(...items) {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      list.add(...items);
      this._syncHeaderCount();
      return this;
    },

    /**
     * Removes an option item from the dropdown list.
     *
     * @param {ville.ui.form.ListItem} item
     * @returns {ville.ui.form.ListItem|null}
     */
    remove(item) {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      const res = list.remove(item);
      this._syncTagChips();
      this._syncHeaderCount();
      return res;
    },

    /**
     * Removes all options from the dropdown list.
     *
     * @returns {ville.ui.form.ListItem[]}
     */
    removeAll() {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      const removed = list.removeAll();
      this.resetChecked();
      this._syncTagChips();
      this._syncHeaderCount();
      return removed;
    },

    /**
     * Finds the first `ListItem` matching `valueOrLabel`.
     *
     * @param {*} valueOrLabel
     * @returns {ville.ui.form.ListItem|null}
     */
    findItem(valueOrLabel) {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      return list.findItem(valueOrLabel);
    },

    /*
    ---------------------------------------------------------------------------
      IMultiSelection & CheckedSelectBox SELECTION API
    ---------------------------------------------------------------------------
    */

    getSelection() {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      return list.getSelection();
    },

    setSelection(items) {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      list.setSelection(items);
    },

    resetSelection() {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      list.resetSelection();
    },

    selectAll() {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      list.selectAll();
    },

    addToSelection(item) {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      list.addToSelection(item);
    },

    removeFromSelection(item) {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      list.removeFromSelection(item);
    },

    isSelected(item) {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      return list.isSelected(item);
    },

    isSelectionEmpty() {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      return list.isSelectionEmpty();
    },

    getSelectables(all = true) {
      const list = /** @type {ville.ui.form.CheckedList} */ (
        this.getChildControl("list")
      );
      return list.getSelectables(all);
    },

    /**
     * Returns all currently checked `ListItem` descriptors (`CheckedSelectBox` contract).
     *
     * @returns {ville.ui.form.ListItem[]}
     */
    getChecked() {
      return this.getSelection();
    },

    /**
     * Checks the specified items or values (`CheckedSelectBox` contract).
     *
     * @param {Array<ville.ui.form.ListItem|string|*>} itemsOrValues
     */
    setChecked(itemsOrValues) {
      this.setSelection(Array.isArray(itemsOrValues) ? itemsOrValues : []);
    },

    /**
     * Unchecks all options (`CheckedSelectBox` contract).
     */
    resetChecked() {
      this.resetSelection();
    },

    open() {
      if (this.isEnabled()) {
        this.setOpened(true);
      }
    },

    close() {
      this.setOpened(false);
    },

    toggle() {
      if (this.isEnabled()) {
        this.setOpened(!this.getOpened());
      }
    },

    /*
    ---------------------------------------------------------------------------
      TAG CHIP RENDERING (`attachResultsTag` / `detachResultsTag`) & APPLIERS
    ---------------------------------------------------------------------------
    */

    /**
     * Reconciles the removable `ville.ui.form.Tag` chips inside the trigger button,
     * firing `detachResultsTag` for removed tags and `attachResultsTag` for newly created tags.
     *
     * @protected
     */
    _syncTagChips() {
      const flow = this.__tagsFlowBox;
      if (!flow) return;

      // Detach & dispose previous tags cleanly
      if (this.__activeTags && this.__activeTags.length > 0) {
        for (const entry of this.__activeTags) {
          this.fireDataEvent("detachResultsTag", {
            tagWidget: entry.tag,
            item: entry.item,
            itemModel: entry.item ? entry.item.getModel() : null
          });
          flow.remove(entry.tag);
          entry.tag.dispose();
        }
        this.__activeTags = [];
      }

      // Clear any overflow badge
      if (this.__overflowBadge) {
        flow.remove(this.__overflowBadge);
        this.__overflowBadge.dispose();
        this.__overflowBadge = null;
      }

      const checked = this.getSelection();
      if (this.__hiddenInputEl) {
        const csv = checked.map((it) => it.getEffectiveValue()).join(",");
        this.__hiddenInputEl.setAttribute("value", csv);
      }

      if (checked.length === 0) {
        this.addState("placeholder");
        if (this.__placeholderLabel) {
          this.__placeholderLabel.setValue(
            this.getPlaceholder() || "Select options..."
          );
          this.__placeholderLabel.show();
        }
        return;
      }

      this.removeState("placeholder");
      if (this.__placeholderLabel) {
        this.__placeholderLabel.exclude();
      }

      const maxCap = this.getMaxVisibleTags();
      const visibleSlice =
        typeof maxCap === "number" && maxCap > 0
          ? checked.slice(0, maxCap)
          : checked;

      for (const item of visibleSlice) {
        const itemModel =
          item.getModel() !== null ? item.getModel() : item.getEffectiveValue();
        const tag = new ville.ui.form.Tag(
          item.getLabel(),
          item.getIcon(),
          itemModel
        );
        tag.setRemovable(true);
        tag.addListener("remove", () => {
          this.removeFromSelection(item);
        });

        this.__activeTags.push({ tag, item });
        flow.add(tag);

        this.fireDataEvent("attachResultsTag", {
          tagWidget: tag,
          item,
          itemModel
        });
      }

      const remaining = checked.length - visibleSlice.length;
      if (remaining > 0) {
        const moreBadge = new ville.ui.form.Tag(`+${remaining} more`);
        this.__overflowBadge = moreBadge;
        flow.add(moreBadge);
      }
    },

    _syncHeaderCount() {
      if (!this.__countSummaryLabel) return;
      const total = this.getItems().length;
      const checkedCount = this.getSelection().length;
      this.__countSummaryLabel.setValue(`${checkedCount} of ${total} checked`);
    },

    _onKeyDown(e) {
      if (!this.isEnabled()) return;
      const key = typeof e.getKey === "function" ? e.getKey() : e.key;
      if ((key === "ArrowDown" || key === "Enter" || key === " ") && !this.getOpened()) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        this.open();
      } else if (key === "Escape" && this.getOpened()) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        this.close();
      }
    },

    _applyVariant(value, old) {
      this._syncModifierState("variant", value, old);
    },

    _applySize(value, old) {
      this._syncModifierState("size", value, old);
    },

    _applyRadius(value, old) {
      this._syncModifierState("radius", value, old);
    },

    _applyValue(value) {
      if (this.__syncingValue) return;
      this.__syncingValue = true;
      try {
        if (value === null || value === undefined) {
          this.resetSelection();
        } else if (Array.isArray(value)) {
          this.setSelection(value);
        } else {
          this.setSelection([value]);
        }
      } finally {
        this.__syncingValue = false;
      }
    },

    _applyName(value) {
      if (this.__hiddenInputEl) {
        this.__hiddenInputEl.setAttribute("name", value || null);
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    _applyPlaceholder() {
      this._syncTagChips();
    },

    _applyShowAllNone(value) {
      const hdr = this.getChildControl("all-none", true);
      if (hdr) {
        value ? hdr.show() : hdr.exclude();
      }
    },

    _applyOpened(value) {
      value ? this.addState("opened") : this.removeState("opened");
      const trig = this.getChildControl("tag-container", true);
      if (trig) {
        trig
          .getContentElement()
          .setAttribute("aria-expanded", value ? "true" : "false");
      }
      const popup = this.getChildControl("popup", true);
      if (popup) {
        if (value) {
          this._syncHeaderCount();
          const list = /** @type {ville.ui.form.CheckedList|null} */ (
            this.getChildControl("list", true)
          );
          if (list) {
            list.refresh();
          }
        }
        popup.setOpened(value);
      }
    },

    _applyMaxListHeight(value) {
      const list = this.getChildControl("list", true);
      if (list) {
        list.setStyle("maxHeight", `${value}px`);
      }
    }
  },

  destruct() {
    if (this.__activeTags) {
      for (const entry of this.__activeTags) {
        if (entry.tag && !entry.tag.isDisposed()) {
          entry.tag.dispose();
        }
      }
      this.__activeTags = null;
    }
    this._disposeObjects("__overflowBadge");
    this.__tagsFlowBox = null;
    this.__placeholderLabel = null;
    this.__countSummaryLabel = null;
    this.__hiddenInputEl = null;
  }
});
