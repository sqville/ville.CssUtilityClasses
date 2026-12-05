/**
 * Hero UI `DisclosureGroup` / Accordion Container (`ville.ui.disclosure.Accordion`).
 *
 * Groups multiple {@link ville.ui.disclosure.Disclosure} panels with:
 *  - **Native HTML5 Exclusive Accordion Grouping (`<details name="...">`)**:
 *    When `multiple` is `false` (default), assigns a shared `name` attribute across
 *    child `<details>` elements so the browser's C++ engine automatically closes any
 *    open panel when another panel is opened—with zero JavaScript loop overhead.
 *  - **3 Visual Variants (`"default"`, `"surface"`, `"splitted"`)**:
 *    * `"default"`: Clean divider-separated stack.
 *    * `"surface"`: Unified bordered surface card containing all disclosures.
 *    * `"splitted"`: Individual elevated cards separated by vertical gap (Hero UI `splitted`).
 */
qx.Class.define("ville.ui.disclosure.Accordion", {
  extend: ville.ui.core.Box,

  /**
   * @param {"default"|"surface"|"splitted"} [variant="splitted"] Visual accordion style.
   * @param {boolean} [multiple=false] Whether multiple panels can stay open simultaneously.
   */
  construct(variant = "splitted", multiple = false) {
    super("div");
    this.addClass("ville-accordion");
    this.__groupId = "ville-acc-" + this.toHashCode();
    this.__items = [];

    this.setVariant(variant || "splitted");
    this.setMultiple(Boolean(multiple));
  },

  properties: {
    appearance: {
      refine: true,
      init: "accordion"
    },

    /** Visual variant (`"default"`, `"surface"`, or `"splitted"`). */
    variant: {
      check: ["default", "surface", "splitted"],
      init: "splitted",
      apply: "_applyVariant"
    },

    /**
     * When `false` (default), uses native HTML5 `<details name="...">` exclusive
     * accordion behavior so only one panel is open at a time.
     */
    multiple: {
      check: "Boolean",
      init: false,
      apply: "_applyMultiple"
    }
  },

  members: {
    /** @type {string} @private */
    __groupId: "",

    /** @type {ville.ui.disclosure.Disclosure[]} @private */
    __items: null,

    _applyVariant(value) {
      this.setAttribute("data-variant", value || "splitted");
    },

    _applyMultiple(value) {
      const groupName = value ? null : this.__groupId;
      for (const item of this.__items || []) {
        item.setGroupName(groupName);
      }
    },

    /**
     * Adds a {@link ville.ui.disclosure.Disclosure} item to the Accordion.
     *
     * @override
     * @param {...ville.ui.disclosure.Disclosure} disclosures
     * @returns {this}
     */
    add(...disclosures) {
      const groupName = this.getMultiple() ? null : this.__groupId;
      for (const d of disclosures) {
        if (d) {
          d.setGroupName(groupName);
          this.__items.push(d);
          this._add(d);
        }
      }
      return this;
    },

    /**
     * Adds a {@link ville.ui.disclosure.Disclosure} item to the Accordion.
     *
     * @param {ville.ui.disclosure.Disclosure} disclosure
     * @returns {this}
     */
    addDisclosure(disclosure) {
      return this.add(disclosure);
    },

    /**
     * Convenience factory that creates, adds, and returns a new `Disclosure` panel.
     *
     * @param {string} title
     * @param {string|null} [subtitle=null]
     * @param {boolean} [open=false]
     * @returns {ville.ui.disclosure.Disclosure}
     */
    addSection(title, subtitle = null, open = false) {
      const item = new ville.ui.disclosure.Disclosure(title, subtitle, open);
      this.add(item);
      return item;
    }
  }
});
