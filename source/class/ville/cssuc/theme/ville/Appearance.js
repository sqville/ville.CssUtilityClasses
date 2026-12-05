/**
 * Ville UI Signature Default Appearance Theme (`ville.cssuc.theme.ville.Appearance` — `STRAT-CSS-06`).
 *
 * Maps Ville UI's 4-Tier provider-independent widget states (`disabled`, `loading`,
 * `invalid`, `variant-*`, `size-*`, `radius-*`, `gap-*`, `justify-*`, `align-*`)
 * onto the Hero UI v3-inspired `.ville-*` semantic OKLCH classes and `data-*` attributes
 * defined in `source/resource/ville/css/vendors/ville/{tokens,components}.css`.
 */
qx.Theme.define("ville.cssuc.theme.ville.Appearance", {
  appearances: {
    widget: {},
    root: {},
    label: {},
    form: {},
    "form-renderer-label": "label",

    /* --- AppShell --- */
    appshell: {
      style() {
        return {
          cssUtilityClass: "ville-appshell"
        };
      }
    },
    "appshell-header": {
      style() {
        return {
          cssUtilityClass: "ville-appshell-header"
        };
      }
    },
    "appshell-header-inner": {
      include: "hgroup",
      style() {
        return {
          cssStates: {
            "set-styles": {
              "padding-inline": "1.25rem",
              height: "100%"
            }
          }
        };
      }
    },
    "appshell-logo-text": {
      style() {
        return {
          cssStates: {
            "set-styles": {
              "font-family": "var(--ville-font-display)",
              "font-weight": "700",
              "font-size": "1.125rem",
              "letter-spacing": "-0.024em"
            }
          }
        };
      }
    },
    "appshell-main": {
      style() {
        return {
          cssUtilityClass: "ville-appshell-main"
        };
      }
    },

    /* --- Declarative Layout Containers --- */
    hgroup: {
      style(states) {
        const setStyles = {};
        for (const justify of ["center", "flex-start", "flex-end", "space-between", "space-around"]) {
          if (states["justify-" + justify]) {
            setStyles["--group-justify"] = justify;
            break;
          }
        }
        for (const align of ["stretch", "center", "flex-start", "flex-end", "baseline"]) {
          if (states["align-" + align]) {
            setStyles["--group-align"] = align;
            break;
          }
        }
        for (const gap of ["xs", "sm", "md", "lg", "xl"]) {
          if (states["gap-" + gap]) {
            setStyles["--group-gap"] = `var(--ville-spacing-${gap})`;
            break;
          }
        }
        return {
          cssUtilityClass: "ville-hgroup",
          cssStates: {
            "set-styles": setStyles
          }
        };
      }
    },

    vstack: {
      style(states) {
        const setStyles = {};
        for (const align of ["stretch", "center", "flex-start", "flex-end"]) {
          if (states["align-" + align]) {
            setStyles["--stack-align"] = align;
            break;
          }
        }
        for (const justify of ["center", "flex-start", "flex-end", "space-between", "space-around"]) {
          if (states["justify-" + justify]) {
            setStyles["--stack-justify"] = justify;
            break;
          }
        }
        for (const gap of ["xs", "sm", "md", "lg", "xl"]) {
          if (states["gap-" + gap]) {
            setStyles["--stack-gap"] = `var(--ville-spacing-${gap})`;
            break;
          }
        }
        return {
          cssUtilityClass: "ville-vstack",
          cssStates: {
            "set-styles": setStyles
          }
        };
      }
    },

    "layout-center": {
      style() {
        return {
          cssUtilityClass: "ville-center"
        };
      }
    },

    paper: {
      style() {
        return {
          cssUtilityClass: "ville-card"
        };
      }
    },

    divider: {
      style(states) {
        const setStyles = {};
        const sizeMap = { xs: "1px", sm: "1px", md: "2px", lg: "3px", xl: "4px" };
        for (const [token, px] of Object.entries(sizeMap)) {
          if (states["size-" + token]) {
            setStyles["--divider-size"] = px;
            break;
          }
        }
        return {
          cssUtilityClass: "ville-divider",
          cssStates: {
            "set-styles": setStyles
          }
        };
      }
    },
    "divider/label": {},

    /* --- Typography & Navigation --- */
    "typography-title": {
      style() {
        return {
          cssUtilityClass: "ville-title"
        };
      }
    },
    "typography-text": {
      style() {
        return {
          cssUtilityClass: "ville-text"
        };
      }
    },
    anchor: {
      style() {
        return {
          cssUtilityClass: "ville-anchor"
        };
      }
    },
    image: {},

    /* --- Buttons & Menus (`ville-btn` + Hero UI v3 Semantic Variants) --- */
    "button-frame": {
      style() {
        return {
          cssUtilityClass: "ville-btn"
        };
      }
    },

    button: {
      include: "button-frame",
      style(states) {
        const attrs = {};
        const styles = {};

        if (states.disabled) {
          attrs["data-disabled"] = "true";
        }
        if (states.loading) {
          attrs["data-loading"] = "true";
        }
        if (states.fullWidth) {
          attrs["data-block"] = "true";
        }
        if (states.hasIcon) {
          attrs["data-icon-position"] = states["iconPosition-right"] ? "right" : "left";
        }

        let variant = "default";
        for (const stateName in states) {
          if (stateName.startsWith("variant-")) {
            variant = stateName.slice(8);
          } else if (stateName.startsWith("radius-")) {
            const r = stateName.slice(7);
            styles["--button-radius"] = `var(--radius-${r}, var(--field-radius))`;
          }
        }
        attrs["data-variant"] = variant;

        const heightMap = {
          xs: "1.75rem",
          sm: "2rem",
          md: "2.25rem",
          lg: "2.5rem",
          xl: "2.75rem",
          "compact-xs": "1.5rem",
          "compact-sm": "1.75rem",
          "compact-md": "2rem",
          "compact-lg": "2.25rem",
          "compact-xl": "2.5rem"
        };
        for (const [token, h] of Object.entries(heightMap)) {
          if (states["size-" + token]) {
            attrs["data-size"] = token;
            styles["--button-height"] = h;
            break;
          }
        }

        return {
          cssStates: {
            "set-attributes": attrs,
            "set-styles": styles
          }
        };
      }
    },

    menubutton: {
      include: "button",
      style(states) {
        return {
          cssStates: {
            "set-attributes": {
              "data-expanded": states.expanded ? "true" : null
            }
          }
        };
      }
    },

    menu: {
      style(states) {
        return {
          cssUtilityClass: "ville-menu ville-menu-dropdown",
          cssStates: {
            "set-attributes": {
              "data-open": states.open ? "true" : null,
              "data-submenu": states.submenu ? "true" : null,
              "data-contextmenu": states.contextmenu ? "true" : null
            }
          }
        };
      }
    },

    "menu-button": {
      style(states) {
        return {
          cssUtilityClass: "ville-menu-item-el ville-menu-item",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },

    "menu-separator": {
      style() {
        return {
          cssUtilityClass: "ville-menu-separator"
        };
      }
    },

    /* --- Forms & Inputs --- */
    fieldset: {
      style() {
        return {
          cssUtilityClass: "ville-fieldset"
        };
      }
    },
    "fieldset/legend": {
      style() {
        return {
          cssUtilityClass: "ville-fieldset-legend"
        };
      }
    },

    "form-label": {
      style() {
        return {
          cssUtilityClass: "ville-label"
        };
      }
    },

    input: {
      style(states) {
        const classes = [];
        const attrs = {};
        if (states.invalid) {
          classes.push("ville-input-invalid");
          attrs["data-invalid"] = "true";
        }
        if (states.disabled) {
          attrs["data-disabled"] = "true";
        }
        return {
          cssUtilityClass: "ville-input",
          cssStates: {
            "set-classes": classes,
            "set-attributes": attrs
          }
        };
      }
    },
    textfield: "input",
    textarea: "input",

    /* --- Tier A1 Actions, Toggles, Navigation, Overlays & Form Controls --- */
    actionicon: {
      include: "button",
      style() {
        return {
          cssStates: {
            "set-styles": {
              "padding-inline": "0",
              width: "var(--button-height, 2.25rem)",
              "min-width": "var(--button-height, 2.25rem)"
            }
          }
        };
      }
    },
    "toggle-button": {
      include: "button",
      style(states) {
        return {
          cssStates: {
            "set-attributes": {
              "data-active": states.checked ? "true" : null,
              "data-variant": states.checked ? "filled" : "default"
            }
          }
        };
      }
    },
    "toggle-actionicon": "toggle-button",
    burger: {
      style(states) {
        return {
          cssUtilityClass: "ville-burger",
          cssStates: {
            "set-attributes": {
              "data-opened": states.opened ? "true" : null
            }
          }
        };
      }
    },
    navlink: {
      style(states) {
        return {
          cssUtilityClass: "ville-navlink",
          cssStates: {
            "set-attributes": {
              "data-active": states.active ? "true" : null,
              "data-opened": states.opened ? "true" : null
            }
          }
        };
      }
    },
    breadcrumbs: {
      style() {
        return {
          cssUtilityClass: "ville-breadcrumbs"
        };
      }
    },
    checkbox: {
      style() {
        return {
          cssUtilityClass: "ville-checkbox"
        };
      }
    },
    switch: {
      style() {
        return {
          cssUtilityClass: "ville-switch"
        };
      }
    },
    radiobutton: {
      style() {
        return {
          cssUtilityClass: "ville-radiobutton"
        };
      }
    },
    radiobuttongroup: {},
    popup: {
      style() {
        return {
          cssUtilityClass: "ville-popover"
        };
      }
    },
    tooltip: {
      style() {
        return {
          cssUtilityClass: "ville-tooltip"
        };
      }
    },
    modal: {
      style() {
        return {
          cssUtilityClass: "ville-modal"
        };
      }
    },
    "modal/header": "hgroup",
    "modal/title": "typography-title",
    "modal/close-button": "actionicon",
    "modal/pane": "vstack",
    window: {
      style() {
        return {
          cssUtilityClass: "ville-window"
        };
      }
    },
    "window/header": "hgroup",
    "window/title": "typography-title",
    "window/close-button": "actionicon",
    "window/pane": "vstack",

    /* --- Stage 6: Unified MDataView (`SelectBox` & `ComboBox`), Tier A2 Controls & Composite Containers --- */
    selectbox: {
      style() {
        return {
          cssUtilityClass: "ville-selectbox"
        };
      }
    },
    "selectbox/button": "button",
    "selectbox/popup": "popup",
    "selectbox/list": {
      style() {
        return {
          cssUtilityClass: "ville-dataview-list"
        };
      }
    },
    "selectbox-item": {
      style() {
        return {
          cssUtilityClass: "ville-dataview-item"
        };
      }
    },
    combobox: {
      style() {
        return {
          cssUtilityClass: "ville-combobox"
        };
      }
    },
    "combobox/textfield": "textfield",
    "combobox/button": "actionicon",
    "combobox/popup": "popup",
    "combobox/list": "selectbox/list",
    "combobox-item": "selectbox-item",
    spinner: {
      style() {
        return {
          cssUtilityClass: "ville-spinner"
        };
      }
    },
    "spinner/textfield": "textfield",
    "spinner/controls": {},
    "spinner/upbutton": "button",
    "spinner/downbutton": "button",
    slider: {
      style() {
        return {
          cssUtilityClass: "ville-slider"
        };
      }
    },
    datefield: "textfield",
    datechooser: {
      style() {
        return {
          cssUtilityClass: "ville-datechooser"
        };
      }
    },
    "datechooser/navigation-bar": "hgroup",
    "datechooser/prev-month-button": "actionicon",
    "datechooser/next-month-button": "actionicon",
    "datechooser/month-year-label": "label",
    "datechooser/date-pane": {},
    colorselector: {
      style() {
        return {
          cssUtilityClass: "ville-colorselector"
        };
      }
    },
    "colorselector/color-well": {},
    "colorselector/hex-field": "textfield",
    "colorselector/preset-grid": "hgroup",
    colorpopup: "popup",
    "colorpopup/colorselector": "colorselector",
    progressbar: {
      style() {
        return {
          cssUtilityClass: "ville-progressbar"
        };
      }
    },
    meter: {
      style() {
        return {
          cssUtilityClass: "ville-meter"
        };
      }
    },
    tabview: {
      style() {
        return {
          cssUtilityClass: "ville-tabview"
        };
      }
    },
    "tabview/bar": {
      style() {
        return {
          cssUtilityClass: "ville-tabview-bar"
        };
      }
    },
    "tabview/pane": {
      style() {
        return {
          cssUtilityClass: "ville-tabview-pane"
        };
      }
    },
    "tabview-page": "widget",
    "tabview-page/button": {
      include: "button",
      style(states) {
        return {
          cssUtilityClass: "ville-btn ville-tabview-button",
          cssStates: {
            "set-attributes": {
              "data-active": states.checked ? "true" : null,
              "data-variant": states.checked ? "light" : "subtle"
            }
          }
        };
      }
    },
    toolbar: {
      style() {
        return {
          cssUtilityClass: "ville-toolbar"
        };
      }
    },
    "toolbar/part": "hgroup",
    "toolbar/part/container": "hgroup",
    "toolbar/part/handle": "widget",
    "toolbar-separator": "divider",
    "toolbar-button": "button",
    "toolbar-menubutton": "menubutton",
    "toolbar-splitbutton": "button",
    menubar: "toolbar",
    "menubar-button": "menubutton",
    splitpane: {
      style() {
        return {
          cssUtilityClass: "ville-splitpane"
        };
      }
    },
    "splitpane/splitter": {
      style(states) {
        return {
          cssUtilityClass: `ville-splitpane-splitter${states.horizontal ? " horizontal" : states.vertical ? " vertical" : ""}`,
          cssStates: {
            "set-attributes": {
              "data-active": states.pressed ? "true" : null
            }
          }
        };
      }
    },
    "splitpane/splitter/knob": "widget",
    "splitpane/slider": "widget",
    scrollarea: "widget",
    slidebar: "hgroup",
    "slidebar/button-forward": "button",
    "slidebar/button-backward": "button",
    "slidebar/content": "widget",
    resizer: "widget",

    /* --- Stage 7A: Pure Semantic HTML5 Takes (`NativeSelect`, `SimpleList`, `SimpleTable`) --- */
    nativeselect: {
      include: "input",
      style() {
        return {
          cssUtilityClass: "ville-input ville-nativeselect"
        };
      }
    },
    simplelist: {
      style() {
        return {
          cssUtilityClass: "ville-simplelist"
        };
      }
    },
    simpletable: {
      style() {
        return {
          cssUtilityClass: "ville-simpletable"
        };
      }
    },

    /* --- Stage 7B: Advanced Qx-Compatible Data Views (`Table`, `List`, `Tree`) --- */
    table: {
      style() {
        return {
          cssUtilityClass: "ville-table"
        };
      }
    },
    "table/scroll-viewport": {
      style() {
        return {
          cssUtilityClass: "ville-table-viewport"
        };
      }
    },
    "table/table-el": "simpletable",
    "table/statusbar": {
      style() {
        return {
          cssUtilityClass: "ville-table-statusbar"
        };
      }
    },
    list: {
      style() {
        return {
          cssUtilityClass: "ville-list ville-dataview-list"
        };
      }
    },
    "list-item": "selectbox-item",
    tree: {
      style() {
        return {
          cssUtilityClass: "ville-tree"
        };
      }
    },
    "tree-folder": {},
    "tree-file": {},

    /* --- Stage 8 / v0.4–v0.5 Extended 65-Widget Catalog (AppShell Slots, Prose, Masks, Tags, Disclosures & Overlays) --- */
    "appshell-navbar": {
      style() {
        return {
          cssUtilityClass: "ville-appshell-navbar"
        };
      }
    },
    "appshell-aside": {
      style() {
        return {
          cssUtilityClass: "ville-appshell-aside"
        };
      }
    },
    "appshell-footer": {
      style() {
        return {
          cssUtilityClass: "ville-appshell-footer"
        };
      }
    },
    "layout-container": {
      style() {
        return {
          cssUtilityClass: "ville-container"
        };
      }
    },
    "layout-flex": {
      style() {
        return {
          cssUtilityClass: "ville-flex"
        };
      }
    },
    simplegrid: {
      style() {
        return {
          cssUtilityClass: "ville-simplegrid"
        };
      }
    },
    "move-frame": "widget",
    "resize-frame": "widget",
    typography: {
      style() {
        return {
          cssUtilityClass: "ville-typography"
        };
      }
    },
    "hover-button": "button",
    splitbutton: {
      style() {
        return {
          cssUtilityClass: "ville-splitbutton ville-hgroup"
        };
      }
    },
    "input-group": {
      style(states) {
        const attrs = {};
        if (states.invalid) {
          attrs["data-invalid"] = "true";
        }
        if (states.disabled) {
          attrs["data-disabled"] = "true";
        }
        return {
          cssUtilityClass: "ville-input-group",
          cssStates: {
            "set-attributes": attrs
          }
        };
      }
    },
    "pin-input": {
      style(states) {
        return {
          cssUtilityClass: "ville-pin-input",
          cssStates: {
            "set-attributes": {
              "data-invalid": states.invalid ? "true" : null,
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    fileupload: {
      style(states) {
        return {
          cssUtilityClass: "ville-file-upload",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    tag: {
      style(states) {
        return {
          cssUtilityClass: "ville-tag",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    "checked-selectbox": {
      style(states) {
        return {
          cssUtilityClass: "ville-checked-selectbox",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null,
              "data-invalid": states.invalid ? "true" : null
            }
          }
        };
      }
    },
    "checked-selectbox/button": "button",
    "checked-selectbox/popup": "popup",
    "checked-selectbox/list": "checked-list",
    "checked-list": {
      style() {
        return {
          cssUtilityClass: "ville-checkedlist ville-dataview-list"
        };
      }
    },
    listitem: "selectbox-item",
    "menu-checkbox": "menu-button",
    "menu-radiobutton": "menu-button",
    disclosure: {
      style(states) {
        return {
          cssUtilityClass: "ville-disclosure",
          cssStates: {
            "set-attributes": {
              "data-expanded": states.expanded ? "true" : null,
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    accordion: {
      style() {
        return {
          cssUtilityClass: "ville-accordion"
        };
      }
    },
    drawer: {
      style() {
        return {
          cssUtilityClass: "ville-drawer"
        };
      }
    },
    "drawer/header": "hgroup",
    "drawer/title": "typography-title",
    "drawer/close-button": "actionicon",
    "drawer/body": "vstack",
    "drawer/footer": "hgroup",
    sheet: {
      style() {
        return {
          cssUtilityClass: "ville-drawer ville-sheet"
        };
      }
    },
    notification: {
      style() {
        return {
          cssUtilityClass: "ville-toast-stack"
        };
      }
    },
    affix: {
      style() {
        return {
          cssUtilityClass: "ville-affix"
        };
      }
    },
    floatingindicator: {
      style() {
        return {
          cssUtilityClass: "ville-floating-indicator"
        };
      }
    },
    overlay: {
      style() {
        return {
          cssUtilityClass: "ville-overlay"
        };
      }
    }
  }
});
