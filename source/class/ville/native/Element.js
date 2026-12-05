/**
 * Layer C2 NativeScript View Bridge (`ville.native.Element` — `STRAT-NATIVE-01` / `ATTN-09`).
 *
 * Implements the exact surface contract of `ville.html.Element` (`Layer C1`) so
 * all `ville.ui.core.Widget` subclasses, reactive properties, universal `.bind()`
 * data bindings, and `Appearance.js` themes run on native iOS (`UIKit`) and
 * Android (`android.view.View`) via NativeScript V8 (`@nativescript/core`)
 * when `ville.core.Environment.get("ville.appType") === "native"`.
 *
 * When `@nativescript/core` is registered via `ville.native.Element.registerNativeScriptCore(nsCore)`
 * (or available globally), `flush()` materializes real NativeScript `View` instances
 * (`Button`, `Label`, `TextField`, `TextView`, `Switch`, `Slider`, `Progress`,
 * `Image`, `FlexboxLayout`, `GridLayout`, `DockLayout`, `AbsoluteLayout`,
 * `ScrollView`, `ListView`, and modal `Page`/`ContentView`). In headless Node.js
 * or test environments, `flush()` materializes deterministic `VilleNativeViewNode`
 * objects with 1:1 `className`, `style`, property, and `"tap"` event parity.
 */
