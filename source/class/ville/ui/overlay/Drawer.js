/**
 * Hero UI v3-Parity Top-Layer `<dialog>` Slide-Out Drawer (`ville.ui.overlay.Drawer`).
 *
 * Extends `ville.ui.overlay.Modal` so it inherits 100% of Ville UI's native HTML5
 * `<dialog>` `#top-layer` mechanics (`showModal()`, `close()`, `::backdrop`, native
 * focus trapping, `Escape` dismissal, outside backdrop click dismissal, W3C Invoker
 * Commands `command="show-modal"` / `"close"`, and `MRemoteChildrenHandling` forwarding
 * `.add(child)` into the scrollable body `pane`).
 *
 * Adds:
 *  - **4 Edge Placements (`placement`)**: `"right"` (default), `"left"`, `"bottom"`, `"top"`,
 *    animated smoothly via Layer 1 CSS `@starting-style` + `allow-discrete`.
 *  - **Backdrop Variants (`backdropVariant`)**: `"blur"` (default), `"opaque"`, `"transparent"`.
 *  - **Optional Drag/Visual Handle (`showHandle`)**: Decorative `.ville-drawer-handle` pill
 *    rendered at the leading edge for `"bottom"` and `"top"` drawers (and interactive in `Sheet`).
 *  - **Header Subtitle (`subtitle`) & Sticky Footer (`addFooter(...widgets)`)**: Clean
 *    3-zone `Header -> Scrollable Body (MScrollShadow) -> Footer` anatomy matching Hero UI v3.
 */
