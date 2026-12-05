const core = require("./index.cjs");
function renderToString(rootOrFactory, options = {}) {
  const target = typeof rootOrFactory === "function" ? rootOrFactory() : rootOrFactory;
  if (!target) return "";
  if (!core.Serializer || typeof core.Serializer.serialize !== "function") {
    throw new Error("ville.html.Serializer is not available in @villeui/core/ssr.");
  }
  return core.Serializer.serialize(target, options);
}
module.exports = {
  ville: core.ville,
  qx: core.qx,
  Serializer: core.Serializer,
  renderToString,
  default: { ville: core.ville, qx: core.qx, Serializer: core.Serializer, renderToString }
};
