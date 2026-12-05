/**
 * Mode 3 / Path B Radio Menu Item (`ville.ui.menu.RadioButton` — `STRAT-CORE-09`).
 *
 * Extends `ville.ui.menu.Button` (`<button role="menuitemradio">`) managed by
 * `ville.ui.form.RadioGroup`, syncing `aria-checked` and `CHECK` sprite indicator
 * with zero legacy `qx.ui.menu.AbstractButton` overhead.
 */
qx.Class.define("ville.ui.menu.RadioButton", {
  extend: ville.ui.menu.Button,
  include: [ville.ui.form.MModelProperty],
  implement: [
    ville.ui.form.IRadioItem,
    ville.ui.form.IBooleanForm,
    ville.ui.form.IModel
  ],

  /**
   * @param {string|null} [label] Initial menu item label.
   * @param {ville.ui.menu.Menu|null} [menu] Optional submenu popover.
   * @param {boolean} [value=false] Initial checked state.
   */
  construct(label, menu, value = false) {
    // @ts-ignore
    super(label, null, null, menu);

    this.setAriaRole("menuitemradio");
    this.getContentElement().setAttribute("aria-checked", "false");

    this.addListener("execute", this._onExecute, this);

    if (value) {
      this.setValue(true);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "menu-radiobutton"
    },

    /** Whether this radio menu item is checked. */
    value: {
      check: "Boolean",
      nullable: true,
      init: false,
      apply: "_applyValue",
      event: "changeValue"
    },

    /** Assigned `ville.ui.form.RadioGroup` managing mutual exclusion. */
    group: {
      check: "ville.ui.form.RadioGroup",
      nullable: true,
      init: null,
      apply: "_applyGroup"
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

    _applyGroup(value, old) {
      if (old) {
        old.remove(this);
      }
      if (value) {
        value.add(this);
      }
    },

    _onExecute() {
      const grp = this.getGroup();
      if (grp && grp.getAllowEmptySelection()) {
        this.toggleValue();
      } else {
        this.setValue(true);
      }
    }
  }
});
