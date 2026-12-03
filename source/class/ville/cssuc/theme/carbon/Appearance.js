/**
 * IBM Carbon v11 Appearance Theme (`ville.cssuc.theme.carbon.Appearance`).
 *
 * Maps Ville UI's 4-Tier widget states onto IBM Carbon Design System (`@carbon/styles` v1.119.0)
 * deterministic classes (`.cds--btn`, `.cds--text-input`, `.cds--select-input`, `.cds--tile`,
 * `.cds--fieldset`, `.cds--label`, `.cds--overflow-menu-options`, `.cds--tabs`,
 * `.cds--tabs__nav-link`, `.cds--data-table`) and `.ville-*` semantic hooks backed by
 * `source/resource/ville/css/vendors/carbon/{tokens,components}.css`.
 */
qx.Theme.define("ville.cssuc.theme.carbon.Appearance", {
  extend: ville.cssuc.theme.ville.Appearance,

  appearances: {
    paper: {
      style() {
        return {
          cssUtilityClass: "cds--tile ville-card"
        };
      }
    },

    "button-frame": {
      style() {
        return {
          cssUtilityClass: "cds--btn ville-btn"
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

    fieldset: {
      style() {
        return {
          cssUtilityClass: "cds--fieldset ville-fieldset"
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

    nativeselect: {
      include: "input",
      style() {
        return {
          cssUtilityClass:
            "cds--select-input cds--text-input ville-input ville-nativeselect"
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

    simpletable: {
      style() {
        return {
          cssUtilityClass: "cds--data-table ville-simpletable"
        };
      }
    },

    table: {
      style() {
        return {
          cssUtilityClass: "cds--data-table-container ville-table"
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

    tree: {
      style() {
        return {
          cssUtilityClass: "cds--tree ville-tree"
        };
      }
    }
  }
});
