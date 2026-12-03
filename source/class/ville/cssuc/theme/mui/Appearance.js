/**
 * Material UI v9 Appearance Theme (`ville.cssuc.theme.mui.Appearance`).
 *
 * Maps Ville UI's 4-Tier widget states onto Material UI deterministic slot classes
 * (`.MuiPaper-root`, `.MuiCard-root`, `.MuiButtonBase-root`, `.MuiButton-root`,
 * `.MuiOutlinedInput-root`, `.MuiSelect-select`, `.MuiFormLabel-root`,
 * `.MuiMenu-list`, `.MuiMenuItem-root`, `.MuiTabs-root`, `.MuiTab-root`,
 * `.MuiTable-root`) and `.ville-*` semantic hooks backed by
 * `source/resource/ville/css/vendors/mui/{tokens,components}.css`.
 */
qx.Theme.define("ville.cssuc.theme.mui.Appearance", {
  extend: ville.cssuc.theme.ville.Appearance,

  appearances: {
    paper: {
      style() {
        return {
          cssUtilityClass:
            "MuiPaper-root MuiCard-root MuiPaper-elevation1 MuiPaper-rounded ville-card"
        };
      }
    },

    "button-frame": {
      style() {
        return {
          cssUtilityClass: "MuiButtonBase-root MuiButton-root ville-btn"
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
        return {
          cssUtilityClass:
            "MuiButtonBase-root MuiMenuItem-root ville-menu-item-el ville-menu-item",
          cssStates: {
            "set-attributes": {
              "data-disabled": states.disabled ? "true" : null
            }
          }
        };
      }
    },

    fieldset: {
      style() {
        return {
          cssUtilityClass: "MuiPaper-root MuiPaper-outlined ville-fieldset"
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

    nativeselect: {
      include: "input",
      style() {
        return {
          cssUtilityClass:
            "MuiSelect-select MuiOutlinedInput-input MuiOutlinedInput-root ville-input ville-nativeselect"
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

    "tabview-page/button": {
      include: "button",
      style(states) {
        return {
          cssUtilityClass:
            "MuiButtonBase-root MuiTab-root MuiButton-root ville-btn ville-tabview-button",
          cssStates: {
            "set-attributes": {
              "data-active": states.checked ? "true" : null,
              "data-variant": "subtle"
            }
          }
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

    table: {
      style() {
        return {
          cssUtilityClass:
            "MuiTableContainer-root MuiPaper-root MuiPaper-outlined ville-table"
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

    tree: {
      style() {
        return {
          cssUtilityClass: "MuiTreeView-root ville-tree"
        };
      }
    }
  }
});
