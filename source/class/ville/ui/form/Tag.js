/**
 * Path B Semantic Pill/Chip Tag Widget (`ville.ui.form.Tag` — `STRAT-CORE-09`).
 *
 * Replaces the legacy `qx.ui.basic.Atom`-backed `qx.ui.form.Tag` with a lightweight
 * semantic `<span>` chip used inside `ville.ui.form.CheckedSelectBox` (and standalone
 * filter/status tag bars) with optional icon and removable `×` button.
 */
qx.Class.define("ville.ui.form.Tag", {
  extend: ville.ui.core.Box,
  implement: [ville.ui.form.IModel],

  /**
   * @param {string|null} [label=""] Tag text label.
   * @param {string|null} [icon=null] Optional icon glyph key (`ville.ui.icon.Default`).
   * @param {*} [model=null] Optional associated model value.
   */
  construct(label = "", icon = null, model = null) {
    // @ts-ignore
    super("span");
    this.addClass("ville-tag");

    const el = this.getContentElement();

    const iconSpan = new ville.html.Element("span", null, {
      class: "ville-tag-icon",
      "aria-hidden": "true"
    });
    iconSpan.setStyle("display", "none");

    const labelSpan = new ville.html.Element("span", null, {
      class: "ville-tag-label"
    });
    const labelTextNode = new ville.html.Text("");
    labelSpan.add(labelTextNode);

    const removeBtn = new ville.html.Element("button", null, {
      type: "button",
      class: "ville-tag-remove",
      "aria-label": "Remove",
      tabindex: "-1"
    });
    removeBtn.add(new ville.html.Text("×"));
    removeBtn.setStyle("display", "none");
    removeBtn.addListener("click", (e) => {
      if (e && typeof e.stopPropagation === "function") {
        e.stopPropagation();
      }
      if (this.isEnabled()) {
        this.fireDataEvent("remove", {
          tag: this,
          model: this.getModel(),
          label: this.getLabel()
        });
      }
    });

    el.add(iconSpan);
    el.add(labelSpan);
    el.add(removeBtn);

    this.__iconEl = iconSpan;
    this.__labelTextNode = labelTextNode;
    this.__removeBtnEl = removeBtn;

    if (label != null) {
      this.setLabel(String(label));
    }
    if (icon != null) {
      this.setIcon(icon);
    }
    if (model !== undefined && model !== null) {
      this.setModel(model);
    }
  },

  events: {
    /** Fired when the user clicks the removable `×` button on the tag. */
    remove: "qx.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "tag"
    },

    /** Display text of the tag chip. */
    label: {
      check: "String",
      nullable: true,
      init: "",
      apply: "_applyLabel",
      event: "changeLabel"
    },

    /** Optional icon glyph key (`ville.ui.icon.Default`). */
    icon: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyIcon",
      event: "changeIcon"
    },

    /** Associated data model (`IModel` contract). */
    model: {
      init: null,
      nullable: true,
      event: "changeModel"
    },

    /** Whether an inline `×` dismiss button is shown on the tag. */
    removable: {
      check: "Boolean",
      init: false,
      apply: "_applyRemovable"
    }
  },

  members: {
    /** @type {ville.html.Element|null} @private */
    __iconEl: null,

    /** @type {ville.html.Text|null} @private */
    __labelTextNode: null,

    /** @type {ville.html.Element|null} @private */
    __removeBtnEl: null,

    _applyLabel(value) {
      if (this.__labelTextNode) {
        this.__labelTextNode.setText(value != null ? String(value) : "");
        ville.ui.core.Widget.scheduleFlush();
      }
    },

    _applyIcon(value) {
      if (!this.__iconEl) return;
      this.__iconEl.removeAll();
      if (value) {
        const vdom = ville.ui.icon.Default.createElement(value, {
          size: 13,
          useSprite: true
        });
        if (vdom) {
          this.__iconEl.add(vdom);
          this.__iconEl.setStyle("display", "inline-flex");
        }
      } else {
        this.__iconEl.setStyle("display", "none");
      }
      ville.ui.core.Widget.scheduleFlush();
    },

    _applyRemovable(value) {
      if (this.__removeBtnEl) {
        this.__removeBtnEl.setStyle("display", value ? "inline-flex" : "none");
        ville.ui.core.Widget.scheduleFlush();
      }
    }
  },

  destruct() {
    this.__iconEl = null;
    this.__labelTextNode = null;
    this.__removeBtnEl = null;
  }
});
