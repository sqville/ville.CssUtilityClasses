import * as core from "./index.mjs";
const { NativeElement } = core;

export function enableNativeScriptMode(nsCoreModule) {
  if (NativeElement && typeof NativeElement.registerNativeScriptCore === "function") {
    NativeElement.registerNativeScriptCore(nsCoreModule);
  }
  return NativeElement;
}

export function renderNativeTree(rootOrFactory, options = {}) {
  if (!NativeElement || typeof NativeElement.renderNativeTree !== "function") {
    throw new Error("ville.native.Element is not available in @villeui/core/nativescript.");
  }
  return NativeElement.renderNativeTree(rootOrFactory, options);
}

export * from "./index.mjs";
export default { ...core, enableNativeScriptMode, renderNativeTree };
