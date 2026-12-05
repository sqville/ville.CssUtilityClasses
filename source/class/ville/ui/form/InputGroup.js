/**
 * Hero UI-inspired `InputGroup` composite form control (`ville.ui.form.InputGroup`).
 *
 * Reconciles Qooxdoo's single-element `TextField` / `PasswordField` with Hero UI's
 * `InputGroup` (`primary` and `secondary` variants) and Mantine's `Input.Wrapper`
 * left/right section slots without bloating `ville.ui.form.TextField`:
 *  - Keep `ville.ui.form.TextField` and `ville.ui.form.PasswordField` as pure, single-root
 *    `<input>` elements (`STRAT-CORE-01`).
 *  - Wrap any `TextField` or `PasswordField` in `ville.ui.form.InputGroup` whenever
 *    leading/trailing icons, prefix/suffix text, or interactive action buttons
 *    (such as the `EYE` / `EYE_OFF` password visibility toggle) are needed.
 *  - Implements `IField`, `IForm`, and `IStringForm` by delegating value, validity,
 *    and focus directly to the inner `Input` widget so `ville.ui.form.Form` and
 *    `ville.ui.form.renderer.Abstract` work with `InputGroup` transparently.
 */
qx.Class.define("ville.ui.form.InputGroup", {
  extend: ville.ui.core.Box,
  implement: [
    ville.ui.form.IField,
    ville.ui.form.IForm,
    ville.ui.form.IStringForm
  ],
  include: [ville.ui.form.MForm],

  /**
   * @param {ville.ui.form.core.Input} [inputWidget=null] Inner `TextField` or `PasswordField`.
   * @param {{ variant?: "primary"|"secondary"|"default"|"filled", prefix?: ville.ui.core.Widget|string|null, suffix?: ville.ui.core.Widget|string|null, showPasswordToggle?: boolean }} [options]
   */
  construct(inputWidget = null, options = {}) {
    super("div");
    this.addClass("ville-input-group");

    const opts = options || {};
    this.__input =
      inputWidget || new ville.ui.form.TextField("");
    this.__input.addClass("ville-input-group-control");

    if (opts.variant) {
      this.setVariant(opts.variant);
    } else {
      this.initVariant();
    }

    if (opts.prefix) {
      this.setPrefix(opts.prefix);
    }

    if (opts.showPasswordToggle) {
      this._createPasswordToggleSuffix();
    } else if (opts.suffix) {
      this.setSuffix(opts.suffix);
    }

    this._rebuildSlots();
    this._bindInnerInputEvents();
  },

  events: {
    /** Fired when the inner input's value changes. */
    changeValue: "qx.event.type.Data",

    /** Fired on live keystroke input. */
    input: "qx.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "input-group"
    },

    /**
     * Visual variant of the InputGroup (`"primary"` Hero default, `"secondary"` Hero secondary,
     * plus cross-theme aliases `"default"` and `"filled"`).
     */
    variant: {
      check: ["primary", "secondary", "default", "filled"],
      init: "primary",
      themeable: true,
      apply: "_applyVariant",
      event: "changeVariant"
    }
  },

  members: {
    /** @type {ville.ui.form.core.Input} @private */
    __input: null,

    /** @type {ville.ui.core.Box|null} @private */
    __prefixBox: null,

    /** @type {ville.ui.core.Box|null} @private */
    __suffixBox: null,

    /** @type {boolean} @private */
    __passwordRevealed: false,

    /**
     * Returns the wrapped `TextField` or `PasswordField` instance.
     *
     * @returns {ville.ui.form.core.Input}
     */
    getInput() {
      return this.__input;
    },

    /**
     * Returns the inner `<input>`'s DOM ID so `<label for="...">` in form renderers
     * focuses the native `<input>` directly.
     *
     * @override
     * @returns {string|null}
     */
    getDomId() {
      if (this.__input) {
        if (!this.__input.getDomId()) {
          this.__input.setDomId("ville-ig-input-" + this.__input.toHashCode());
        }
        return this.__input.getDomId();
      }
      return super.getDomId();
    },

    _applyVariant(value, old) {
      this._syncModifierState("variant", value, old);
      this.setAttribute("data-variant", value || "primary");
    },

    /**
     * Configures a leading icon or widget in the `InputGroup` prefix slot.
     *
     * @param {ville.ui.core.Widget|string|null} prefixSpec Widget or icon glyph name (e.g. `"SEARCH"`).
     */
    setPrefix(prefixSpec) {
      if (!prefixSpec) {
        this.__prefixBox = null;
        this.removeAttribute("data-has-prefix");
        this._rebuildSlots();
        return;
      }

      const box = new ville.ui.core.Box("span");
      box.addClass("ville-input-group-prefix");
      if (prefixSpec instanceof ville.ui.core.Widget) {
        box.add(prefixSpec);
      } else if (typeof prefixSpec === "string") {
        const iconEl = ville.ui.icon.Default.createElement(prefixSpec, { size: 16 });
        if (iconEl) {
          box.getContentElement().add(iconEl);
        }
      }
      this.__prefixBox = box;
      this.setAttribute("data-has-prefix", "true");
      this._rebuildSlots();
    },

    /**
     * Configures a trailing icon, button, or widget in the `InputGroup` suffix slot.
     *
     * @param {ville.ui.core.Widget|string|null} suffixSpec Widget or icon glyph name.
     */
    setSuffix(suffixSpec) {
      if (!suffixSpec) {
        this.__suffixBox = null;
        this.removeAttribute("data-has-suffix");
        this._rebuildSlots();
        return;
      }

      const box = new ville.ui.core.Box("span");
      box.addClass("ville-input-group-suffix");
      if (suffixSpec instanceof ville.ui.core.Widget) {
        box.add(suffixSpec);
      } else if (typeof suffixSpec === "string") {
        const iconEl = ville.ui.icon.Default.createElement(suffixSpec, { size: 16 });
        if (iconEl) {
          box.getContentElement().add(iconEl);
        }
      }
      this.__suffixBox = box;
      this.setAttribute("data-has-suffix", "true");
      this._rebuildSlots();
    },

    /**
     * Creates an interactive right-side `EYE` / `EYE_OFF` button that toggles
     * the inner password input between `type="password"` and `type="text"`.
     *
     * @protected
     */
    _createPasswordToggleSuffix() {
      const btn = new ville.ui.core.Box("button");
      btn.addClass("ville-input-group-eye-btn");
      btn.setAttribute("type", "button");
      btn.setAttribute("aria-label", "Show password");
      btn.setAttribute("aria-pressed", "false");

      const renderEyeGlyph = (revealed) => {
        const el = btn.getContentElement();
        el.removeAll();
        const svg = ville.ui.icon.Default.createElement(
          revealed ? "EYE_OFF" : "EYE",
          { size: 16 }
        );
        if (svg) {
          el.add(svg);
        }
        ville.ui.core.Widget.scheduleFlush();
      };

      renderEyeGlyph(false);

      btn.getContentElement().addListener("click", (e) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        if (e && typeof e.stopPropagation === "function") e.stopPropagation();
        this.__passwordRevealed = !this.__passwordRevealed;
        const nextType = this.__passwordRevealed ? "text" : "password";
        if (this.__input && typeof this.__input.setType === "function") {
          this.__input.setType(nextType);
        }
        btn.setAttribute(
          "aria-label",
          this.__passwordRevealed ? "Hide password" : "Show password"
        );
        btn.setAttribute(
          "aria-pressed",
          this.__passwordRevealed ? "true" : "false"
        );
        renderEyeGlyph(this.__passwordRevealed);
      });

      const box = new ville.ui.core.Box("span");
      box.addClass("ville-input-group-suffix");
      box.add(btn);
      this.__suffixBox = box;
      this.setAttribute("data-has-suffix", "true");
    },

    _rebuildSlots() {
      this._removeAll();
      if (this.__prefixBox) {
        this._add(this.__prefixBox);
      }
      if (this.__input) {
        this._add(this.__input);
      }
      if (this.__suffixBox) {
        this._add(this.__suffixBox);
      }
    },

    _bindInnerInputEvents() {
      if (!this.__input) return;

      this.__input.addListener("changeValue", (e) => {
        this.fireDataEvent("changeValue", e.getData(), e.getOldData());
      });

      this.__input.addListener("input", (e) => {
        this.fireDataEvent("input", e.getData());
      });

      if (typeof this.__input.addListener === "function") {
        this.__input.addListener("changeValid", (e) => {
          const valid = Boolean(e.getData());
          this.setValid(valid);
          this.setAttribute("data-invalid", valid ? null : "true");
        });
        this.__input.addListener("changeInvalidMessage", (e) => {
          this.setInvalidMessage(e.getData() || "");
        });
      }
    },

    // --- IField / IForm / IStringForm Delegation ---

    setValue(value) {
      return this.__input ? this.__input.setValue(value) : null;
    },

    getValue() {
      return this.__input ? this.__input.getValue() : "";
    },

    resetValue() {
      if (this.__input && typeof this.__input.resetValue === "function") {
        this.__input.resetValue();
      }
    },

    setPlaceholder(placeholder) {
      if (this.__input && typeof this.__input.setPlaceholder === "function") {
        this.__input.setPlaceholder(placeholder);
      }
    },

    getPlaceholder() {
      return this.__input && typeof this.__input.getPlaceholder === "function"
        ? this.__input.getPlaceholder()
        : null;
    },

    setAutoComplete(autoComplete) {
      if (this.__input && typeof this.__input.setAutoComplete === "function") {
        this.__input.setAutoComplete(autoComplete);
      }
    },

    getAutoComplete() {
      return this.__input && typeof this.__input.getAutoComplete === "function"
        ? this.__input.getAutoComplete()
        : null;
    },

    setMask(mask) {
      if (this.__input && typeof this.__input.setMask === "function") {
        this.__input.setMask(mask);
      }
      return this;
    },

    getMask() {
      return this.__input && typeof this.__input.getMask === "function"
        ? this.__input.getMask()
        : null;
    },

    getRawValue() {
      return this.__input && typeof this.__input.getRawValue === "function"
        ? this.__input.getRawValue()
        : String(this.getValue() ?? "");
    },

    isMaskComplete() {
      return this.__input && typeof this.__input.isMaskComplete === "function"
        ? this.__input.isMaskComplete()
        : true;
    },

    focus(options) {
      if (this.__input && typeof this.__input.focus === "function") {
        this.__input.focus(options);
      }
    }
  }
});