qx.Class.define("ville.ui.overlay.Drawer", {
  extend: ville.ui.overlay.Modal,
  include: [ville.ui.core.MScrollShadow],

  /**
   * @param {string|null} [caption=null] Optional drawer heading title.
   * @param {"right"|"left"|"bottom"|"top"} [placement="right"] Edge placement.
   */
  construct(caption = null, placement = "right") {
    // @ts-ignore
    super(caption);

    const el = this.getContentElement();
    el.removeClass("ville-modal");
    el.addClass("ville-drawer");

    this.initPlacement();
    this.initBackdropVariant();
    this.initShowHandle();

    if (placement && placement !== "right") {
      this.setPlacement(placement);
    }

    const pane = this.getChildControl("pane", true);
    if (pane) {
      pane.addClass("ville-drawer-body");
      this._observeScrollShadow(pane.getContentElement(), "vertical");
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "drawer"
    },

    /**
     * Viewport edge from which the drawer slides in (`"right"`, `"left"`, `"bottom"`, `"top"`).
     */
    placement: {
      check: ["right", "left", "bottom", "top"],
      init: "right",
      themeable: true,
      apply: "_applyPlacement",
      event: "changePlacement"
    },

    /**
     * Optional secondary subtitle rendered beneath the header title.
     */
    subtitle: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applySubtitle",
      event: "changeSubtitle"
    },

    /**
     * Backdrop visual treatment (`"blur"`, `"opaque"`, `"transparent"`).
     */
    backdropVariant: {
      check: ["blur", "opaque", "transparent"],
      init: "blur",
      themeable: true,
      apply: "_applyBackdropVariant"
    },

    /**
     * Whether to render a pill handle bar (commonly used on `"bottom"` / `"top"` drawers and `Sheet`).
     */
    showHandle: {
      check: "Boolean",
      init: false,
      apply: "_applyShowHandle"
    }
  },

  members: {
    /** @type {ville.ui.core.Box|null} @private */
    __handleBar: null,

    /** @type {ville.ui.basic.Label|null} @private */
    __subtitleLabel: null,

    /** @type {ville.ui.core.Box|null} @private */
    __footerBox: null,

    /**
     * @override
     */
    _createChildControlImpl(id) {
      let control;
      switch (id) {
        case "header": {
          control = new ville.ui.core.Box("header");
          control.addClass("ville-drawer-header");
          const titleStack = new ville.ui.core.Box("div");
          titleStack.addClass("ville-drawer-title-stack");
          this.__titleStack = titleStack;
          control.add(titleStack);
          this._add(control);
          break;
        }

        case "title": {
          const hdr = this.getChildControl("header");
          control = new ville.ui.basic.Label(this.getCaption() || "");
          control.addClass("ville-drawer-title");
          if (this.__titleStack) {
            this.__titleStack.add(control);
          } else {
            hdr.add(control);
          }
          break;
        }

        case "close-button": {
          const hdr = this.getChildControl("header");
          control = new ville.ui.form.ActionIcon("CLOSE", "subtle");
          control.addClass("ville-drawer-close");
          control.setAriaLabel("Close drawer");
          control.addListener("execute", () => this.close("close"), this);
          hdr.add(control);
          break;
        }

        case "pane": {
          control = new ville.ui.core.Box(new ville.ui.layout.VBox(14));
          control.addClass("ville-drawer-body");
          this._add(control, { flex: 1 });
          break;
        }
      }
      return control || super._createChildControlImpl(id);
    },

    /**
     * Returns (and lazily creates) the sticky `.ville-drawer-footer` action container.
     *
     * @returns {ville.ui.core.Box}
     */
    getFooter() {
      if (!this.__footerBox) {
        const footer = new ville.ui.core.Box("footer");
        footer.addClass("ville-drawer-footer");
        this.__footerBox = footer;
        this._add(footer);
      }
      return this.__footerBox;
    },

    /**
     * Appends one or more action buttons/widgets into the sticky drawer footer.
     *
     * @param {...ville.ui.core.Widget} widgets
     * @returns {this}
     */
    addFooter(...widgets) {
      const footer = this.getFooter();
      for (const w of widgets) {
        if (w) {
          footer.add(w);
        }
      }
      return this;
    },

    /**
     * Returns the handle bar widget when `showHandle` is enabled.
     *
     * @returns {ville.ui.core.Box|null}
     */
    getHandleWidget() {
      return this.__handleBar;
    },

    _applyPlacement(value, old) {
      this._syncModifierState("placement", value, old);
      const el = this.getContentElement();
      if (el) {
        el.setAttribute("data-placement", value || "right");
      }
      this._syncHandlePosition();
    },

    _applyBackdropVariant(value) {
      const el = this.getContentElement();
      if (el) {
        el.setAttribute("data-backdrop", value || "blur");
      }
    },

    _applySubtitle(value) {
      this.getChildControl("header");
      if (value) {
        if (!this.__subtitleLabel) {
          this.__subtitleLabel = new ville.ui.basic.Label(value);
          this.__subtitleLabel.addClass("ville-drawer-subtitle");
          if (this.__titleStack) {
            this.__titleStack.add(this.__subtitleLabel);
          }
        } else {
          this.__subtitleLabel.setValue(value);
          this.__subtitleLabel.show();
        }
      } else if (this.__subtitleLabel) {
        this.__subtitleLabel.exclude();
      }
    },

    _applyShowHandle(value) {
      if (value) {
        if (!this.__handleBar) {
          const bar = new ville.ui.core.Box("div");
          bar.addClass("ville-drawer-handle-row");
          bar.setAttribute("aria-hidden", "true");
          const pill = new ville.ui.core.Box("span");
          pill.addClass("ville-drawer-handle");
          bar.add(pill);
          this.__handleBar = bar;
        }
        this.__handleBar.show();
        this._syncHandlePosition();
      } else if (this.__handleBar) {
        this.__handleBar.exclude();
      }
    },

    _syncHandlePosition() {
      if (!this.__handleBar || !this.getShowHandle()) {
        return;
      }
      const placement = this.getPlacement();
      if (this._indexOf(this.__handleBar) !== -1) {
        this._remove(this.__handleBar);
      }
      if (placement === "top") {
        this._add(this.__handleBar);
      } else {
        this._addAt(this.__handleBar, 0);
      }
    }
  }
});
