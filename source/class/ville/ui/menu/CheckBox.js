/**
 * Mode 3 / Path B Checkable Menu Item (`ville.ui.menu.CheckBox` — `STRAT-CORE-09`).
 *
 * Extends `ville.ui.menu.Button` (`<button role="menuitemcheckbox">`) with a reactive
 * boolean `value` property, `aria-checked` state, and `<svg><use>` `CHECK` sprite icon
 * when checked—eliminating legacy `qx.ui.menu.AbstractButton` and `ButtonLayout`.
 */
qx.Class.define("ville.ui.menu.CheckBox", {
  extend: ville.ui.menu.Button,
  implement: [ville.ui.form.IBooleanForm],

  /**
   * @param {string|null} [label] Initial menu item label.
   * @param {ville.ui.menu.Menu|null} [menu] Optional submenu popover.
   * @param {boolean} [value=false] Initial checked state.
   */
  construct(label, menu, value = false) {
    // @ts-ignore
    super(label, null, null, menu);

    this.setAriaRole("menuitemcheckbox");
    this.getContentElement().setAttribute("aria-checked", "false");

    this.addListener("execute", this._onExecute, this);

    if (value) {
      this.setValue(true);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "menu-checkbox"
    },

    /** Whether the menu checkbox item is checked. */
    value: {
      check: "Boolean",
      init: false,
      nullable: true,
      apply: "_applyValue",
      event: "changeValue"
    }
  },

  members: {
    /**
     * @lint ignoreReferenceField(_bindableProperties)
     */
    _bindableProperties: ["enabled", "label", "toolTipText", "value", "menu"],

    _applyValue(value) {
      const checked = Boolean(value);
      checked ? this.addState("checked") : this.removeState("checked");
      this.setIcon(checked ? "CHECK" : null);
      this.getContentElement().setAttribute("aria-checked", String(checked));
    },

    _onExecute() {
      this.toggleValue();
    }
  }
});
