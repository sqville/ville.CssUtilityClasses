/**
 * Application Appearance Theme (`villeuiapp.theme.Appearance` — `STRAT-BUILD-08`, `STRAT-CSS-06`).
 *
 * Extends Ville UI's Hero UI-inspired default appearance (`ville.cssuc.theme.ville.Appearance`)
 * out of the box, and supports live switching across all 5 main themes (`"ville"`, `"fluent"`,
 * `"mantine"`, `"obsidian"`, and `"shadcn"`) via `"ville.cssEngine"`.
 *
 * @require(ville.cssuc.theme.ville.Appearance)
 * @require(ville.cssuc.theme.fluent.Appearance)
 * @require(ville.cssuc.theme.mantine.Appearance)
 * @require(ville.cssuc.theme.obsidian.Appearance)
 * @require(ville.cssuc.theme.shadcn.Appearance)
 */
qx.Theme.define("villeuiapp.theme.Appearance", {
  extend: ville.cssuc.theme.ville.Appearance,

  appearances: {
    // App-specific custom appearance overrides go here
  }
});
