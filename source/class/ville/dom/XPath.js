/* ************************************************************************

   Ville Software — Ville UI (Vui)

   License:
     MIT

   Authors:
     * Chris Eskew (sqville)

************************************************************************ */

/**
 * Relational W3C XPath 1.0 (`Document.evaluate`) Utility (`ville.dom.XPath`).
 *
 * Reserved strictly for capabilities where XPath outperforms CSS selectors and
 * linear `TreeWalker` scans:
 *  1. **Relational / Upward & Sideways Semantic Locators (`04_UI for Agents` & E2E)**:
 *     Locating controls by visible text, sibling `<label>`, or ancestor
 *     `<fieldset><legend>` in a single C++ query (`findByLabel`).
 *  2. **JSON-Serializable Scoped Queries**: Evaluating declarative structural
 *     filter strings passed over MCP or configuration (`selectNodes`, `selectFirst`).
 *  3. **C++ Scalar Aggregates & XML/SVG Extraction**: Computing `count(...)`,
 *     `sum(...)`, `boolean(...)`, or `string(...)` without JS node array allocation
 *     (`evaluateScalar`).
 *
 * Note: Never use XPath for CSS styling, `Appearance.js`, or linear substring
 * highlighting (`MDataView.applyCssHighlight` uses `TreeWalker`).
 */
qx.Class.define("ville.dom.XPath", {
  statics: {
    /**
     * Escapes a string for safe inclusion inside an XPath 1.0 literal, using
     * `concat(...)` when the string contains both single and double quotes.
     *
     * @param {string} str
     * @returns {string}
     */
    escapeLiteral(str) {
      const s = String(str ?? "");
      if (!s.includes("'")) {
        return `'${s}'`;
      }
      if (!s.includes('"')) {
        return `"${s}"`;
      }
      const parts = s.split("'");
      return `concat('${parts.join("', \"'\", '")}')`;
    },

    /**
     * Evaluates an XPath 1.0 expression against `contextNode` and returns all
     * matching DOM/XML nodes in document order.
     *
     * @param {string} expr XPath 1.0 expression string.
     * @param {Node} [contextNode=document] Root context node for relative expressions (`.//...`).
     * @returns {Node[]}
     */
    selectNodes(expr, contextNode) {
      if (typeof document === "undefined" || !expr) {
        return [];
      }
      const ctx = contextNode || document;
      const doc = ctx.ownerDocument || /** @type {Document} */ (ctx);
      if (typeof doc.evaluate !== "function") {
        return [];
      }
      const snapshot = doc.evaluate(
        expr,
        ctx,
        null,
        XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
        null
      );
      const out = [];
      for (let i = 0, len = snapshot.snapshotLength; i < len; i++) {
        const item = snapshot.snapshotItem(i);
        if (item) {
          out.push(item);
        }
      }
      return out;
    },

    /**
     * Evaluates an XPath 1.0 expression and returns the first matching node in
     * document order, or `null`.
     *
     * @param {string} expr XPath 1.0 expression string.
     * @param {Node} [contextNode=document] Root context node.
     * @returns {Node|null}
     */
    selectFirst(expr, contextNode) {
      if (typeof document === "undefined" || !expr) {
        return null;
      }
      const ctx = contextNode || document;
      const doc = ctx.ownerDocument || /** @type {Document} */ (ctx);
      if (typeof doc.evaluate !== "function") {
        return null;
      }
      const res = doc.evaluate(
        expr,
        ctx,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
      );
      return res.singleNodeValue || null;
    },

    /**
     * Evaluates a scalar XPath 1.0 expression (`count(...)`, `sum(...)`,
     * `boolean(...)`, `string(...)`) directly in C++ without allocating node arrays.
     *
     * @param {string} expr Scalar XPath 1.0 expression.
     * @param {Node} [contextNode=document] Root context node.
     * @returns {number|string|boolean|null}
     */
    evaluateScalar(expr, contextNode) {
      if (typeof document === "undefined" || !expr) {
        return null;
      }
      const ctx = contextNode || document;
      const doc = ctx.ownerDocument || /** @type {Document} */ (ctx);
      if (typeof doc.evaluate !== "function") {
        return null;
      }
      const res = doc.evaluate(expr, ctx, null, XPathResult.ANY_TYPE, null);
      switch (res.resultType) {
        case XPathResult.NUMBER_TYPE:
          return res.numberValue;
        case XPathResult.STRING_TYPE:
          return res.stringValue;
        case XPathResult.BOOLEAN_TYPE:
          return res.booleanValue;
        default:
          return res.iterateNext() || null;
      }
    },

    /**
     * Semantic AI-Agent & E2E control locator (`04_UI for Agents`): finds an
     * interactive control (`<button>`, `<input>`, `<select>`, `<textarea>`, or
     * `[role]`) by visible caption, `aria-label`, associated `<label>`, or
     * enclosing `<fieldset><legend>` section title.
     *
     * @param {string} labelText Visible label or caption text to match.
     * @param {Node} [contextNode=document] Optional root container or `<fieldset>`.
     * @param {string} [sectionLegend] Optional `<fieldset><legend>` section filter.
     * @returns {HTMLElement|null}
     */
    findByLabel(labelText, contextNode, sectionLegend) {
      if (!labelText) {
        return null;
      }
      const lit = ville.dom.XPath.escapeLiteral(labelText.trim());
      const scopePrefix = sectionLegend
        ? `.//fieldset[legend[contains(normalize-space(.), ${ville.dom.XPath.escapeLiteral(
            sectionLegend.trim()
          )})]]`
        : ".";
      const expr = `${scopePrefix}//button[contains(normalize-space(.), ${lit}) or @aria-label=${lit}] | ${scopePrefix}//label[contains(normalize-space(.), ${lit})]//input | ${scopePrefix}//label[contains(normalize-space(.), ${lit})]//select | ${scopePrefix}//label[contains(normalize-space(.), ${lit})]//textarea | ${scopePrefix}//*[@aria-label=${lit} or @placeholder=${lit}]`;
      return /** @type {HTMLElement|null} */ (
        ville.dom.XPath.selectFirst(expr, contextNode)
      );
    }
  }
});
