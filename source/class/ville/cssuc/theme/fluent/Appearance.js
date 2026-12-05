/**
 * Microsoft Fluent 2 Complete 65-Widget Appearance Theme (`ville.cssuc.theme.fluent.Appearance` — `ATTN-03`).
 *
 * Maps Ville UI's complete 65+ widget / 157-key catalog and 4-Tier states (`disabled`, `loading`,
 * `invalid`, `checked`, `active`, `opened`, `expanded`, `variant-*`, `size-*`, `radius-*`,
 * `gap-*`, `justify-*`, `align-*`) onto Fluent UI v9 / Web Components v3 deterministic slot
 * classes (`.fui-*`) and `.ville-*` semantic hooks backed by
 * `source/resource/ville/css/vendors/fluent/{tokens,components}.css`.
 */
qx.Theme.define("ville.cssuc.theme.fluent.Appearance", {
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
          cssUtilityClass: "fui-FluentProvider fui-AppShell ville-appshell"
        };
      }
    },
    "appshell-header": {
      style() {
        return {
          cssUtilityClass: "fui-AppBar ville-appshell-header"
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
          cssUtilityClass: "fui-Title3",
          cssStates: {
            "set-styles": {
              "font-family": "var(--fontFamilyBase)",
              "font-weight": "var(--fontWeightSemibold)",
              "font-size": "1.125rem",
              "letter-spacing": "-0.015em"
            }
          }
        };
      }
    },
    "appshell-navbar": {
      style() {
        return {
          cssUtilityClass: "fui-NavDrawer ville-appshell-navbar"
        };
      }
    },
    "appshell-aside": {
      style() {
        return {
          cssUtilityClass: "fui-DrawerInline ville-appshell-aside"
        };
      }
    },
    "appshell-footer": {
      style() {
        return {
          cssUtilityClass: "fui-AppFooter ville-appshell-footer"
        };
      }
    },
    "appshell-main": {
      style() {
        return {
          cssUtilityClass: "fui-AppMain ville-appshell-main"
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
          cssUtilityClass: "fui-StackHorizontal ville-hgroup",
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
          cssUtilityClass: "fui-StackVertical ville-vstack",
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
          cssUtilityClass: "fui-Container ville-container"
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
          cssUtilityClass: "fui-Grid ville-simplegrid"
        };
      }
    },
    "move-frame": "widget",
    "resize-frame": "widget",

    paper: {
      style() {
        return {
          cssUtilityClass: "fui-Card ville-card"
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
          cssUtilityClass: "fui-Divider ville-divider",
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
          cssUtilityClass: "fui-Title3 ville-title"
        };
      }
    },
    "typography-text": {
      style() {
        return {
          cssUtilityClass: "fui-Text ville-text"
        };
      }
    },
    typography: {
      style() {
        return {
          cssUtilityClass: "fui-Prose ville-typography"
        };
      }
    },
    anchor: {
      style() {
        return {
          cssUtilityClass: "fui-Link ville-anchor"
        };
      }
    },
    breadcrumbs: {
      style() {
        return {
          cssUtilityClass: "fui-Breadcrumb ville-breadcrumbs"
        };
      }
    },
    image: {},

    /* --- Buttons & Menus (`.fui-Button` + Fluent 2 Variants & Radii) --- */
    "button-frame": {
      style() {
        return {
          cssUtilityClass: "fui-Button ville-btn"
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
          classes.push("fui-Button--disabled");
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
            const rMap = {
              xs: "var(--borderRadiusSmall, 2px)",
              sm: "var(--borderRadiusMedium, 4px)",
              md: "var(--borderRadiusMedium, 4px)",
              lg: "var(--borderRadiusLarge, 6px)",
              xl: "var(--borderRadiusCircular, 9999px)"
            };
            styles["--button-radius"] = rMap[r] || "var(--borderRadiusMedium)";
          }
        }
        attrs["data-variant"] = variant;

        if (variant === "filled" || variant === "primary") {
          classes.push("fui-Button--primary");
        } else if (variant === "outline") {
          classes.push("fui-Button--outline");
        } else if (variant === "subtle" || variant === "ghost" || variant === "transparent") {
          classes.push("fui-Button--subtle");
        } else if (variant === "danger" || variant === "destructive") {
          classes.push("fui-Button--danger");
        } else {
          classes.push("fui-Button--secondary");
        }

        const heightMap = {
          xs: "1.5rem",
          sm: "1.75rem",
          md: "2rem",
          lg: "2.5rem",
          xl: "2.75rem",
          "compact-xs": "1.5rem",
          "compact-sm": "1.625rem",
          "compact-md": "1.875rem",
          "compact-lg": "2.125rem",
          "compact-xl": "2.375rem"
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
          cssUtilityClass: "fui-SplitButton ville-splitbutton ville-hgroup"
        };
      }
    },

    menubutton: {
      include: "button",
      style(states) {
        return {
          cssUtilityClass: "fui-MenuButton fui-Button ville-btn",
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
          cssUtilityClass: "fui-MenuPopover fui-MenuList ville-menu ville-menu-dropdown",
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
          cssUtilityClass: "fui-MenuItem ville-menu-item-el ville-menu-item",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },
    "menu-checkbox": {
      include: "menu-button",
      style() {
        return {
          cssUtilityClass:
            "fui-MenuItemCheckbox fui-MenuItem ville-menu-item-el ville-menu-item"
        };
      }
    },
    "menu-radiobutton": {
      include: "menu-button",
      style() {
        return {
          cssUtilityClass:
            "fui-MenuItemRadio fui-MenuItem ville-menu-item-el ville-menu-item"
        };
      }
    },

    "menu-separator": {
      style() {
        return {
          cssUtilityClass: "fui-MenuDivider ville-menu-separator"
        };
      }
    },

    /* --- Forms & Inputs --- */
    fieldset: {
      style() {
        return {
          cssUtilityClass: "fui-Fieldset ville-fieldset"
        };
      }
    },
    "fieldset/legend": {
      style() {
        return {
          cssUtilityClass: "fui-Label ville-fieldset-legend"
        };
      }
    },

    "form-label": {
      style() {
        return {
          cssUtilityClass: "fui-Label ville-label"
        };
      }
    },

    input: {
      style(states) {
        const classes = [];
        const attrs = {};
        if (states.invalid) {
          classes.push("fui-Input--invalid", "ville-input-invalid");
          attrs["data-invalid"] = "true";
        }
        if (states.disabled) {
          classes.push("fui-Input--disabled");
          attrs["data-disabled"] = "true";
        }
        return {
          cssUtilityClass: "fui-Input ville-input",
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
          cssUtilityClass: "fui-Textarea fui-Input ville-input"
        };
      }
    },
    "input-group": {
      style(states) {
        return {
          cssUtilityClass: "fui-InputGroup ville-input-group",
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
          cssUtilityClass: "fui-PinInput ville-pin-input",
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
          cssUtilityClass: "fui-FileUpload fui-Card ville-file-upload",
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
          cssUtilityClass: "fui-Tag fui-InteractionTag ville-tag",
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
          cssUtilityClass: "fui-Button fui-Button--iconOnly ville-btn",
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
          cssUtilityClass: "fui-ToggleButton fui-Button ville-btn",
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
          cssUtilityClass: "fui-Hamburger ville-burger",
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
          cssUtilityClass: "fui-NavItem ville-navlink",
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
          cssUtilityClass: "fui-Checkbox ville-checkbox"
        };
      }
    },
    switch: {
      style() {
        return {
          cssUtilityClass: "fui-Switch ville-switch"
        };
      }
    },
    radiobutton: {
      style() {
        return {
          cssUtilityClass: "fui-Radio ville-radiobutton"
        };
      }
    },
    radiobuttongroup: {
      style() {
        return {
          cssUtilityClass: "fui-RadioGroup"
        };
      }
    },

    /* --- Disclosures, Overlays, Drawers, Sheets & Notifications --- */
    disclosure: {
      style(states) {
        return {
          cssUtilityClass: "fui-AccordionItem ville-disclosure",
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
          cssUtilityClass: "fui-Accordion ville-accordion"
        };
      }
    },
    popup: {
      style() {
        return {
          cssUtilityClass: "fui-PopoverSurface ville-popover"
        };
      }
    },
    tooltip: {
      style() {
        return {
          cssUtilityClass: "fui-Tooltip ville-tooltip"
        };
      }
    },
    modal: {
      style() {
        return {
          cssUtilityClass: "fui-DialogSurface ville-modal"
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
          cssUtilityClass: "fui-DialogSurface ville-window"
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
          cssUtilityClass: "fui-OverlayDrawer ville-drawer"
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
          cssUtilityClass: "fui-OverlayDrawer fui-Sheet ville-drawer ville-sheet"
        };
      }
    },
    notification: {
      style() {
        return {
          cssUtilityClass: "fui-Toaster ville-toast-stack"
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
          cssUtilityClass: "fui-DialogBackdrop ville-overlay"
        };
      }
    },

    /* --- Stage 6: Unified MDataView (`SelectBox`, `CheckedSelectBox`, `ComboBox`) & Tier A2 Controls --- */
    selectbox: {
      style() {
        return {
          cssUtilityClass: "fui-Dropdown ville-selectbox"
        };
      }
    },
    "selectbox/button": "button",
    "selectbox/popup": "popup",
    "selectbox/list": {
      style() {
        return {
          cssUtilityClass: "fui-Listbox ville-dataview-list"
        };
      }
    },
    "selectbox-item": {
      style() {
        return {
          cssUtilityClass: "fui-Option ville-dataview-item"
        };
      }
    },
    "checked-selectbox": {
      style(states) {
        return {
          cssUtilityClass: "fui-Dropdown fui-TagPicker ville-checked-selectbox",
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
          cssUtilityClass: "fui-Listbox ville-checkedlist ville-dataview-list"
        };
      }
    },
    listitem: "selectbox-item",
    combobox: {
      style() {
        return {
          cssUtilityClass: "fui-Combobox ville-combobox"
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
          cssUtilityClass: "fui-SpinButton ville-spinner"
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
          cssUtilityClass: "fui-Slider ville-slider"
        };
      }
    },
    datefield: "textfield",
    datechooser: {
      style() {
        return {
          cssUtilityClass: "fui-Calendar ville-datechooser"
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
          cssUtilityClass: "fui-ColorPicker ville-colorselector"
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
          cssUtilityClass: "fui-ProgressBar ville-progressbar"
        };
      }
    },
    meter: {
      style() {
        return {
          cssUtilityClass: "fui-ProgressBar ville-meter"
        };
      }
    },

    /* --- TabView, ToolBar, MenuBar & SplitPane --- */
    tabview: {
      style() {
        return {
          cssUtilityClass: "fui-TabView ville-tabview"
        };
      }
    },
    "tabview/bar": {
      style() {
        return {
          cssUtilityClass: "fui-TabList ville-tabview-bar"
        };
      }
    },
    "tabview/pane": {
      style() {
        return {
          cssUtilityClass: "fui-TabPanel ville-tabview-pane"
        };
      }
    },
    "tabview-page": "widget",
    "tabview-page/button": {
      include: "button",
      style(states) {
        return {
          cssUtilityClass: "fui-Tab fui-Button ville-btn ville-tabview-button",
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
          cssUtilityClass: "fui-Toolbar ville-toolbar"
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
          cssUtilityClass: "fui-SplitPane ville-splitpane"
        };
      }
    },
    "splitpane/splitter": {
      style(states) {
        return {
          cssUtilityClass: `fui-SplitPane-divider ville-splitpane-splitter${states.horizontal ? " horizontal" : states.vertical ? " vertical" : ""}`,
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
          cssUtilityClass: "fui-Select fui-Input ville-input ville-nativeselect"
        };
      }
    },
    simplelist: {
      style() {
        return {
          cssUtilityClass: "fui-List ville-simplelist"
        };
      }
    },
    simpletable: {
      style() {
        return {
          cssUtilityClass: "fui-Table ville-simpletable"
        };
      }
    },

    /* --- Stage 7B: Advanced Qx-Compatible Data Views (`Table`, `List`, `Tree`) --- */
    table: {
      style() {
        return {
          cssUtilityClass: "fui-DataGrid ville-table"
        };
      }
    },
    "table/scroll-viewport": {
      style() {
        return {
          cssUtilityClass: "fui-DataGridBody ville-table-viewport"
        };
      }
    },
    "table/table-el": "simpletable",
    "table/statusbar": {
      style() {
        return {
          cssUtilityClass: "fui-DataGridFooter ville-table-statusbar"
        };
      }
    },
    list: {
      style() {
        return {
          cssUtilityClass: "fui-List ville-list ville-dataview-list"
        };
      }
    },
    "list-item": "selectbox-item",
    tree: {
      style() {
        return {
          cssUtilityClass: "fui-Tree ville-tree"
        };
      }
    },
    "tree-folder": {
      style() {
        return {
          cssUtilityClass: "fui-TreeItem fui-TreeItem--branch"
        };
      }
    },
    "tree-file": {
      style() {
        return {
          cssUtilityClass: "fui-TreeItem fui-TreeItem--leaf"
        };
      }
    }
  }
});
