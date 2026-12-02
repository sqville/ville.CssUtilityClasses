/**
 * Canonical Abstract Form Renderer for {@link ville.ui.form.Form}
 * (`ville.ui.form.renderer.Abstract` — `STRAT-FORM-02`, `STRAT-FORM-03`).
 *
 * Enforces and enables best-practice HTML5 form semantics and accessibility
 * across all Ville UI forms:
 *  1. Renders a semantic `<form novalidate>` root element via `ville.ui.layout.VStack`.
 *  2. Intercepts native DOM `"submit"` events (`Enter` key inside inputs or `<button type="submit">`)
 *     and delegates directly to `this._form.submit()`.
 *  3. Provides `_createFieldWrapper(item, labelText, name, options)` to automatically
 *     wire `<label for="...">` to `item.getDomId()`, bind visibility, and render
 *     a live validation error message (`<small role="alert">`) bound to `item.invalidMessage`.
 *  4. Automatically sets `type="submit"` on the primary form submit button when added
 *     via `addButton(button, { type: "submit" })`.
 */
qx.Class.define("ville.ui.form.renderer.Abstract", {
  type: "abstract",
  extend: ville.ui.layout.VStack,
  implement: [ville.ui.form.IFormRenderer],

  /**
   * @param {ville.ui.form.Form} form The form instance to render.
   */
  construct(form) {
    // @ts-ignore - @qooxdoo/compiler transforms super() inside qx.Class.define
    super("stretch", null, null, "form");

    this.setGap("md");
    this.setAttribute("novalidate", "novalidate");

    this._labels = [];
    this._errorLabels = [];
    this._form = form;

    this.getContentElement().addListener("submit", this._onNativeFormSubmit, this);

    this._render();
    if (form) {
      form.addListener("change", this._onFormChange, this);
    }
  },

  members: {
    /** @type {ville.ui.form.Form|null} @protected */
    _form: null,

    /** @type {ville.ui.core.Widget[]} @protected */
    _labels: null,

    /** @type {ville.ui.core.Widget[]} @protected */
    _errorLabels: null,

    /**
     * Intercepts native HTML `<form>` submission (`Enter` key or `<button type="submit">`)
     * and invokes `this._form.submit()`.
     *
     * @param {Object} e Native submit event wrapper.
     * @protected
     */
    _onNativeFormSubmit(e) {
      if (e && typeof e.preventDefault === "function") {
        e.preventDefault();
      }
      if (this._form && typeof this._form.submit === "function") {
        this._form.submit();
      }
    },

    /**
     * Renders all form groups and buttons registered on `this._form`.
     *
     * @protected
     */
    _render() {
      if (!this._form) return;

      const groups = this._form.getGroups();
      for (let i = 0; i < groups.length; i++) {
        const group = groups[i];
        this.addItems(
          group.items,
          group.labels,
          group.title,
          group.options,
          group.headerOptions
        );
      }

      const buttons = this._form.getButtons();
      const buttonOptions = this._form.getButtonOptions();
      for (let i = 0; i < buttons.length; i++) {
        this.addButton(buttons[i], buttonOptions[i]);
      }
    },

    /**
     * Re-renders the form whenever items or buttons change on `this._form`.
     *
     * @protected
     */
    _onFormChange() {
      this._removeAll();
      if (this._labels) {
        for (let i = 0; i < this._labels.length; i++) {
          this._labels[i].dispose();
        }
      }
      if (this._errorLabels) {
        for (let i = 0; i < this._errorLabels.length; i++) {
          this._errorLabels[i].dispose();
        }
      }
      this._labels = [];
      this._errorLabels = [];

      this._render();
    },

    /**
     * Builds a standardized field wrapper (`<div class="ville-form-field">`)
     * containing the `<label for="...">` (plus optional right-aligned label accessory
     * such as `"Forgot your password?"`), the form control widget, and a reactive
     * `<small role="alert">` error message element bound to the item's `invalidMessage`.
     *
     * @param {ville.ui.core.Widget} item The form control widget.
     * @param {string|null} labelText Field label caption.
     * @param {Object|null} [itemOptions=null] Optional per-item rendering options (`{ rightAccessory, hideLabel }`).
     * @returns {ville.ui.core.Box} Configured field wrapper container.
     * @protected
     */
    _createFieldWrapper(item, labelText, itemOptions = null) {
      const opts = itemOptions || {};
      const fieldBox = new ville.ui.core.Box("div");
      fieldBox.addClass("wtx-field-group ville-form-field");

      const itemId =
        item && typeof item.getDomId === "function" ? item.getDomId() : null;

      if (labelText && !opts.hideLabel) {
        const labelWidget = new ville.ui.basic.Label(labelText);
        labelWidget.setStyles({ fontSize: "0.875rem", fontWeight: "500" });
        if (itemId) {
          labelWidget.setAttribute("for", itemId);
        }
        this._labels.push(labelWidget);

        if (opts.rightAccessory instanceof ville.ui.core.Widget) {
          const labelRow = new ville.ui.core.Box("div");
          labelRow.addClass("wtx-field-label-row");
          labelRow.add(labelWidget);
          labelRow.add(opts.rightAccessory);
          fieldBox.add(labelRow);
        } else {
          fieldBox.add(labelWidget);
        }
      }

      fieldBox.add(item);

      // Reactive inline validation message (<small role="alert">)
      if (item && typeof item.getInvalidMessage === "function") {
        const errBox = new ville.ui.typography.Text("", "small");
        errBox.setAttribute("role", "alert");
        errBox.setStyles({
          color: "var(--danger, #ef4444)",
          fontSize: "0.78rem",
          lineHeight: "1.35"
        });
        errBox.exclude();
        this._errorLabels.push(errBox);

        const syncValidity = () => {
          const isValid = typeof item.getValid === "function" ? item.getValid() : true;
          const msg = item.getInvalidMessage() || "";
          if (!isValid && msg) {
            errBox.setText(msg);
            errBox.show();
          } else {
            errBox.setText("");
            errBox.exclude();
          }
        };

        item.addListener("changeValid", syncValidity);
        item.addListener("changeInvalidMessage", syncValidity);
        fieldBox.add(errBox);
      }

      this._connectVisibility(item, fieldBox);
      return fieldBox;
    },

    /**
     * Binds the item's visibility to its wrapper/label visibility.
     *
     * @param {ville.ui.core.Widget} item The form element.
     * @param {ville.ui.core.Widget} target The wrapper or label widget.
     * @protected
     */
    _connectVisibility(item, target) {
      if (item && target && typeof item.bind === "function") {
        item.bind("visibility", target, "visibility");
      }
    },

    /**
     * Default `addItems` implementation rendering each field in a clean vertical stack.
     * Subclasses can override or customize this layout.
     *
     * @param {ville.ui.core.Widget[]} items
     * @param {string[]} names
     * @param {string|null} [title]
     * @param {Array<Object>|null} [itemsOptions]
     * @param {Object|null} [headerOptions]
     */
    addItems(items, names, title, itemsOptions, headerOptions) {
      if (title) {
        const header = new ville.ui.typography.Title(3, title);
        header.setStyles({ fontSize: "1.05rem", fontWeight: "600", margin: "0" });
        this._add(header);
      }

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const labelText = names[i];
        const opts = (itemsOptions && itemsOptions[i]) || null;

        if (item instanceof ville.ui.form.CheckBox || item instanceof ville.ui.form.Switch) {
          this._add(item);
        } else {
          const wrapper = this._createFieldWrapper(item, labelText, opts);
          this._add(wrapper);
        }
      }
    },

    /**
     * Default `addButton` implementation that configures `type="submit"` on
     * primary submit buttons (`options.type === "submit"` or first added button).
     *
     * @param {ville.ui.form.Button} button
     * @param {Object|null} [options]
     */
    addButton(button, options) {
      const btnType = (options && options.type) || "submit";
      if (button && typeof button.setAttribute === "function") {
        button.setAttribute("type", btnType);
      }
      this._add(button);
    }
  },

  destruct() {
    if (this._form) {
      this._form.removeListener("change", this._onFormChange, this);
      this._form = null;
    }
    this._disposeArray("_labels");
    this._disposeArray("_errorLabels");
  }
});
