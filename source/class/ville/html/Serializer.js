/**
 * Zero-DOM-global HTML5 & SVG Serializer (`ville.html.Serializer`) for Node.js SSR,
 * Laravel 13 + Inertia v3 Server-Side Rendering, and Static Site Generation (SSG).
 *
 * Walks `ville.ui.core.Widget` hierarchies and `ville.html.Node` (`Element`, `Input`, `Text`)
 * virtual trees directly in memory with zero `window` or `document` globals required,
 * synchronously resolving theme appearances (`cssUtilityClass`, `cssStates`), attributes,
 * inline styles, form control state (`value`, `checked`), raw `setHtml()` markup, and children.
 */
qx.Class.define("ville.html.Serializer", {
  statics: {
    /**
     * Standard HTML5 void elements serialized without a closing tag.
     *
     * @type {Record<string, boolean>}
     */
    VOID_ELEMENTS: {
      area: true,
      base: true,
      br: true,
      col: true,
      embed: true,
      hr: true,
      img: true,
      input: true,
      link: true,
      meta: true,
      param: true,
      source: true,
      track: true,
      wbr: true
    },

    /**
     * Escapes plain text content for safe HTML text node serialization.
     *
     * @param {string} str Raw text content.
     * @returns {string} Escaped HTML text.
     */
    escapeText(str) {
      if (!str) {
        return "";
      }
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    },

    /**
     * Escapes an HTML attribute value enclosed in double quotes.
     *
     * @param {string} str Raw attribute string.
     * @returns {string} Escaped attribute string.
     */
    escapeAttribute(str) {
      if (!str) {
        return "";
      }
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    },

    /**
     * Converts a camelCase or custom (`--*`) style key into CSS kebab-case.
     *
     * @param {string} key Style property name.
     * @returns {string} CSS property name.
     */
    toKebabStyleKey(key) {
      if (!key) {
        return "";
      }
      return key.startsWith("--")
        ? key
        : key.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
    },

    /**
     * Ensures an Appearance theme is active in headless SSR environments so
     * `syncAppearance()` resolves vendor utility classes and `data-*` states.
     *
     * @param {string} [vendorTheme] Optional vendor theme override (`"ville"`, `"mantine"`, `"shadcn"`, etc.).
     * @private
     */
    __ensureThemeInitialized(vendorTheme) {
      const appearanceMgr = ville.theme?.manager?.Appearance?.getInstance?.();
      const metaClass = ville.Class?.getByName?.("ville.ui.theme.manager.Meta");
      if (!metaClass || typeof metaClass.getInstance !== "function") {
        return;
      }
      const meta = metaClass.getInstance();
      if (vendorTheme) {
        meta.setVendorTheme(vendorTheme);
      } else if (!appearanceMgr || !appearanceMgr.getTheme()) {
        try {
          meta.initialize();
        } catch (_) {
          // Safe no-op if no theme bundle is registered in minimal kernel tests
        }
      }
    },

    /**
     * Synchronously flushes `syncAppearance()` across a widget and all reachable
     * virtual DOM descendant widgets (including child controls and layout children)
     * so synchronous `serialize()` calls in Node do not need to await microtasks.
     *
     * @param {any} target Root widget or virtual node.
     * @private
     */
    __syncSubtreeAppearances(target) {
      if (!target || typeof target !== "object") {
        return;
      }

      if (typeof target.syncAppearance === "function" && !target.isDisposed?.()) {
        target.syncAppearance();
      }

      const rootEl =
        typeof target.getContentElement === "function"
          ? target.getContentElement()
          : target;

      if (rootEl && typeof rootEl.getChildren === "function") {
        const children = rootEl.getChildren();
        if (children) {
          for (let i = 0; i < children.length; i++) {
            const childNode = children[i];
            if (!childNode) {
              continue;
            }
            const ownerWidget = childNode._qxObject;
            if (ownerWidget && ownerWidget !== target) {
              ville.html.Serializer.__syncSubtreeAppearances(ownerWidget);
            } else {
              ville.html.Serializer.__syncSubtreeAppearances(childNode);
            }
          }
        }
      }
    },

    /**
     * Serializes a `ville.ui.core.Widget`, `ville.html.Node` (`Element`, `Input`, `Text`),
     * or array of widgets/nodes into a standards-compliant HTML string.
     *
     * @param {any} target Widget, virtual node, primitive, or array of targets.
     * @param {{
     *   vendorTheme?: "ville"|"mantine"|"obsidian"|"shadcn"|"fluent"|"carbon"|"mui",
     *   autoInitTheme?: boolean,
     *   disposeAfterRender?: boolean
     * }} [options={}] Serialization options.
     * @returns {string} Rendered HTML string.
     */
    serialize(target, options = {}) {
      if (target == null || target === false) {
        return "";
      }

      if (Array.isArray(target)) {
        return target
          .map((item) => ville.html.Serializer.serialize(item, options))
          .join("");
      }

      if (typeof target === "string" || typeof target === "number") {
        return ville.html.Serializer.escapeText(String(target));
      }

      if (options.autoInitTheme !== false) {
        ville.html.Serializer.__ensureThemeInitialized(options.vendorTheme);
      }

      ville.html.Serializer.__syncSubtreeAppearances(target);

      const rootNode =
        typeof target.getContentElement === "function"
          ? target.getContentElement()
          : target;

      const html = ville.html.Serializer.__serializeNode(rootNode);

      if (
        options.disposeAfterRender &&
        typeof target.dispose === "function" &&
        !target.isDisposed?.()
      ) {
        target.dispose();
      }

      return html;
    },

    /**
     * Recursively serializes a single `ville.html.Node` (`Element`, `Input`, or `Text`).
     *
     * @param {any} node Virtual DOM node.
     * @returns {string} Serialized HTML markup.
     * @private
     */
    __serializeNode(node) {
      if (!node || (typeof node.isIncluded === "function" && !node.isIncluded())) {
        return "";
      }

      if (typeof node.getRawMarkup === "function" && node.getRawMarkup()) {
        return node.getRawMarkup();
      }

      const nodeName =
        typeof node.getNodeName === "function"
          ? (node.getNodeName() || "div")
          : "div";

      if (nodeName === "#text" || typeof node.getText === "function") {
        const txt = typeof node.getText === "function" ? node.getText() : "";
        return ville.html.Serializer.escapeText(txt);
      }

      const tag = nodeName.toLowerCase();
      const rawAttrs =
        typeof node.getAllAttributes === "function"
          ? node.getAllAttributes()
          : node.__attribValues || null;

      const attrs = Object.assign({}, rawAttrs || {});
      const innerHtmlRaw = attrs.html != null ? String(attrs.html) : null;
      delete attrs.html;

      // Synchronize buffered ville.html.Input form state (`value` & `checked`)
      let textareaValue = null;
      if (typeof node.getValue === "function") {
        const val = node.getValue();
        if (val !== "" && val != null) {
          if (tag === "textarea") {
            textareaValue = String(val);
          } else if (tag === "input" && attrs.value === undefined) {
            attrs.value = String(val);
          }
        }
      }
      if (typeof node.getChecked === "function" && node.getChecked()) {
        attrs.checked = true;
      }

      // Build inline style attribute from buffered styles + visibility state
      const rawStyles =
        typeof node.getAllStyles === "function"
          ? node.getAllStyles()
          : node.__styleValues || null;
      const stylePairs = [];
      let hasDisplayStyle = false;

      if (rawStyles) {
        for (const [sKey, sVal] of Object.entries(rawStyles)) {
          if (sVal == null || sVal === "") {
            continue;
          }
          const cssKey = ville.html.Serializer.toKebabStyleKey(sKey);
          if (cssKey === "display") {
            hasDisplayStyle = true;
          }
          stylePairs.push(`${cssKey}: ${String(sVal)}`);
        }
      }

      if (
        !hasDisplayStyle &&
        typeof node.isVisible === "function" &&
        !node.isVisible()
      ) {
        stylePairs.push("display: none");
      }

      if (stylePairs.length > 0) {
        const existingStyle = attrs.style ? String(attrs.style).trim().replace(/;$/, "") : "";
        attrs.style = existingStyle
          ? `${existingStyle}; ${stylePairs.join("; ")}`
          : stylePairs.join("; ");
      }

      const attrParts = [];
      for (const [aKey, aVal] of Object.entries(attrs)) {
        if (aVal == null || aVal === false) {
          continue;
        }
        if (aVal === true || aVal === "") {
          attrParts.push(aKey);
        } else {
          attrParts.push(
            `${aKey}="${ville.html.Serializer.escapeAttribute(String(aVal))}"`
          );
        }
      }

      const openTag =
        attrParts.length > 0 ? `<${tag} ${attrParts.join(" ")}>` : `<${tag}>`;

      if (ville.html.Serializer.VOID_ELEMENTS[tag]) {
        return openTag;
      }

      let inner = "";
      if (textareaValue !== null) {
        inner = ville.html.Serializer.escapeText(textareaValue);
      } else {
        if (innerHtmlRaw !== null) {
          inner += innerHtmlRaw;
        }
        const children =
          typeof node.getChildren === "function" ? node.getChildren() : null;
        if (children && children.length > 0) {
          for (let i = 0; i < children.length; i++) {
            inner += ville.html.Serializer.__serializeNode(children[i]);
          }
        }
      }

      return `${openTag}${inner}</${tag}>`;
    }
  }
});
