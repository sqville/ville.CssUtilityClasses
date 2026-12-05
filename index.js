/**
 * Root CommonJS fallback entry for `@villeui/core`.
 * Modern ESM & Vite consumers automatically resolve `./dist/index.mjs` via `package.json#exports`.
 */
module.exports = require("./dist/index.cjs");
