/**
 * IBM Carbon v11 Complete 65-Widget Appearance Theme (`ville.cssuc.theme.carbon.Appearance` — `ATTN-03`).
 *
 * Maps Ville UI's complete 65+ widget / 157-key catalog and 4-Tier states (`disabled`, `loading`,
 * `invalid`, `checked`, `active`, `opened`, `expanded`, `variant-*`, `size-*`, `radius-*`,
 * `gap-*`, `justify-*`, `align-*`) onto IBM Carbon Design System (`@carbon/styles` v1.119.0)
 * deterministic classes (`.cds--*`) and `.ville-*` semantic hooks backed by
 * `source/resource/ville/css/vendors/carbon/{tokens,components}.css`.
 */
qx.Theme.define("ville.cssuc.theme.carbon.Appearance", {
  extend: ville.cssuc.theme.ville.Appearance,

  appearances: {
    widget: {},
    root: {},
    label: {},
    form: {},
    "form-renderer-label": "label",

    /* --- AppShell & Layout Slots --- */
    appshell: {
      style() {
        return {
          cssUtilityClass: "cds--ui-shell ville-appshell"
        };
      }
    },
    "appshell-header": {
      style() {
        return {
          cssUtilityClass: "cds--header ville-appshell-header"
        };
      }
    },
    "appshell-header-inner": {
      include: "hgroup",
      style() {
        return {
          cssStates: {
            "set-styles": {
              "padding-inline": "1rem",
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
              "font-family": "var(--cds-font-sans)",
              "font-weight": "600",
              "font-size": "1rem",
              "letter-spacing": "0.16px"
            }
          }
        };
      }
    },
    "appshell-navbar": {
      style() {
        return {
          cssUtilityClass: "cds--side-nav ville-appshell-navbar"
        };
      }
    },
    "appshell-aside": {
      style() {
        return {
          cssUtilityClass: "cds--right-panel ville-appshell-aside"
        };
      }
    },
    "appshell-footer": {
      style() {
        return {
          cssUtilityClass: "cds--footer ville-appshell-footer"
        };
      }
    },
    "appshell-main": {
      style() {
        return {
          cssUtilityClass: "cds--content ville-appshell-main"
        };
      }
    },

    /* --- Declarative Layout Containers --- */
    hgroup: {
      style(states) {
        const setStyles = {};
        const spacingMap = {
          xs: "var(--cds-spacing-02, 0.25rem)",
          sm: "var(--cds-spacing-03, 0.5rem)",
          md: "var(--cds-spacing-05, 1rem)",
          lg: "var(--cds-spacing-06, 1.5rem)",
          xl: "var(--cds-spacing-07, 2rem)"
        };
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
        for (const [gap, val] of Object.entries(spacingMap)) {
          if (states["gap-" + gap]) {
            setStyles["--group-gap"] = val;
            break;
          }
        }
        return {
          cssUtilityClass: "cds--stack-horizontal ville-hgroup",
          cssStates: {
            "set-styles": setStyles
          }
        };
      }
    },

    vstack: {
      style(states) {
        const setStyles = {};
        const spacingMap = {
          xs: "var(--cds-spacing-02, 0.25rem)",
          sm: "var(--cds-spacing-03, 0.5rem)",
          md: "var(--cds-spacing-05, 1rem)",
          lg: "var(--cds-spacing-06, 1.5rem)",
          xl: "var(--cds-spacing-07, 2rem)"
        };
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
        for (const [gap, val] of Object.entries(spacingMap)) {
          if (states["gap-" + gap]) {
            setStyles["--stack-gap"] = val;
            break;
          }
        }
        return {
          cssUtilityClass: "cds--stack-vertical ville-vstack",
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
    "layout-container": {
      style() {
        return {
          cssUtilityClass: "cds--grid ville-container"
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
          cssUtilityClass: "cds--css-grid ville-simplegrid"
        };
      }
    },
    "move-frame": "widget",
    "resize-frame": "widget",

    paper: {
      style() {
        return {
          cssUtilityClass: "cds--tile ville-card"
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
          cssUtilityClass: "cds--hr ville-divider",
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
          cssUtilityClass: "cds--type-productive-heading-03 ville-title"
        };
      }
    },
    "typography-text": {
      style() {
        return {
          cssUtilityClass: "cds--type-body-compact-01 ville-text"
        };
      }
    },
    typography: {
      style() {
        return {
          cssUtilityClass: "cds--prose ville-typography"
        };
      }
    },
    anchor: {
      style() {
        return {
          cssUtilityClass: "cds--link ville-anchor"
        };
      }
    },
    breadcrumbs: {
      style() {
        return {
          cssUtilityClass: "cds--breadcrumb ville-breadcrumbs"
        };
      }
    },
    image: {},

    /* --- Buttons & Menus (`cds--btn` + Carbon Productive Sizing) --- */
    "button-frame": {
      style() {
        return {
          cssUtilityClass: "cds--btn ville-btn"
        };
      }
    },

    button: {
      include: "button-frame",
      style(states) {
        const attrs = {};
        const styles = {};
        const classes = [];

        if (states.disabled) {
          classes.push("cds--btn--disabled");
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
          }
        }
        attrs["data-variant"] = variant;

        if (variant === "filled" || variant === "primary") {
          classes.push("cds--btn--primary");
        } else if (variant === "outline" || variant === "light") {
          classes.push("cds--btn--tertiary");
        } else if (variant === "subtle" || variant === "ghost" || variant === "transparent") {
          classes.push("cds--btn--ghost");
        } else if (variant === "danger" || variant === "destructive") {
          classes.push("cds--btn--danger");
        } else {
          classes.push("cds--btn--secondary");
        }

        const heightMap = {
          xs: "var(--cds-layout-size-height-xs, 1.5rem)",
          sm: "var(--cds-layout-size-height-sm, 2rem)",
          md: "var(--cds-layout-size-height-md, 2.5rem)",
          lg: "var(--cds-layout-size-height-lg, 3rem)",
          xl: "var(--cds-layout-size-height-xl, 4rem)",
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
            "set-classes": classes,
            "set-attributes": attrs,
            "set-styles": styles
          }
        };
      }
    },

    "hover-button": "button",

    splitbutton: {
      style() {
        return {
          cssUtilityClass: "cds--combo-button ville-splitbutton ville-hgroup"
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
          cssUtilityClass: "cds--overflow-menu-options ville-menu ville-menu-dropdown",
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
          cssUtilityClass:
            "cds--overflow-menu-options__btn ville-menu-item-el ville-menu-item",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    "menu-checkbox": "menu-button",
    "menu-radiobutton": "menu-button",

    "menu-separator": {
      style() {
        return {
          cssUtilityClass: "cds--overflow-menu--divider ville-menu-separator"
        };
      }
    },

    /* --- Forms & Inputs --- */
    fieldset: {
      style() {
        return {
          cssUtilityClass: "cds--fieldset ville-fieldset"
        };
      }
    },
    "fieldset/legend": {
      style() {
        return {
          cssUtilityClass: "cds--label ville-fieldset-legend"
        };
      }
    },

    "form-label": {
      style() {
        return {
          cssUtilityClass: "cds--label ville-label"
        };
      }
    },

    input: {
      style(states) {
        const classes = [];
        const attrs = {};
        if (states.invalid) {
          classes.push("cds--text-input--invalid", "ville-input-invalid");
          attrs["data-invalid"] = "true";
        }
        if (states.disabled) {
          classes.push("cds--text-input--disabled");
          attrs["data-disabled"] = "true";
        }
        return {
          cssUtilityClass: "cds--text-input ville-input",
          cssStates: {
            "set-classes": classes,
            "set-attributes": attrs
          }
        };
      }
    },
    textfield: "input",
    textarea: {
      include: "input",
      style() {
        return {
          cssUtilityClass: "cds--text-area cds--text-input ville-input"
        };
      }
    },
    "input-group": {
      style(states) {
        return {
          cssUtilityClass: "cds--text-input-wrapper ville-input-group",
          cssStates: {
            "set-attributes": {
              "data-invalid": states.invalid ? "true" : null,
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    "pin-input": {
      style(states) {
        return {
          cssUtilityClass: "cds--pin-input ville-pin-input",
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
          cssUtilityClass: "cds--file--drop-container ville-file-upload",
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
          cssUtilityClass: "cds--tag ville-tag",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },

    /* --- Tier A1 Actions, Toggles, Navigation, Overlays & Form Controls --- */
    actionicon: {
      include: "button",
      style() {
        return {
          cssUtilityClass: "cds--btn cds--btn--icon-only ville-btn",
          cssStates: {
            "set-styles": {
              "padding-inline": "0",
              width: "var(--button-height, 2rem)",
              "min-width": "var(--button-height, 2rem)"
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
          cssUtilityClass: "cds--header__menu-trigger ville-burger",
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
          cssUtilityClass: "cds--side-nav__link ville-navlink",
          cssStates: {
            "set-attributes": {
              "data-active": states.active ? "true" : null,
              "data-opened": states.opened ? "true" : null
            }
          }
        };
      }
    },
    checkbox: {
      style() {
        return {
          cssUtilityClass: "cds--checkbox-wrapper ville-checkbox"
        };
      }
    },
    switch: {
      style() {
        return {
          cssUtilityClass: "cds--toggle ville-switch"
        };
      }
    },
    radiobutton: {
      style() {
        return {
          cssUtilityClass: "cds--radio-button-wrapper ville-radiobutton"
        };
      }
    },
    radiobuttongroup: {
      style() {
        return {
          cssUtilityClass: "cds--radio-button-group"
        };
      }
    },

    /* --- Overlays, Disclosures, Drawers, Sheets & Notifications --- */
    disclosure: {
      style(states) {
        return {
          cssUtilityClass: "cds--accordion__item ville-disclosure",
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
          cssUtilityClass: "cds--accordion ville-accordion"
        };
      }
    },
    popup: {
      style() {
        return {
          cssUtilityClass: "cds--popover ville-popover"
        };
      }
    },
    tooltip: {
      style() {
        return {
          cssUtilityClass: "cds--tooltip ville-tooltip"
        };
      }
    },
    modal: {
      style() {
        return {
          cssUtilityClass: "cds--modal-container ville-modal"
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
          cssUtilityClass: "cds--modal-container ville-window"
        };
      }
    },
    "window/header": "hgroup",
    "window/title": "typography-title",
    "window/close-button": "actionicon",
    "window/pane": "vstack",
    drawer: {
      style() {
        return {
          cssUtilityClass: "cds--drawer ville-drawer"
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
          cssUtilityClass: "cds--drawer cds--sheet ville-drawer ville-sheet"
        };
      }
    },
    notification: {
      style() {
        return {
          cssUtilityClass: "cds--toast-notification-stack ville-toast-stack"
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
          cssUtilityClass: "cds--modal-backdrop ville-overlay"
        };
      }
    },

    /* --- Stage 6: Unified MDataView (`SelectBox`, `CheckedSelectBox`, `ComboBox`) & Tier A2 Controls --- */
    selectbox: {
      style() {
        return {
          cssUtilityClass: "cds--list-box ville-selectbox"
        };
      }
    },
    "selectbox/button": "button",
    "selectbox/popup": "popup",
    "selectbox/list": {
      style() {
        return {
          cssUtilityClass: "cds--list-box__menu ville-dataview-list"
        };
      }
    },
    "selectbox-item": {
      style() {
        return {
          cssUtilityClass: "cds--list-box__menu-item ville-dataview-item"
        };
      }
    },
    "checked-selectbox": {
      style(states) {
        return {
          cssUtilityClass: "cds--multi-select cds--list-box ville-checked-selectbox",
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
          cssUtilityClass: "cds--multi-select__menu ville-checkedlist ville-dataview-list"
        };
      }
    },
    listitem: "selectbox-item",
    combobox: {
      style() {
        return {
          cssUtilityClass: "cds--combo-box cds--list-box ville-combobox"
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
          cssUtilityClass: "cds--number ville-spinner"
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
          cssUtilityClass: "cds--slider ville-slider"
        };
      }
    },
    datefield: "textfield",
    datechooser: {
      style() {
        return {
          cssUtilityClass: "cds--date-picker__calendar ville-datechooser"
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
          cssUtilityClass: "cds--color-picker ville-colorselector"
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
          cssUtilityClass: "cds--progress-bar ville-progressbar"
        };
      }
    },
    meter: {
      style() {
        return {
          cssUtilityClass: "cds--meter ville-meter"
        };
      }
    },

    /* --- TabView, ToolBar, MenuBar & SplitPane --- */
    tabview: {
      style() {
        return {
          cssUtilityClass: "cds--tabs-container ville-tabview"
        };
      }
    },
    "tabview/bar": {
      style() {
        return {
          cssUtilityClass: "cds--tabs ville-tabview-bar"
        };
      }
    },
    "tabview/pane": {
      style() {
        return {
          cssUtilityClass: "cds--tab-content ville-tabview-pane"
        };
      }
    },
    "tabview-page": "widget",
    "tabview-page/button": {
      include: "button",
      style(states) {
        return {
          cssUtilityClass:
            "cds--tabs__nav-item cds--tabs__nav-link cds--btn ville-btn ville-tabview-button",
          cssStates: {
            "set-attributes": {
              "data-active": states.checked ? "true" : null,
              "data-variant": "subtle"
            }
          }
        };
      }
    },
    toolbar: {
      style() {
        return {
          cssUtilityClass: "cds--toolbar ville-toolbar"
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
          cssUtilityClass: "cds--split-pane ville-splitpane"
        };
      }
    },
    "splitpane/splitter": {
      style(states) {
        return {
          cssUtilityClass: `cds--split-pane__splitter ville-splitpane-splitter${states.horizontal ? " horizontal" : states.vertical ? " vertical" : ""}`,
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
          cssUtilityClass:
            "cds--select-input cds--text-input ville-input ville-nativeselect"
        };
      }
    },
    simplelist: {
      style() {
        return {
          cssUtilityClass: "cds--contained-list ville-simplelist"
        };
      }
    },
    simpletable: {
      style() {
        return {
          cssUtilityClass: "cds--data-table ville-simpletable"
        };
      }
    },

    /* --- Stage 7B: Advanced Qx-Compatible Data Views (`Table`, `List`, `Tree`) --- */
    table: {
      style() {
        return {
          cssUtilityClass: "cds--data-table-container ville-table"
        };
      }
    },
    "table/scroll-viewport": {
      style() {
        return {
          cssUtilityClass: "cds--data-table-content ville-table-viewport"
        };
      }
    },
    "table/table-el": "simpletable",
    "table/statusbar": {
      style() {
        return {
          cssUtilityClass: "cds--pagination ville-table-statusbar"
        };
      }
    },
    list: {
      style() {
        return {
          cssUtilityClass: "cds--structured-list ville-list ville-dataview-list"
        };
      }
    },
    "list-item": "selectbox-item",
    tree: {
      style() {
        return {
          cssUtilityClass: "cds--tree ville-tree"
        };
      }
    },
    "tree-folder": {
      style() {
        return {
          cssUtilityClass: "cds--tree-node cds--tree-parent-node"
        };
      }
    },
    "tree-file": {
      style() {
        return {
          cssUtilityClass: "cds--tree-node cds--tree-leaf-node"
        };
      }
    }
  }
});
