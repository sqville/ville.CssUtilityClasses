/**
 * The Splitter is the interactive draggable divider bar between two panes inside a `{ville.ui.splitpane.Pane}`.
 *
 * @childControl knob {ville.ui.core.Widget} Visual grip knob centered inside the splitter
 */
qx.Class.define("ville.ui.splitpane.Splitter", {
  extend: ville.ui.core.Box,

  /**
   * @param parentPane {ville.ui.splitpane.Pane} Owning split pane
   */
  construct(parentPane) {
    const layout = new ville.ui.layout.HBox();
    layout.setAlignX("center");
    layout.setAlignY("middle");
    super(layout);

    this.setAllowGrowX(false);
    this.setAllowGrowY(true);
    this.setAllowShrinkX(false);
    this.setAllowShrinkY(false);
    this.setAttribute("role", "separator");
    this._createChildControl("knob");
  },

  properties: {
    appearance: {
      refine: true,
      init: "splitpane/splitter"
    }
  },

  members: {
    _createChildControlImpl(id) {
      let control;
      switch (id) {
        case "knob":
          control = new ville.ui.core.Widget();
          control.setAnonymous(true);
          this._add(control);
          break;
      }
      return control || super._createChildControlImpl(id);
    }
  }
});
