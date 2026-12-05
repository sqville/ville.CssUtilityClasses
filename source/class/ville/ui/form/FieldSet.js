/**
 * Mode 3 / Path B Semantic `<fieldset>` Container Widget (`ville.ui.form.FieldSet` — `STRAT-CORE-09`).
 *
 * Replaces `qx.ui.groupbox.GroupBox`, `qx.ui.groupbox.CheckGroupBox`, and
 * `qx.ui.groupbox.RadioGroupBox` with a single standards-first `<fieldset>` + `<legend>`
 * container:
 *  - Routes `variant` (`"default"`, `"filled"`, `"unstyled"`) and `radius` (`"xs"`–`"xl"`)
 *    through provider-independent widget states (`variant-*`, `radius-*`).
 *  - **Native HTML5 Checkable / Radio Legend (`legendMode: "text" | "checkbox" | "radio"`)**:
 *    Per the WHATWG HTML5 `<fieldset disabled>` specification, setting `disabled` on `<fieldset>`
 *    natively disables all descendant form controls in C++ **while keeping controls inside the
 *    first `<legend>` child interactive**. Setting `legendMode` to `"checkbox"` or `"radio"`
 *    renders a semantic `<label><input type="checkbox|radio"><span>...</span></label>` inside
 *    `<legend>` and automatically toggles `<fieldset disabled>` when `checked` changes, providing
 *    100% `CheckGroupBox` and `RadioGroupBox` parity (`checked`, `value`, `changeChecked`,
 *    `changeValue`) with zero recursive child-widget traversal.
 *
 * @childControl legend {ville.ui.typography.Text} Semantic `<legend>` element at index `0`.
 */
