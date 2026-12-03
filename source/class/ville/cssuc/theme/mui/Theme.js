/**
 * Material UI v9 Meta Theme (`ville.cssuc.theme.mui.Theme`).
 *
 * Implements the Material UI (`@mui/material` CSS Theme Variables) token and
 * component architecture (`--mui-palette-*`, `--mui-shape-borderRadius`,
 * `--mui-shadows-*`, `--mui-overlays-*`) with Material Blue (`#1976d2` light /
 * `#90caf9` dark), 3-part Umbra/Penumbra/Ambient elevation shadows, OutlinedInput
 * `2px` focus rings, and `data-mui-color-scheme="light|dark"` synchronization.
 */
qx.Theme.define("ville.cssuc.theme.mui.Theme", {
  title: "Material UI (MUI v9 Design)",

  meta: {
    appearance: ville.cssuc.theme.mui.Appearance
  }
});
