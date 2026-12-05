import { ville, qx, Serializer } from "./index.mjs";

export function renderToString(rootOrFactory, options = {}) {
  const target = typeof rootOrFactory === "function" ? rootOrFactory() : rootOrFactory;
  if (!target) return "";
  if (!Serializer || typeof Serializer.serialize !== "function") {
    throw new Error("ville.html.Serializer is not available in @villeui/core/ssr.");
  }
  return Serializer.serialize(target, options);
}

export { ville, qx, Serializer };
export default { ville, qx, Serializer, renderToString };
