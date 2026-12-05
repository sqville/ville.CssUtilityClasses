/**
 * Rich HTML / Prose Typography Container (`ville.ui.typography.Typography`).
 *
 * The Ville UI equivalent of Mantine's `<Typography>` (`TypographyStylesProvider` /
 * `.mantine-Typography-root`), Tailwind's `@tailwindcss/typography` (`.prose`), and
 * Obsidian's `.markdown-rendered`:
 *
 * ### When to use `ville.ui.typography.Typography` vs. `Title` / `Text`
 * - Use **`Title`** and **`Text`** for **UI Chrome & Reactive Atomic Controls** (toolbar titles,
 *   form field captions, KPI metrics, badges, and single labels bound to a reactive property).
 * - Use **`Typography`** for **Formatted HTML Content & Document Flows** (multi-paragraph prose,
 *   Markdown/CMS output, accordion disclosure bodies, documentation, release notes, lists,
 *   blockquotes, inline code, and definition lists) where constructing a tree of widgets via
 *   `.add()` would be verbose and unnatural.
 *
 * @example
 * const prose = new ville.ui.typography.Typography(`
 *   <p>Uplifted <strong>Permian-age Capitan Reef</strong> limestone block faulted along its western escarpment.</p>
 *   <ul>
 *     <li>Highest Peak: <code>Guadalupe Peak (8,751 ft)</code></li>
 *     <li>Protected Area: <a href="#guadalupe">Guadalupe Mountains National Park</a></li>
 *   </ul>
 * `);
 */
qx.Class.define("ville.ui.typography.Typography", {
  extend: ville.ui.core.Widget,

  /**
   * @param {string|null} [html=""] Raw or template-generated HTML markup to style.
   * @param {"div"|"article"|"section"} [component="div"] Semantic container tag.
   */
  construct(html = "", component = "div") {
    if (
      component === "div" ||
      component === "article" ||
      component === "section"
    ) {
      this.__contentElementTag = component;
    }

    super();
    this.addClass("ville-typography");

    if (html) {
      this.setHtml(html);
    }
  },

  properties: {
    appearance: {
      refine: true,
      init: "typography"
    },

    /**
     * Formatted HTML string rendered inside this typography container.
     */
    html: {
      check: "String",
      nullable: true,
      init: "",
      apply: "_applyHtml",
      event: "changeHtml"
    },

    /**
     * Base font scale for the typography block (`"xs"`, `"sm"`, `"md"`, `"lg"`).
     */
    size: {
      check: ["xs", "sm", "md", "lg"],
      init: "sm",
      themeable: true,
      apply: "_applySize",
      event: "changeSize"
    }
  },

  members: {
    /** @type {"div"|"article"|"section"} @private */
    __contentElementTag: "div",

    // overridden
    _createContentElement() {
      return new ville.html.Element(this.__contentElementTag);
    },

    _applyHtml(value) {
      this.getContentElement().setAttribute("html", value || "");
      ville.ui.core.Widget.scheduleFlush();
    },

    _applySize(value, old) {
      this._syncModifierState("size", value, old);
      this.setAttribute("data-size", value || "sm");
    }
  }
});