qx.Class.define("ville.native.Element", {
  extend: qx.core.Object,

  statics: {
    /**
     * Injected `@nativescript/core` module reference (optional in headless mode).
     *
     * @type {Object|null}
     * @private
     */
    __nsCore: null,

    /**
     * Pending dirty `ville.native.Element` instances queued for `flush()`.
     *
     * @type {ville.native.Element[]}
     * @private
     */
    __dirtyQueue: [],

    /**
     * Registers the `@nativescript/core` runtime module and activates
     * `"ville.appType": "native"` in `ville.core.Environment`.
     *
     * @param {Object} [nsCoreModule] Optional `@nativescript/core` module export.
     */
    registerNativeScriptCore(nsCoreModule) {
      if (nsCoreModule) {
        ville.native.Element.__nsCore = nsCoreModule;
      }
      if (ville?.core?.Environment) {
        ville.core.Environment.set("ville.appType", "native");
      }
    },

    /**
     * Maps a semantic HTML tag name and active CSS classes/attributes from a
     * Ville UI widget to its canonical `@nativescript/core` View class name.
     *
     * @param {string} tagName Semantic HTML tag name (`"button"`, `"input"`, `"div"`, etc.).
     * @param {Object<string, boolean>} classMap Active CSS classes on the element.
     * @param {Object<string, *>} attrMap Active attributes on the element.
     * @param {Object<string, *>} styleMap Active inline styles on the element.
     * @returns {string} Canonical NativeScript View class name (`"Button"`, `"FlexboxLayout"`, etc.).
     */
    resolveNativeViewType(tagName, classMap, attrMap, styleMap) {
      const tag = String(tagName || "div").toLowerCase();
      const classes = Object.keys(classMap || {});
      const classStr = classes.join(" ");
      const attrs = attrMap || {};
      const styles = styleMap || {};

      if (tag === "button") return "Button";
      if (tag === "img") return "Image";
      if (tag === "progress" || tag === "meter") return "Progress";
      if (tag === "textarea") return "TextView";
      if (tag === "dialog") return "ModalView";
      if (tag === "ul" || tag === "ol") return "ListView";
      if (tag === "select") return "ListPicker";

      if (tag === "input") {
        const type = String(attrs.type || "text").toLowerCase();
        if (type === "checkbox" || type === "radio") return "Switch";
        if (type === "range") return "Slider";
        if (type === "date") return "DatePicker";
        return "TextField";
      }

      if (
        tag === "label" &&
        (classStr.includes("switch") || classStr.includes("checkbox"))
      ) {
        return "Switch";
      }

      if (
        tag === "h1" ||
        tag === "h2" ||
        tag === "h3" ||
        tag === "h4" ||
        tag === "h5" ||
        tag === "h6" ||
        tag === "p" ||
        tag === "span" ||
        tag === "label"
      ) {
        return "Label";
      }

      // Container / Layout resolution
      if (
        styles.overflow === "auto" ||
        styles["overflow-y"] === "auto" ||
        classStr.includes("scroll")
      ) {
        return "ScrollView";
      }
      if (
        styles.display === "grid" ||
        classStr.includes("grid") ||
        classStr.includes("simplegrid")
      ) {
        return "GridLayout";
      }
      if (classStr.includes("dock")) {
        return "DockLayout";
      }
      if (styles.position === "relative" && classStr.includes("canvas")) {
        return "AbsoluteLayout";
      }
      if (classStr.includes("tabview")) {
        return "TabView";
      }
      return "FlexboxLayout";
    },

    /**
     * Flushes all queued `ville.native.Element` mutations into their backing
     * `@nativescript/core` `View` (or headless `VilleNativeViewNode`) instances.
     */
    flush() {
      const queue = ville.native.Element.__dirtyQueue.slice();
      ville.native.Element.__dirtyQueue.length = 0;
      for (let i = 0; i < queue.length; i++) {
        const el = queue[i];
        if (el && !el.isDisposed()) {
          el._syncNativeView();
        }
      }
    },

    /**
     * Synchronously flushes `syncAppearance()` across a `ville.ui.core.Widget`
     * subtree and materializes its `@nativescript/core` `View` hierarchy (and
     * serialized JSON view tree) on both `ville.native.Element` and `ville.html.Element`
     * backing nodes (`STRAT-NATIVE-01`).
     *
     * @param {Object|Function} rootOrFactory Root `ville.ui.core.Widget`, element, or factory function.
     * @param {Object} [options] Optional `{ nsCore }` runtime configuration.
     * @returns {Object} Materialized NativeScript View tree node with `.tap()`, `.setText()`, and `.toJSON()`.
     */
    renderNativeTree(rootOrFactory, options = {}) {
      if (options.nsCore) {
        ville.native.Element.registerNativeScriptCore(options.nsCore);
      }
      const root =
        typeof rootOrFactory === "function" ? rootOrFactory() : rootOrFactory;
      if (!root) return null;

      // Ensure default "ville" appearance theme is initialized if none active
      const appMgr = qx?.theme?.manager?.Appearance?.getInstance?.();
      if (appMgr && !appMgr.getTheme() && ville?.theme?.ville?.Appearance) {
        appMgr.setTheme(ville.theme.ville.Appearance);
      }

      const materializeNode = (item) => {
        if (!item) return null;
        const isWidget = typeof item.getContentElement === "function";
        const widget = isWidget ? item : item._qxObject || item.__widget || null;

        if (isWidget && typeof item.syncAppearance === "function") {
          item.syncAppearance();
        }

        const el = isWidget ? item.getContentElement() : item;
        if (!el) return null;

        // If already a ville.native.Element, sync directly
        if (typeof el._syncNativeView === "function") {
          return el.serializeNativeTree();
        }

        // Convert buffered ville.html.Element / Input / Text node into NativeScript View node
        const tag = String(el.getNodeName ? el.getNodeName() : "div").toLowerCase();
        if (tag === "#text") {
          return {
            viewType: "__text__",
            text: typeof el.getText === "function" ? el.getText() : ""
          };
        }

        const attrs = Object.assign(
          {},
          typeof el.getAllAttributes === "function" ? el.getAllAttributes() || {} : {}
        );
        const styles = Object.assign(
          {},
          typeof el.getAllStyles === "function" ? el.getAllStyles() || {} : {}
        );
        const classStr = String(attrs.class || "").trim();
        const classMap = {};
        if (classStr) {
          for (const c of classStr.split(/\s+/)) {
            if (c) classMap[c] = true;
          }
        }
        if (widget && widget.classname) {
          const cn = widget.classname.toLowerCase();
          if (cn.includes("vstack") || cn.includes("vbox")) classMap["ville-vstack"] = true;
          if (cn.includes("hgroup") || cn.includes("hbox")) classMap["ville-hgroup"] = true;
          if (cn.includes("grid")) classMap["ville-grid"] = true;
          if (cn.includes("dock")) classMap["ville-dock"] = true;
          if (cn.includes("canvas")) classMap["ville-canvas"] = true;
          if (cn.includes("scroll")) classMap["ville-scroll"] = true;
          if (cn.includes("switch")) classMap["ville-switch"] = true;
          if (cn.includes("tabview")) classMap["ville-tabview"] = true;
        }

        const viewType = ville.native.Element.resolveNativeViewType(
          tag,
          classMap,
          attrs,
          styles
        );

        const rawChildren =
          (typeof el.getChildren === "function" && el.getChildren()) || [];
        const childNodes = [];
        const textParts = [];

        // Also walk widget children if not yet attached in el._children
        const widgetChildren =
          isWidget && typeof item._getChildren === "function"
            ? item._getChildren()
            : [];

        const combinedChildren =
          rawChildren.length > 0 ? rawChildren : widgetChildren;

        for (let i = 0; i < combinedChildren.length; i++) {
          const c = materializeNode(combinedChildren[i]);
          if (!c) continue;
          if (c.viewType === "__text__") {
            if (c.text) textParts.push(c.text);
          } else {
            childNodes.push(c);
          }
        }

        let resolvedText = textParts.join("");
        if (!resolvedText && widget) {
          if (typeof widget.getLabel === "function" && widget.getLabel()) {
            resolvedText = String(widget.getLabel());
          } else if (typeof widget.getText === "function" && widget.getText()) {
            resolvedText = String(widget.getText());
          } else if (
            typeof widget.getValue === "function" &&
            typeof widget.getValue() === "string"
          ) {
            resolvedText = widget.getValue();
          }
        }
        if (!resolvedText && typeof el.getValue === "function" && el.getValue()) {
          resolvedText = String(el.getValue());
        }

        const isEnabled =
          widget && typeof widget.getEnabled === "function"
            ? Boolean(widget.getEnabled())
            : !("disabled" in attrs) && attrs["aria-disabled"] !== "true";

        const visProp =
          widget && typeof widget.getVisibility === "function"
            ? widget.getVisibility()
            : "visible";
        const visibility =
          visProp === "excluded" || styles.display === "none"
            ? "collapse"
            : visProp === "hidden" || styles.visibility === "hidden"
            ? "hidden"
            : "visible";

        const node = {
          viewType,
          widgetClass: widget ? widget.classname : null,
          className: Object.keys(classMap).join(" "),
          id: attrs.id || (widget && typeof widget.getDomId === "function" ? widget.getDomId() : null),
          isEnabled,
          visibility,
          style: styles,
          children: childNodes
        };

        if (viewType === "FlexboxLayout") {
          node.flexDirection =
            styles["flex-direction"] ||
            (classMap["ville-vstack"] ? "column" : "row");
        }
        if (
          viewType === "Button" ||
          viewType === "Label" ||
          viewType === "TextField" ||
          viewType === "TextView"
        ) {
          node.text = resolvedText;
        }
        if (viewType === "TextField" || viewType === "TextView") {
          node.hint =
            attrs.placeholder ||
            (widget && typeof widget.getPlaceholder === "function"
              ? widget.getPlaceholder() || ""
              : "");
          if (
            String(attrs.type || "").toLowerCase() === "password" ||
            (widget && widget.classname === "ville.ui.form.PasswordField")
          ) {
            node.secure = true;
          }
        }
        if (viewType === "Switch") {
          node.text = resolvedText;
          node.checked =
            widget && typeof widget.getValue === "function"
              ? Boolean(widget.getValue())
              : Boolean(attrs.checked);
        }
        if (viewType === "Slider" || viewType === "Progress") {
          node.value =
            widget && typeof widget.getValue === "function"
              ? Number(widget.getValue() || 0)
              : Number(attrs.value || 0);
          node.maxValue =
            widget && typeof widget.getMaximum === "function"
              ? Number(widget.getMaximum() || 100)
              : Number(attrs.max || 100);
        }
        if (viewType === "Image") {
          node.src =
            attrs.src ||
            (widget && typeof widget.getSource === "function"
              ? widget.getSource() || ""
              : "");
        }

        return node;
      };

      return materializeNode(root);
    }
  },

  /**
   * @param {string} [tagName="div"] Semantic HTML tag name requested by the widget.
   */
  construct(tagName = "div") {
    super();
    this.__tagName = String(tagName || "div").toLowerCase();
    this.__classes = {};
    this.__styles = {};
    this.__attributes = {};
    this.__children = [];
    this.__listeners = {};
    this.__text = "";
    this.__markup = "";
    this.__nativeView = null;
    this.__widget = null;
    this.__parent = null;
    this.__queueDirty();
  },

  members: {
    /** @type {string} @private */
    __tagName: "div",

    /** @type {Object<string, boolean>} @private */
    __classes: null,

    /** @type {Object<string, *>} @private */
    __styles: null,

    /** @type {Object<string, *>} @private */
    __attributes: null,

    /** @type {ville.native.Element[]} @private */
    __children: null,

    /** @type {Object<string, Array<{fn: Function, self: Object, capture: boolean}>>} @private */
    __listeners: null,

    /** @type {string} @private */
    __text: "",

    /** @type {string} @private */
    __markup: "",

    /** @type {Object|null} @private */
    __nativeView: null,

    /** @type {ville.ui.core.Widget|null} @private */
    __widget: null,

    /** @type {ville.native.Element|null} @private */
    __parent: null,

    /** @type {boolean} @private */
    __dirty: false,

    /**
     * Marks this element for synchronization on the next `flush()`.
     *
     * @private
     */
    __queueDirty() {
      if (!this.__dirty) {
        this.__dirty = true;
        ville.native.Element.__dirtyQueue.push(this);
      }
    },

    /**
     * Connects the owning `ville.ui.core.Widget` instance.
     *
     * @param {ville.ui.core.Widget} widget Owning widget.
     */
    connectObject(widget) {
      this.__widget = widget;
    },

    /**
     * Disconnects the owning `ville.ui.core.Widget` instance.
     */
    disconnectObject() {
      this.__widget = null;
    },

    /**
     * Returns the connected `ville.ui.core.Widget` instance.
     *
     * @returns {ville.ui.core.Widget|null}
     */
    getWidget() {
      return this.__widget;
    },

    /**
     * Returns the underlying semantic tag name.
     *
     * @returns {string}
     */
    getNodeName() {
      return this.__tagName;
    },

    /**
     * Returns the resolved `@nativescript/core` View class name (`"Button"`, `"FlexboxLayout"`, etc.).
     *
     * @returns {string}
     */
    getNativeViewType() {
      return ville.native.Element.resolveNativeViewType(
        this.__tagName,
        this.__classes,
        this.__attributes,
        this.__styles
      );
    },

    // --- Class Management ---

    addClass(cls) {
      if (!cls) return this;
      const parts = String(cls).trim().split(/\s+/);
      for (let i = 0; i < parts.length; i++) {
        if (parts[i]) {
          this.__classes[parts[i]] = true;
        }
      }
      this.__queueDirty();
      return this;
    },

    removeClass(cls) {
      if (!cls) return this;
      const parts = String(cls).trim().split(/\s+/);
      for (let i = 0; i < parts.length; i++) {
        if (parts[i]) {
          delete this.__classes[parts[i]];
        }
      }
      this.__queueDirty();
      return this;
    },

    hasClass(cls) {
      return Boolean(cls && this.__classes[cls]);
    },

    getClassName() {
      return Object.keys(this.__classes).join(" ");
    },

    // --- Style Management ---

    setStyle(key, value) {
      if (!key) return this;
      if (value === null || value === undefined || value === "") {
        delete this.__styles[key];
      } else {
        this.__styles[key] = value;
      }
      this.__queueDirty();
      return this;
    },

    setStyles(map) {
      if (!map) return this;
      for (const key in map) {
        this.setStyle(key, map[key]);
      }
      return this;
    },

    removeStyle(key) {
      if (key && key in this.__styles) {
        delete this.__styles[key];
        this.__queueDirty();
      }
      return this;
    },

    getStyle(key) {
      return this.__styles[key] ?? null;
    },

    getAllStyles() {
      return Object.assign({}, this.__styles);
    },

    // --- Attribute & Value Management ---

    setAttribute(key, value) {
      if (!key) return this;
      if (value === null || value === undefined || value === false) {
        delete this.__attributes[key];
      } else {
        this.__attributes[key] = value;
        if (key === "class") {
          this.__classes = {};
          this.addClass(String(value));
        } else if (key === "value" && this.__tagName !== "input") {
          this.__text = String(value);
        }
      }
      this.__queueDirty();
      return this;
    },

    setAttributes(map) {
      if (!map) return this;
      for (const key in map) {
        this.setAttribute(key, map[key]);
      }
      return this;
    },

    removeAttribute(key) {
      if (key && key in this.__attributes) {
        delete this.__attributes[key];
        this.__queueDirty();
      }
      return this;
    },

    getAttribute(key) {
      return this.__attributes[key] ?? null;
    },

    setValue(val) {
      this.__attributes.value = val;
      this.__text = val !== null && val !== undefined ? String(val) : "";
      this.__queueDirty();
      return this;
    },

    getValue() {
      if ("value" in this.__attributes) {
        return this.__attributes.value;
      }
      return this.__text;
    },

    setText(text) {
      this.__text = text !== null && text !== undefined ? String(text) : "";
      this.__queueDirty();
      return this;
    },

    getText() {
      if (this.__text) return this.__text;
      // Also aggregate child text nodes (such as ville.html.Text inside AbstractButton or Title)
      const parts = [];
      for (let i = 0; i < this.__children.length; i++) {
        const c = this.__children[i];
        if (c && typeof c.getText === "function") {
          const t = c.getText();
          if (t) parts.push(t);
        }
      }
      return parts.join("");
    },

    setHtml(html) {
      this.__markup = html ? String(html) : "";
      this.__queueDirty();
      return this;
    },

    getHtml() {
      return this.__markup;
    },

    useMarkup(markup) {
      this.__markup = markup ? String(markup) : "";
      this.__queueDirty();
      return this;
    },

    useElement(nativeView) {
      this.__nativeView = nativeView;
      this._syncNativeView();
      return this;
    },

    // --- Hierarchy Management ---

    add(childEl) {
      if (!childEl) return this;
      if (this.__children.indexOf(childEl) === -1) {
        this.__children.push(childEl);
        if (typeof childEl === "object") {
          childEl.__parent = this;
        }
      }
      this.__queueDirty();
      return this;
    },

    addAt(childEl, index) {
      if (!childEl) return this;
      const existing = this.__children.indexOf(childEl);
      if (existing !== -1) {
        this.__children.splice(existing, 1);
      }
      this.__children.splice(index, 0, childEl);
      if (typeof childEl === "object") {
        childEl.__parent = this;
      }
      this.__queueDirty();
      return this;
    },

    remove(childEl) {
      const idx = this.__children.indexOf(childEl);
      if (idx !== -1) {
        this.__children.splice(idx, 1);
        if (childEl && typeof childEl === "object") {
          childEl.__parent = null;
        }
        this.__queueDirty();
      }
      return this;
    },

    removeAll() {
      for (let i = 0; i < this.__children.length; i++) {
        if (this.__children[i]) {
          this.__children[i].__parent = null;
        }
      }
      this.__children = [];
      this.__queueDirty();
      return this;
    },

    getChildren() {
      return this.__children.slice();
    },

    // --- Event Management (`"click"` -> NativeScript `"tap"`, `"input"` -> `"textChange"`) ---

    addListener(type, listener, self, capture = false) {
      const normalizedType = type === "click" ? "tap" : type;
      if (!this.__listeners[normalizedType]) {
        this.__listeners[normalizedType] = [];
      }
      const entry = { fn: listener, self: self || null, capture: Boolean(capture), rawType: type };
      this.__listeners[normalizedType].push(entry);
      return entry;
    },

    removeListener(type, listener, self) {
      const normalizedType = type === "click" ? "tap" : type;
      const list = this.__listeners[normalizedType];
      if (!list) return false;
      for (let i = 0; i < list.length; i++) {
        if (list[i].fn === listener && list[i].self === (self || null)) {
          list.splice(i, 1);
          return true;
        }
      }
      return false;
    },

    hasListener(type) {
      const normalizedType = type === "click" ? "tap" : type;
      return Boolean(
        this.__listeners[normalizedType] &&
          this.__listeners[normalizedType].length > 0
      );
    },

    /**
     * Dispatches a NativeScript or simulated event (`"tap"`, `"click"`, `"change"`, `"input"`).
     *
     * @param {string} type Event name (`"tap"` or `"click"`).
     * @param {Object} [eventPayload] Optional event data.
     */
    emitNativeEvent(type, eventPayload = {}) {
      const normalizedType = type === "click" ? "tap" : type;
      const list = (this.__listeners[normalizedType] || []).slice();
      const wrappedEvent = Object.assign(
        {
          type: normalizedType,
          target: this.__nativeView || this,
          currentTarget: this.__nativeView || this,
          getNativeEvent() {
            return eventPayload;
          },
          getTarget() {
            return this.target;
          },
          getCurrentTarget() {
            return this.currentTarget;
          },
          preventDefault() {},
          stopPropagation() {},
          stop() {}
        },
        eventPayload
      );

      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        item.fn.call(item.self || this.__widget || this, wrappedEvent);
      }
    },

    // --- Materialization & Serialization ---

    flush() {
      this._syncNativeView();
      return this;
    },

    /**
     * Synchronizes this element and its children into a real `@nativescript/core`
     * `View` instance (or headless `VilleNativeViewNode`).
     *
     * @returns {Object} Materialized NativeScript View object.
     * @protected
     */
    _syncNativeView() {
      this.__dirty = false;
      const viewType = this.getNativeViewType();
      const nsCore = ville.native.Element.__nsCore;

      if (!this.__nativeView || this.__nativeView.__viewType !== viewType) {
        if (nsCore && typeof nsCore[viewType] === "function") {
          this.__nativeView = new nsCore[viewType]();
          this.__nativeView.__viewType = viewType;
        } else {
          this.__nativeView = {
            __isVilleNativeView: true,
            __viewType: viewType,
            viewType,
            style: {},
            children: []
          };
        }
      }

      const view = this.__nativeView;
      view.$$qxObject = this.__widget;
      view.className = this.getClassName();
      view.id = this.__attributes.id || null;
      view.isEnabled = !("disabled" in this.__attributes) && this.__attributes["aria-disabled"] !== "true";
      view.visibility =
        this.__styles.display === "none"
          ? "collapse"
          : this.__styles.visibility === "hidden"
          ? "hidden"
          : "visible";

      // Sync CSS flex/layout & visual inline styles
      view.style = Object.assign({}, this.__styles);
      if (viewType === "FlexboxLayout") {
        view.flexDirection =
          this.__styles["flex-direction"] ||
          (this.getClassName().includes("vstack") || this.getClassName().includes("vbox")
            ? "column"
            : "row");
      }

      // Sync widget-specific NativeScript properties
      const resolvedText = this.getText();
      if (
        viewType === "Button" ||
        viewType === "Label" ||
        viewType === "TextField" ||
        viewType === "TextView"
      ) {
        view.text =
          resolvedText ||
          (this.__attributes.value !== undefined ? String(this.__attributes.value) : "");
      }
      if (viewType === "TextField" || viewType === "TextView") {
        view.hint = this.__attributes.placeholder || "";
        if (String(this.__attributes.type || "").toLowerCase() === "password") {
          view.secure = true;
        }
      }
      if (viewType === "Switch") {
        const w = this.__widget;
        view.checked =
          w && typeof w.getValue === "function"
            ? Boolean(w.getValue())
            : Boolean(this.__attributes.checked);
      }
      if (viewType === "Slider" || viewType === "Progress") {
        const w = this.__widget;
        view.value =
          w && typeof w.getValue === "function"
            ? Number(w.getValue() || 0)
            : Number(this.__attributes.value || 0);
        view.maxValue = Number(this.__attributes.max || 100);
      }
      if (viewType === "Image") {
        view.src = this.__attributes.src || "";
      }

      // Recursively materialize child views
      const childViews = [];
      for (let i = 0; i < this.__children.length; i++) {
        const child = this.__children[i];
        if (!child) continue;
        if (typeof child._syncNativeView === "function") {
          const cv = child._syncNativeView();
          // Skip internal text-only helper spans inside Button/Label once text is hoisted
          if (
            (viewType === "Button" || viewType === "Label") &&
            cv.viewType === "Label" &&
            !cv.className
          ) {
            continue;
          }
          childViews.push(cv);
        }
      }
      view.children = childViews;

      return view;
    },

    /**
     * Compatibility getter matching `ville.html.Element#getDomElement()`.
     *
     * @returns {Object} The materialized NativeScript View instance.
     */
    getDomElement() {
      if (!this.__nativeView || this.__dirty) {
        this._syncNativeView();
      }
      return this.__nativeView;
    },

    /**
     * Explicit getter for the materialized `@nativescript/core` `View` instance.
     *
     * @returns {Object}
     */
    getNativeView() {
      return this.getDomElement();
    },

    /**
     * Serializes the materialized NativeScript `View` hierarchy into a clean JSON
     * tree for inspection, snapshot testing, or `@villeui/agent-ui` transport.
     *
     * @returns {Object}
     */
    serializeNativeTree() {
      const view = this.getNativeView();
      const serializeNode = (v) => ({
        viewType: v.viewType || v.__viewType,
        widgetClass: v.$$qxObject ? v.$$qxObject.classname : null,
        className: v.className || "",
        text: v.text,
        hint: v.hint,
        checked: v.checked,
        value: v.value,
        isEnabled: v.isEnabled,
        visibility: v.visibility,
        flexDirection: v.flexDirection,
        style: v.style || {},
        children: (v.children || []).map(serializeNode)
      });
      return serializeNode(view);
    }
  },

  destruct() {
    this.__widget = null;
    this.__parent = null;
    this.__children = null;
    this.__listeners = null;
    this.__nativeView = null;
  }
});
