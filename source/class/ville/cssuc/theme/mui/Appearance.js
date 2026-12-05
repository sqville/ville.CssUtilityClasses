/**
 * Material UI v9 Complete 65-Widget Appearance Theme (`ville.cssuc.theme.mui.Appearance` — `ATTN-03`).
 *
 * Maps Ville UI's complete 65+ widget / 157-key catalog and 4-Tier states (`disabled`, `loading`,
 * `invalid`, `checked`, `active`, `opened`, `expanded`, `variant-*`, `size-*`, `radius-*`,
 * `gap-*`, `justify-*`, `align-*`) onto Material UI deterministic slot classes (`.Mui*`)
 * and `.ville-*` semantic hooks backed by `source/resource/ville/css/vendors/mui/{tokens,components}.css`.
 */
qx.Theme.define("ville.cssuc.theme.mui.Appearance", {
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
          cssUtilityClass: "MuiBox-root ville-appshell"
        };
      }
    },
    "appshell-header": {
      style() {
        return {
          cssUtilityClass: "MuiPaper-root MuiAppBar-root MuiPaper-elevation4 ville-appshell-header"
        };
      }
    },
    "appshell-header-inner": {
      include: "hgroup",
      style() {
        return {
          cssUtilityClass: "MuiToolbar-root ville-hgroup",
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
          cssUtilityClass: "MuiTypography-root MuiTypography-h6",
          cssStates: {
            "set-styles": {
              "font-family": "var(--mui-font-family)",
              "font-weight": "600",
              "font-size": "1.125rem",
              "letter-spacing": "0.0075em"
            }
          }
        };
      }
    },
    "appshell-navbar": {
      style() {
        return {
          cssUtilityClass: "MuiDrawer-paper ville-appshell-navbar"
        };
      }
    },
    "appshell-aside": {
      style() {
        return {
          cssUtilityClass: "MuiDrawer-paper ville-appshell-aside"
        };
      }
    },
    "appshell-footer": {
      style() {
        return {
          cssUtilityClass: "MuiPaper-root ville-appshell-footer"
        };
      }
    },
    "appshell-main": {
      style() {
        return {
          cssUtilityClass: "MuiContainer-root ville-appshell-main"
        };
      }
    },

    /* --- Declarative Layout Containers --- */
    hgroup: {
      style(states) {
        const setStyles = {};
        const spacingMap = {
          xs: "0.25rem",
          sm: "0.5rem",
          md: "1rem",
          lg: "1.5rem",
          xl: "2rem"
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
          cssUtilityClass: "MuiStack-root ville-hgroup",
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
          xs: "0.375rem",
          sm: "0.625rem",
          md: "1rem",
          lg: "1.5rem",
          xl: "2rem"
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
          cssUtilityClass: "MuiStack-root ville-vstack",
          cssStates: {
            "set-styles": setStyles
          }
        };
      }
    },

    "layout-center": {
      style() {
        return {
          cssUtilityClass: "MuiBox-root ville-center"
        };
      }
    },
    "layout-container": {
      style() {
        return {
          cssUtilityClass: "MuiContainer-root ville-container"
        };
      }
    },
    "layout-flex": {
      style() {
        return {
          cssUtilityClass: "MuiBox-root ville-flex"
        };
      }
    },
    simplegrid: {
      style() {
        return {
          cssUtilityClass: "MuiGrid-root ville-simplegrid"
        };
      }
    },
    "move-frame": "widget",
    "resize-frame": "widget",

    paper: {
      style() {
        return {
          cssUtilityClass:
            "MuiPaper-root MuiCard-root MuiPaper-elevation1 MuiPaper-rounded ville-card"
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
          cssUtilityClass: "MuiDivider-root ville-divider",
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
          cssUtilityClass: "MuiTypography-root MuiTypography-h6 ville-title"
        };
      }
    },
    "typography-text": {
      style() {
        return {
          cssUtilityClass: "MuiTypography-root MuiTypography-body2 ville-text"
        };
      }
    },
    typography: {
      style() {
        return {
          cssUtilityClass: "MuiTypography-root ville-typography"
        };
      }
    },
    anchor: {
      style() {
        return {
          cssUtilityClass: "MuiTypography-root MuiLink-root ville-anchor"
        };
      }
    },
    breadcrumbs: {
      style() {
        return {
          cssUtilityClass: "MuiTypography-root MuiBreadcrumbs-root ville-breadcrumbs"
        };
      }
    },
    image: {},

    /* --- Buttons & Menus (`.MuiButtonBase-root .MuiButton-root`) --- */
    "button-frame": {
      style() {
        return {
          cssUtilityClass: "MuiButtonBase-root MuiButton-root ville-btn"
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
          classes.push("Mui-disabled");
          attrs["data-disabled"] = "true";
        }
        if (states.loading) {
          classes.push("MuiLoadingButton-loading");
          attrs["data-loading"] = "true";
        }
        if (states.fullWidth) {
          classes.push("MuiButton-fullWidth");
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
            const rMap = { xs: "2px", sm: "4px", md: "6px", lg: "8px", xl: "9999px" };
            styles["--button-radius"] = rMap[r] || "var(--mui-shape-borderRadius)";
          }
        }
        attrs["data-variant"] = variant;

        if (variant === "filled" || variant === "primary") {
          classes.push("MuiButton-contained", "MuiButton-containedPrimary");
        } else if (variant === "outline" || variant === "light") {
          classes.push("MuiButton-outlined", "MuiButton-outlinedPrimary");
        } else if (variant === "subtle" || variant === "ghost" || variant === "transparent") {
          classes.push("MuiButton-text");
        } else if (variant === "danger" || variant === "destructive") {
          classes.push("MuiButton-contained", "MuiButton-colorError");
        } else {
          classes.push("MuiButton-outlined");
        }

        const heightMap = {
          xs: "1.75rem",
          sm: "1.95rem",
          md: "2.25rem",
          lg: "2.625rem",
          xl: "3rem",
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
          cssUtilityClass: "MuiButtonGroup-root ville-splitbutton ville-hgroup"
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
          cssUtilityClass:
            "MuiPaper-root MuiMenu-paper MuiMenu-list MuiPaper-elevation8 ville-menu ville-menu-dropdown",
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
        const classes = states.disabled ? ["Mui-disabled"] : [];
        return {
          cssUtilityClass:
            "MuiButtonBase-root MuiMenuItem-root ville-menu-item-el ville-menu-item",
          cssStates: {
            "set-classes": classes,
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
          cssUtilityClass: "MuiDivider-root ville-menu-separator"
        };
      }
    },

    /* --- Forms & Inputs --- */
    fieldset: {
      style() {
        return {
          cssUtilityClass: "MuiPaper-root MuiPaper-outlined ville-fieldset"
        };
      }
    },
    "fieldset/legend": {
      style() {
        return {
          cssUtilityClass: "MuiFormLabel-root ville-fieldset-legend"
        };
      }
    },

    "form-label": {
      style() {
        return {
          cssUtilityClass: "MuiFormLabel-root MuiInputLabel-root ville-label"
        };
      }
    },

    input: {
      style(states) {
        const classes = [];
        const attrs = {};
        if (states.invalid) {
          classes.push("Mui-error", "ville-input-invalid");
          attrs["data-invalid"] = "true";
        }
        if (states.disabled) {
          classes.push("Mui-disabled");
          attrs["data-disabled"] = "true";
        }
        return {
          cssUtilityClass:
            "MuiInputBase-input MuiOutlinedInput-input MuiOutlinedInput-root ville-input",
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
          cssUtilityClass:
            "MuiInputBase-inputMultiline MuiOutlinedInput-root ville-input"
        };
      }
    },
    "input-group": {
      style(states) {
        return {
          cssUtilityClass:
            "MuiFormControl-root MuiOutlinedInput-adornedEnd ville-input-group",
          cssStates: {
            "set-classes": states.invalid ? ["Mui-error"] : [],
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
          cssUtilityClass: "MuiPinInput-root ville-pin-input",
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
          cssUtilityClass: "MuiPaper-root MuiPaper-outlined ville-file-upload",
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
          cssUtilityClass: "MuiChip-root MuiChip-sizeSmall ville-tag",
          cssStates: {
            "set-classes": states.disabled ? ["Mui-disabled"] : [],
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
          cssUtilityClass: "MuiButtonBase-root MuiIconButton-root ville-btn",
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
          cssUtilityClass:
            "MuiButtonBase-root MuiToggleButton-root MuiButton-root ville-btn",
          cssStates: {
            "set-classes": states.checked ? ["Mui-selected"] : [],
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
          cssUtilityClass: "MuiButtonBase-root MuiIconButton-root ville-burger",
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
          cssUtilityClass:
            "MuiButtonBase-root MuiListItemButton-root ville-navlink",
          cssStates: {
            "set-classes": states.active ? ["Mui-selected"] : [],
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
          cssUtilityClass: "MuiCheckbox-root ville-checkbox"
        };
      }
    },
    switch: {
      style() {
        return {
          cssUtilityClass: "MuiSwitch-root ville-switch"
        };
      }
    },
    radiobutton: {
      style() {
        return {
          cssUtilityClass: "MuiRadio-root ville-radiobutton"
        };
      }
    },
    radiobuttongroup: {
      style() {
        return {
          cssUtilityClass: "MuiFormGroup-root"
        };
      }
    },

    /* --- Disclosures, Overlays, Drawers, Sheets & Notifications --- */
    disclosure: {
      style(states) {
        return {
          cssUtilityClass:
            "MuiPaper-root MuiAccordion-root MuiPaper-elevation1 ville-disclosure",
          cssStates: {
            "set-classes": states.expanded ? ["Mui-expanded"] : [],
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
          cssUtilityClass: "MuiAccordionGroup-root ville-accordion"
        };
      }
    },
    popup: {
      style() {
        return {
          cssUtilityClass:
            "MuiPaper-root MuiPopover-paper MuiPaper-elevation8 ville-popover"
        };
      }
    },
    tooltip: {
      style() {
        return {
          cssUtilityClass: "MuiTooltip-tooltip ville-tooltip"
        };
      }
    },
    modal: {
      style() {
        return {
          cssUtilityClass:
            "MuiPaper-root MuiDialog-paper MuiPaper-elevation24 ville-modal"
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
          cssUtilityClass:
            "MuiPaper-root MuiDialog-paper MuiPaper-elevation24 ville-window"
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
          cssUtilityClass:
            "MuiPaper-root MuiDrawer-paper MuiDrawer-modal MuiPaper-elevation16 ville-drawer"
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
          cssUtilityClass:
            "MuiPaper-root MuiDrawer-paper MuiDrawer-paperAnchorBottom MuiPaper-elevation16 ville-drawer ville-sheet"
        };
      }
    },
    notification: {
      style() {
        return {
          cssUtilityClass: "MuiSnackbar-root ville-toast-stack"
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
          cssUtilityClass: "MuiBackdrop-root ville-overlay"
        };
      }
    },

    /* --- Stage 6: Unified MDataView (`SelectBox`, `CheckedSelectBox`, `ComboBox`) & Tier A2 Controls --- */
    selectbox: {
      style() {
        return {
          cssUtilityClass: "MuiInputBase-root MuiSelect-root ville-selectbox"
        };
      }
    },
    "selectbox/button": "button",
    "selectbox/popup": "popup",
    "selectbox/list": {
      style() {
        return {
          cssUtilityClass: "MuiList-root MuiMenu-list ville-dataview-list"
        };
      }
    },
    "selectbox-item": {
      style() {
        return {
          cssUtilityClass:
            "MuiButtonBase-root MuiMenuItem-root ville-dataview-item"
        };
      }
    },
    "checked-selectbox": {
      style(states) {
        return {
          cssUtilityClass:
            "MuiAutocomplete-root MuiSelect-multiple ville-checked-selectbox",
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
          cssUtilityClass: "MuiList-root ville-checkedlist ville-dataview-list"
        };
      }
    },
    listitem: "selectbox-item",
    combobox: {
      style() {
        return {
          cssUtilityClass: "MuiAutocomplete-root ville-combobox"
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
          cssUtilityClass: "MuiOutlinedInput-root ville-spinner"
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
          cssUtilityClass: "MuiSlider-root ville-slider"
        };
      }
    },
    datefield: "textfield",
    datechooser: {
      style() {
        return {
          cssUtilityClass:
            "MuiPaper-root MuiDateCalendar-root MuiPaper-outlined ville-datechooser"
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
          cssUtilityClass:
            "MuiPaper-root MuiPaper-outlined ville-colorselector"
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
          cssUtilityClass: "MuiLinearProgress-root ville-progressbar"
        };
      }
    },
    meter: {
      style() {
        return {
          cssUtilityClass: "MuiLinearProgress-root ville-meter"
        };
      }
    },

    /* --- TabView, ToolBar, MenuBar & SplitPane --- */
    tabview: {
      style() {
        return {
          cssUtilityClass: "MuiTabs-container ville-tabview"
        };
      }
    },
    "tabview/bar": {
      style() {
        return {
          cssUtilityClass: "MuiTabs-root MuiTabs-flexContainer ville-tabview-bar"
        };
      }
    },
    "tabview/pane": {
      style() {
        return {
          cssUtilityClass: "MuiTabPanel-root ville-tabview-pane"
        };
      }
    },
    "tabview-page": "widget",
    "tabview-page/button": {
      include: "button",
      style(states) {
        return {
          cssUtilityClass:
            "MuiButtonBase-root MuiTab-root MuiButton-root ville-btn ville-tabview-button",
          cssStates: {
            "set-classes": states.checked ? ["Mui-selected"] : [],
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
          cssUtilityClass: "MuiToolbar-root ville-toolbar"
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
          cssUtilityClass: "MuiPaper-root MuiPaper-outlined ville-splitpane"
        };
      }
    },
    "splitpane/splitter": {
      style(states) {
        return {
          cssUtilityClass: `MuiDivider-root ville-splitpane-splitter${states.horizontal ? " horizontal" : states.vertical ? " vertical" : ""}`,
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
            "MuiSelect-select MuiOutlinedInput-input MuiOutlinedInput-root ville-input ville-nativeselect"
        };
      }
    },
    simplelist: {
      style() {
        return {
          cssUtilityClass:
            "MuiList-root MuiPaper-root MuiPaper-outlined ville-simplelist"
        };
      }
    },
    simpletable: {
      style() {
        return {
          cssUtilityClass: "MuiTable-root ville-simpletable"
        };
      }
    },

    /* --- Stage 7B: Advanced Qx-Compatible Data Views (`Table`, `List`, `Tree`) --- */
    table: {
      style() {
        return {
          cssUtilityClass:
            "MuiTableContainer-root MuiPaper-root MuiPaper-outlined ville-table"
        };
      }
    },
    "table/scroll-viewport": {
      style() {
        return {
          cssUtilityClass: "MuiTableContainer-viewport ville-table-viewport"
        };
      }
    },
    "table/table-el": "simpletable",
    "table/statusbar": {
      style() {
        return {
          cssUtilityClass: "MuiTablePagination-root ville-table-statusbar"
        };
      }
    },
    list: {
      style() {
        return {
          cssUtilityClass: "MuiList-root ville-list ville-dataview-list"
        };
      }
    },
    "list-item": "selectbox-item",
    tree: {
      style() {
        return {
          cssUtilityClass: "MuiTreeView-root ville-tree"
        };
      }
    },
    "tree-folder": {
      style() {
        return {
          cssUtilityClass: "MuiTreeItem-root"
        };
      }
    },
    "tree-file": {
      style() {
        return {
          cssUtilityClass: "MuiTreeItem-root"
        };
      }
    }
  }
});
