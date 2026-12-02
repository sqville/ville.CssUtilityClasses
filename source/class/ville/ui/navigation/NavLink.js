/**
 * Mode 3 Navigation Link (`ville.ui.navigation.NavLink` — `STRAT-WIDGET-03`).
 *
 * Extends `ville.ui.core.AbstractButton` to render a semantic `<a>` or `<button>`
 * navigation item with optional left icon (`ville.ui.icon.Default`), right chevron
 * or right icon (`rightIcon`), `active` current-page state (`aria-current="page"`
 * and `data-active="true"`), `opened` disclosure state (`aria-expanded="true"` / `"false"`),
 * `href`, `target`, and `"variant-*"` modifier states.
 *
 * @example
 * const dashboardLink = new ville.ui.navigation.NavLink("Dashboard", "#dashboard", "DASHBOARD");
 * dashboardLink.setActive(true);
 */
qx.Class.define("ville.ui.navigation.NavLink", {
  extend: ville.ui.core.AbstractButton,

  /**
   * @param {string|null} [label] Navigation link text caption.
   * @param {string|null} [href=null] Optional URL or hash target (renders `<a>` when provided or when `component === "a"`).
   * @param {string|Object|ville.html.Element|null} [icon=null] Optional left icon key or Iconify token.
   * @param {"a"|"button"} [component="button"] Root HTML tag (`"a"` or `"button"`).
   */
  construct(label, href = null, icon = null, component = "button") {
    this.__componentTag = href != null && !component ? "a" : component || "button";

    // @ts-ignore - @qooxdoo/compiler transforms super() inside qx.Class.define
    super(label, icon);

    this.setIconSize(16);
    this.initVariant();

    if (href != null) {
      this.setHref(href);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "navlink"
    },

    /**
     * Target URL or hash route for `<a>` navigation links.
     */
    href: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyHref",
      event: "changeHref"
    },

    /**
     * Link `target` attribute (`"_blank"`, `"_self"`, etc.).
     */
    target: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyTarget"
    },

    /**
     * Whether this link represents the currently active route/view.
     * Synchronizes the `"active"` widget state and sets `aria-current="page"`.
     */
    active: {
      check: "Boolean",
      init: false,
      apply: "_applyActive",
      event: "changeActive"
    },

    /**
     * Optional right-aligned icon or disclosure chevron (`"CHEVRON_RIGHT"`, `"CHEVRON_DOWN"`).
     */
    rightIcon: {
      nullable: true,
      init: null,
      apply: "_applyRightIcon",
      event: "changeRightIcon"
    },

    /**
     * Whether a parent disclosure `NavLink` (such as `"Ranges"`) is currently expanded.
     * When non-null, sets `aria-expanded` and auto-toggles `rightIcon` between
     * `"CHEVRON_DOWN"` (`true`) and `"CHEVRON_RIGHT"` (`false`).
     */
    opened: {
      check: "Boolean",
      nullable: true,
      init: null,
      apply: "_applyOpened",
      event: "changeOpened"
    },

    /**
     * Visual variant (`"filled"`, `"light"`, `"subtle"`).
     */
    variant: {
      check: ["filled", "light", "subtle"],
      init: "subtle",
      nullable: true,
      themeable: true,
      apply: "_applyVariant",
      event: "changeVariant"
    }
  },

  members: {
    /** @type {"a"|"button"} @private */
    __componentTag: "button",

    /** @type {ville.html.Element|null} @private */
    __rightIconEl: null,

    /**
     * @override
     * @returns {ville.html.Element} Root `<a>` or `<button>` element.
     * @protected
     */
    _createContentElement() {
      const el = new ville.html.Element(this.__componentTag);
      if (this.__componentTag === "button") {
        el.setAttribute("type", "button");
      }
      return el;
    },

    _applyHref(value) {
      if (this.__componentTag === "a") {
        this._setAttribute("href", value);
      }
    },

    _applyTarget(value) {
      if (this.__componentTag === "a") {
        this._setAttribute("target", value);
        if (value === "_blank") {
          this._setAttribute("rel", "noopener noreferrer");
        }
      }
    },

    _applyActive(value) {
      if (value) {
        this.addState("active");
        this._setAttribute("aria-current", "page");
        this._setAttribute("data-active", "true");
      } else {
        this.removeState("active");
        this._setAttribute("aria-current", null);
        this._setAttribute("data-active", null);
      }
    },

    _applyOpened(value) {
      if (value === null || value === undefined) {
        this.removeState("opened");
        this._setAttribute("aria-expanded", null);
        return;
      }
      if (value) {
        this.addState("opened");
        this._setAttribute("aria-expanded", "true");
        this.setRightIcon("CHEVRON_DOWN");
      } else {
        this.removeState("opened");
        this._setAttribute("aria-expanded", "false");
        this.setRightIcon("CHEVRON_RIGHT");
      }
    },

    _applyRightIcon(value) {
      const contentEl = this.getContentElement();
      if (this.__rightIconEl && this.__rightIconEl.getParent() === contentEl) {
        contentEl.remove(this.__rightIconEl);
      }
      this.__rightIconEl = null;

      if (value) {
        const iconEl = ville.ui.icon.Default.createElement(value, {
          size: 14,
          cssClass: "ville-navlink-chevron"
        });
        if (iconEl) {
          iconEl.setStyles({
            marginLeft: "auto",
            opacity: "0.7",
            flexShrink: "0"
          });
          this.__rightIconEl = iconEl;
          contentEl.add(iconEl);
        }
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyVariant(value, old) {
      this._syncModifierState("variant", value, old);
    }
  },

  destruct() {
    if (this.__rightIconEl) {
      this.__rightIconEl.dispose();
      this.__rightIconEl = null;
    }
  }
});
