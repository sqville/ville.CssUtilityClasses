/**
 * Native HTML5 `<details>` + `<summary>` Disclosure Item (`ville.ui.disclosure.Disclosure`).
 *
 * Represents a single collapsible section inside a {@link ville.ui.disclosure.Accordion}
 * (Hero UI `Disclosure` & `DisclosureGroup` pattern) or as a standalone disclosure card:
 *  - Uses native HTML5 `<details>` and `<summary>` elements (`STRAT-CORE-01`), so
 *    keyboard activation (`Enter` / `Space`), screen-reader expanded state, and
 *    find-in-page (`Ctrl+F` auto-expansion of closed `<details>`) work natively in C++.
 *  - Supports the Baseline HTML5 `<details name="...">` attribute for zero-JS exclusive
 *    accordion grouping.
 */
qx.Class.define("ville.ui.disclosure.Disclosure", {
  extend: ville.ui.core.Box,

  /**
   * @param {string} [title=""] Header title shown in `<summary>`.
   * @param {string|null} [subtitle=null] Optional secondary caption or badge text in `<summary>`.
   * @param {boolean} [open=false] Whether the disclosure starts expanded.
   */
  construct(title = "", subtitle = null, open = false) {
    super("details");
    this.addClass("ville-disclosure");

    this.__summaryEl = new ville.ui.core.Box("summary");
    this.__summaryEl.addClass("ville-disclosure-summary");

    const textStack = new ville.ui.core.Box("div");
    textStack.addClass("ville-disclosure-heading");

    this.__titleLabel = new ville.ui.basic.Label(title);
    this.__titleLabel.addClass("ville-disclosure-title");
    textStack.add(this.__titleLabel);

    this.__subtitleLabel = new ville.ui.basic.Label(subtitle || "");
    this.__subtitleLabel.addClass("ville-disclosure-subtitle");
    if (!subtitle) {
      this.__subtitleLabel.exclude();
    }
    textStack.add(this.__subtitleLabel);

    this.__chevronBox = new ville.ui.core.Box("span");
    this.__chevronBox.addClass("ville-disclosure-chevron");
    const chevronSvg = ville.ui.icon.Default.createElement("CHEVRON_DOWN", {
      size: 16
    });
    if (chevronSvg) {
      this.__chevronBox.getContentElement().add(chevronSvg);
    }

    this.__summaryEl.add(textStack, this.__chevronBox);

    this.__bodyBox = new ville.ui.core.Box("div");
    this.__bodyBox.addClass("ville-disclosure-content");

    this._add(this.__summaryEl);
    this._add(this.__bodyBox);

    this.getContentElement().addListener("toggle", () => {
      const dom = /** @type {HTMLDetailsElement|null} */ (
        this.getContentElement().getDomElement()
      );
      const isNowOpen = Boolean(dom && dom.open);
      this.__syncingOpen = true;
      this.setOpen(isNowOpen);
      this.__syncingOpen = false;
      this.fireDataEvent("changeOpen", isNowOpen);
    });

    if (title) this.setTitle(title);
    if (subtitle) this.setSubtitle(subtitle);
    if (open) this.setOpen(true);
  },

  events: {
    /** Fired when the disclosure expands or collapses. Data: `boolean` */
    changeOpen: "qx.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "disclosure"
    },

    /** Summary title text. */
    title: {
      check: "String",
      init: "",
      apply: "_applyTitle"
    },

    /** Optional summary subtitle text. */
    subtitle: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applySubtitle"
    },

    /** Whether the `<details>` element is expanded (`open` attribute). */
    open: {
      check: "Boolean",
      init: false,
      apply: "_applyOpen"
    },

    /** Native HTML5 `<details name="...">` exclusive accordion group name. */
    groupName: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyGroupName"
    }
  },

  members: {
    __summaryEl: null,
    __titleLabel: null,
    __subtitleLabel: null,
    __chevronBox: null,
    __bodyBox: null,
    __syncingOpen: false,

    /**
     * Appends child widgets into the disclosure's collapsible content body.
     *
     * @override
     * @param {...ville.ui.core.Widget} children
     * @returns {this}
     */
    add(...children) {
      for (const child of children) {
        if (child) {
          this.__bodyBox.add(child);
        }
      }
      return this;
    },

    /**
     * Returns the collapsible body container box.
     *
     * @returns {ville.ui.core.Box}
     */
    getBody() {
      return this.__bodyBox;
    },

    _applyTitle(value) {
      if (this.__titleLabel) {
        this.__titleLabel.setValue(value || "");
      }
    },

    _applySubtitle(value) {
      if (!this.__subtitleLabel) return;
      if (value) {
        this.__subtitleLabel.setValue(value);
        this.__subtitleLabel.show();
      } else {
        this.__subtitleLabel.setValue("");
        this.__subtitleLabel.exclude();
      }
    },

    _applyOpen(value) {
      this.setAttribute("open", value ? "open" : null);
      if (!this.__syncingOpen) {
        const dom = /** @type {HTMLDetailsElement|null} */ (
          this.getContentElement().getDomElement()
        );
        if (dom) {
          dom.open = Boolean(value);
        }
      }
    },

    _applyGroupName(value) {
      this.setAttribute("name", value || null);
    }
  }
});
