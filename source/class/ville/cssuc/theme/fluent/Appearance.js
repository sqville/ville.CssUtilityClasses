/**
 * Microsoft Fluent 2 Appearance Theme (`ville.cssuc.theme.fluent.Appearance`).
 *
 * Maps Ville UI's 4-Tier widget states onto Fluent UI v9 / Web Components v3
 * deterministic slot classes (`.fui-Button`, `.fui-Input`, `.fui-Card`, `.fui-Fieldset`,
 * `.fui-MenuList`, `.fui-MenuItem`, `.fui-TabList`, `.fui-Tab`, `.fui-Table`) and
 * `.ville-*` semantic hooks backed by `source/resource/ville/css/vendors/fluent/{tokens,components}.css`.
 */
qx.Theme.define("ville.cssuc.theme.fluent.Appearance", {
  extend: ville.cssuc.theme.ville.Appearance,

  appearances: {
    paper: {
      style() {
        return {
          cssUtilityClass: "fui-Card ville-card"
        };
      }
    },

    "button-frame": {
      style() {
        return {
          cssUtilityClass: "fui-Button ville-btn"
        };
      }
    },

    menu: {
      style(states) {
        return {
          cssUtilityClass: "fui-MenuList ville-menu ville-menu-dropdown",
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

    fieldset: {
      style() {
        return {
          cssUtilityClass: "fui-Fieldset ville-fieldset"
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
          classes.push("ville-input-invalid");
          attrs["data-invalid"] = "true";
        }
        if (states.disabled) {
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

    nativeselect: {
      include: "input",
      style() {
        return {
          cssUtilityClass: "fui-Select fui-Input ville-input ville-nativeselect"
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

    simpletable: {
      style() {
        return {
          cssUtilityClass: "fui-Table ville-simpletable"
        };
      }
    },

    table: {
      style() {
        return {
          cssUtilityClass: "fui-DataGrid ville-table"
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

    tree: {
      style() {
        return {
          cssUtilityClass: "fui-Tree ville-tree"
        };
      }
    }
  }
});
