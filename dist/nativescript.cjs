const core = require("./index.cjs");
function enableNativeScriptMode(nsCoreModule) {
  if (core.NativeElement && typeof core.NativeElement.registerNativeScriptCore === "function") {
    core.NativeElement.registerNativeScriptCore(nsCoreModule);
  }
  return core.NativeElement;
}
function renderNativeTree(rootOrFactory, options = {}) {
  if (!core.NativeElement || typeof core.NativeElement.renderNativeTree !== "function") {
    throw new Error("ville.native.Element is not available in @villeui/core/nativescript.");
  }
  return core.NativeElement.renderNativeTree(rootOrFactory, options);
}
module.exports = Object.assign({}, core, {
  enableNativeScriptMode,
  renderNativeTree,
  default: Object.assign({}, core, { enableNativeScriptMode, renderNativeTree })
});