qx.Class.define("ville.ui.form.FieldSet", {
  extend: ville.ui.core.Box,
  implement: [ville.ui.form.IField, ville.ui.form.IBooleanForm],

  statics: {
    /**
     * Registry of radio-mode `FieldSet` instances grouped by `legendName`
     * so checking one `RadioGroupBox`-style `FieldSet` unchecks siblings in the group.
     *
     * @type {Map<string, Set<ville.ui.form.FieldSet>>}
     */
    __radioGroups: new Map(),

    /**
     * Registers a radio-mode `FieldSet` under `groupName`.
     *
     * @param {string|null} groupName
     * @param {ville.ui.form.FieldSet} instance
     */
    _registerRadio(groupName, instance) {
      if (!groupName) return;
      let set = this.__radioGroups.get(groupName);
      if (!set) {
        set = new Set();
        this.__radioGroups.set(groupName, set);
      }
      set.add(instance);
    },

    /**
     * Unregisters a radio-mode `FieldSet` from `groupName`.
     *
     * @param {string|null} groupName
     * @param {ville.ui.form.FieldSet} instance
     */
    _unregisterRadio(groupName, instance) {
      if (!groupName) return;
      const set = this.__radioGroups.get(groupName);
      if (set) {
        set.delete(instance);
        if (set.size === 0) {
          this.__radioGroups.delete(groupName);
        }
      }
    },

    /**
     * Unchecks sibling radio `FieldSet`s sharing `groupName` when `activeInstance` is checked.
     *
     * @param {string|null} groupName
     * @param {ville.ui.form.FieldSet} activeInstance
     */
    _notifyRadioChecked(groupName, activeInstance) {
      if (!groupName) return;
      const set = this.__radioGroups.get(groupName);
      if (!set) return;
      for (const peer of set) {
        if (peer !== activeInstance && !peer.isDisposed() && peer.getChecked()) {
          peer.setChecked(false);
        }
      }
    }
  },

  /**
   * Creates a new FieldSet container.
   *
   * @param {string|null} [legend] Optional legend caption text.
   * @param {"text"|"checkbox"|"radio"} [legendMode="text"] Optional legend control mode.
   */
  construct(legend, legendMode) {
    // @ts-ignore - @qooxdoo/compiler transforms super() inside qx.Class.define
    super("fieldset");

    this.initVariant();

    if (legendMode) {
      this.setLegendMode(legendMode);
    }

    if (legend != null) {
      this.setLegend(legend);
    }

    this._syncFieldSetDisabledState();
  },

  events: {
    /** Fired when `checked` / `value` changes (`IBooleanForm` & `CheckGroupBox` contract). */
    changeValue: "qx.event.type.Data"
  },

  properties: {
    /**
     * Appearance selector ID resolved against the active theme (defaults to `"fieldset"`).
     */
    appearance: {
      refine: true,
      init: "fieldset"
    },

    /**
     * Visual fieldset variant (`"default"`, `"filled"`, or `"unstyled"`).
     */
    variant: {
      init: "default",
      check: ["default", "filled", "unstyled"],
      apply: "_applyVariant",
      themeable: true,
      event: "changeVariant"
    },

    /**
     * Optional `<legend>` caption text displayed at the top of the fieldset.
     */
    legend: {
      check: "String",
      apply: "_applyLegend",
      nullable: true,
      themeable: true,
      event: "changeLegend"
    },

    /**
     * Interactive `<legend>` control mode (`"text"` default, `"checkbox"` for `CheckGroupBox`
     * parity, or `"radio"` for `RadioGroupBox` parity).
     */
    legendMode: {
      init: "text",
      check: ["text", "checkbox", "radio"],
      apply: "_applyLegendMode",
      event: "changeLegendMode"
    },

    /**
     * Whether the `<legend>` checkbox/radio is checked (`true` by default).
     * When `legendMode` is `"checkbox"` or `"radio"` and `checked` is `false`,
     * the `<fieldset>` sets native `disabled` so all body form controls are disabled
     * while the `<legend>` toggle itself stays interactive.
     */
    checked: {
      init: true,
      check: "Boolean",
      apply: "_applyChecked",
      event: "changeChecked"
    },

    /**
     * Optional radio group `name` shared across sibling `FieldSet` instances when
     * `legendMode === "radio"`.
     */
    legendName: {
      init: null,
      check: "String",
      nullable: true,
      apply: "_applyLegendName",
      event: "changeLegendName"
    },

    /**
     * Border radius scale (`"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`).
     */
    radius: {
      check: ["xs", "sm", "md", "lg", "xl"],
      nullable: true,
      themeable: true,
      apply: "_applyRadius",
      event: "changeRadius"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __legendInputEl: null,

    /** @type {ville.html.Element|null} @private */
    __legendLabelSpanEl: null,

    /**
     * States automatically forwarded from the fieldset to its `"legend"` child control
     * so `"fieldset/legend"` can adapt when `variant === "unstyled"` or `disabled`.
     *
     * @type {Record<string, boolean>}
     * @protected
     * @lint ignoreReferenceField(_forwardStates)
     */
    _forwardStates: {
      disabled: true,
      "variant-unstyled": true
    },

    /*
    ---------------------------------------------------------------------------
      IBooleanForm / CheckGroupBox / RadioGroupBox VALUE CONTRACT
    ---------------------------------------------------------------------------
    */

    /**
     * Sets the checked state of the fieldset legend (`IBooleanForm` contract).
     *
     * @param {boolean|null} value
     * @returns {boolean}
     */
    setValue(value) {
      const boolVal = Boolean(value);
      this.setChecked(boolVal);
      return boolVal;
    },

    /**
     * Returns the current checked boolean state (`IBooleanForm` contract).
     *
     * @returns {boolean}
     */
    getValue() {
      return this.getChecked();
    },

    /**
     * Resets the checked state back to its initial default (`true`).
     */
    resetValue() {
      this.resetChecked();
    },

    /*
    ---------------------------------------------------------------------------
      NATIVE HTML5 <fieldset disabled> & <legend> SYNCHRONIZATION
    ---------------------------------------------------------------------------
    */

    /**
     * Synchronizes native `<fieldset disabled>` and `data-unchecked` attributes.
     * Per HTML5 spec, `<fieldset disabled>` disables all descendant form controls
     * except controls inside the first `<legend>` child!
     *
     * @protected
     */
    _syncFieldSetDisabledState() {
      const widgetEnabled = this.getEnabled();
      const mode = this.getLegendMode();
      const isToggleMode = mode === "checkbox" || mode === "radio";
      const isChecked = this.getChecked();

      const disableBody = !widgetEnabled || (isToggleMode && !isChecked);
      this._setAttribute("disabled", disableBody ? "disabled" : null);
      this._setAttribute(
        "data-unchecked",
        isToggleMode && !isChecked ? "true" : null
      );
      this._setAttribute("data-legend-mode", mode);

      if (this.__legendInputEl) {
        this.__legendInputEl.setAttribute(
          "disabled",
          widgetEnabled ? null : "disabled"
        );
        this.__legendInputEl.setAttribute("checked", isChecked ? "checked" : null);
        const domInput = /** @type {HTMLInputElement|null} */ (
          this.__legendInputEl.getDomElement()
        );
        if (domInput) {
          domInput.disabled = !widgetEnabled;
          domInput.checked = isChecked;
        }
      }
    },

    /**
     * Rebuilds or updates the `<legend>` child control contents for `"text"`,
     * `"checkbox"`, or `"radio"` mode.
     *
     * @protected
     */
    _syncLegendContent() {
      const caption = this.getLegend();
      const mode = this.getLegendMode();
      const isToggleMode = mode === "checkbox" || mode === "radio";

      if ((caption == null || caption === "") && !isToggleMode) {
        const existing = /** @type {ville.ui.typography.Text|null} */ (
          this.getChildControl("legend", true)
        );
        if (existing) {
          existing.setText("");
          existing.setVisibility("excluded");
        }
        return;
      }

      const legend = /** @type {ville.ui.typography.Text} */ (
        this.getChildControl("legend")
      );
      legend.setVisibility("visible");
      const legendEl = legend.getContentElement();

      if (!isToggleMode) {
        if (this.__legendInputEl) {
          legendEl.removeAll();
          this.__legendInputEl = null;
          this.__legendLabelTextNode = null;
        }
        legend.setText(caption || "");
        return;
      }

      // Clear plain text node if switching from "text" -> "checkbox"|"radio"
      legend.setText("");

      const inputType = mode === "radio" ? "radio" : "checkbox";
      const groupName =
        mode === "radio"
          ? this.getLegendName() || `ville-fieldset-radio-${this.toHashCode()}`
          : null;

      if (!this.__legendInputEl) {
        legendEl.removeAll();

        const labelWrap = new ville.html.Element("label", null, {
          class: "ville-fieldset-legend-toggle"
        });

        const inputEl = new ville.html.Element("input", null, {
          type: inputType,
          class: "ville-fieldset-legend-input",
          name: groupName,
          checked: this.getChecked() ? "checked" : null,
          disabled: this.getEnabled() ? null : "disabled"
        });

        inputEl.addListener("change", (e) => {
          const nativeEvt = e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
          const target = /** @type {HTMLInputElement|null} */ (
            nativeEvt?.target || inputEl.getDomElement()
          );
          if (target) {
            this.setChecked(Boolean(target.checked));
          }
        });

        const textSpan = new ville.html.Element("span", null, {
          class: "ville-fieldset-legend-text"
        });
        const textNode = new ville.html.Text(caption || "");
        textSpan.add(textNode);

        labelWrap.add(inputEl);
        labelWrap.add(textSpan);
        legendEl.add(labelWrap);

        this.__legendInputEl = inputEl;
        this.__legendLabelTextNode = textNode;
      } else {
        this.__legendInputEl.setAttributes({
          type: inputType,
          name: groupName,
          checked: this.getChecked() ? "checked" : null,
          disabled: this.getEnabled() ? null : "disabled"
        });
        if (this.__legendLabelTextNode) {
          this.__legendLabelTextNode.setText(caption || "");
        }
      }

      ville.ui.core.Widget.scheduleFlush();
    },

    /**
     * Reflects `enabled` onto `<fieldset disabled>` while respecting `legendMode` & `checked`.
     *
     * @override
     * @param {boolean} value Whether the fieldset is enabled.
     * @protected
     */
    _applyEnabled(value) {
      super._applyEnabled(value);
      this._syncFieldSetDisabledState();
    },

    /**
     * Property apply handler for `variant`.
     *
     * @param {"default"|"filled"|"unstyled"|null} value New variant.
     * @param {"default"|"filled"|"unstyled"|null} old Previous variant.
     * @protected
     */
    _applyVariant(value, old) {
      this._syncModifierState("variant", value, old);
    },

    /**
     * Property apply handler for `radius`.
     *
     * @param {"xs"|"sm"|"md"|"lg"|"xl"|null} value New radius token.
     * @param {"xs"|"sm"|"md"|"lg"|"xl"|null} old Previous radius token.
     * @protected
     */
    _applyRadius(value, old) {
      this._syncModifierState("radius", value, old);
    },

    /**
     * Property apply handler for `legend`.
     *
     * @protected
     */
    _applyLegend() {
      this._syncLegendContent();
    },

    /**
     * Property apply handler for `legendMode`.
     *
     * @param {"text"|"checkbox"|"radio"} value
     * @param {"text"|"checkbox"|"radio"} old
     * @protected
     */
    _applyLegendMode(value, old) {
      if (old === "radio" && this.getLegendName()) {
        ville.ui.form.FieldSet._unregisterRadio(this.getLegendName(), this);
      }
      if (value === "radio" && this.getLegendName()) {
        ville.ui.form.FieldSet._registerRadio(this.getLegendName(), this);
        if (this.getChecked()) {
          ville.ui.form.FieldSet._notifyRadioChecked(this.getLegendName(), this);
        }
      }
      this._syncLegendContent();
      this._syncFieldSetDisabledState();
    },

    /**
     * Property apply handler for `legendName`.
     *
     * @param {string|null} value
     * @param {string|null} old
     * @protected
     */
    _applyLegendName(value, old) {
      if (old) {
        ville.ui.form.FieldSet._unregisterRadio(old, this);
      }
      if (value && this.getLegendMode() === "radio") {
        ville.ui.form.FieldSet._registerRadio(value, this);
        if (this.getChecked()) {
          ville.ui.form.FieldSet._notifyRadioChecked(value, this);
        }
      }
      if (this.__legendInputEl && this.getLegendMode() === "radio") {
        this.__legendInputEl.setAttribute(
          "name",
          value || `ville-fieldset-radio-${this.toHashCode()}`
        );
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    /**
     * Property apply handler for `checked`.
     *
     * @param {boolean} value
     * @param {boolean} old
     * @protected
     */
    _applyChecked(value, old) {
      if (value && this.getLegendMode() === "radio" && this.getLegendName()) {
        ville.ui.form.FieldSet._notifyRadioChecked(this.getLegendName(), this);
      }
      this._syncFieldSetDisabledState();
      this.fireDataEvent("changeValue", value, old);
      this._dispatchNativeEvent("ville:change", {
        checked: value,
        legendMode: this.getLegendMode()
      });
    },

    /**
     * Instantiates the semantic `<legend>` child control (`"legend"`) at index `0`.
     *
     * @override
     * @param {string} id Child control identifier.
     * @param {Record<string, any>} [hash] Optional creation hints.
     * @returns {ville.ui.core.Widget|null} Created child control.
     * @protected
     */
    _createChildControlImpl(id, hash) {
      let control = null;

      switch (id) {
        case "legend":
          control = new ville.ui.typography.Text("", "legend");
          this._addAt(control, 0);
          break;
      }

      return control || super._createChildControlImpl(id, hash);
    }
  },

  destruct() {
    if (this.getLegendName()) {
      ville.ui.form.FieldSet._unregisterRadio(this.getLegendName(), this);
    }
    this.__legendInputEl = null;
    this.__legendLabelSpanEl = null;
  }
});
