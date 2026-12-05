/**
 * First-Class Client-Side Router (`ville.core.Router` — `STRAT-EXC-02`).
 *
 * Uses the W3C **Navigation API** (`window.navigation`, Baseline 2026 Approved Exception)
 * as its primary routing engine when `ville.core.Environment.get("webapi.navigation")`
 * is `true`, and automatically falls back to the HTML5 **History API**
 * (`history.pushState` / `replaceState` + `popstate` / `hashchange` + delegated `<a href>`
 * click interception) when `false`.
 *
 * Key capabilities:
 *  - Clean pathname URLs (`mode: "path"` by default — zero `#` pound sign) with
 *    automatic application base-path detection (`basePath` resolved from `window.qx.$$appRoot`
 *    or `window.location.pathname`), so URLs look like `/villeuiapp/dashboard` or
 *    `/ranges/chisos-mountains`.
 *  - Dynamic route pattern matching (`"/ranges/:id"`, `"/settings/:tab"`) powered by
 *    native `URLPattern` (when available) or fast parameter regex extraction.
 *  - Automatic `AbortSignal` propagation (`NavigateEvent.signal` in the Navigation API,
 *    or a per-transition `AbortController` in the History API fallback) so in-flight
 *    async route handlers cancel cleanly when the user navigates again.
 *  - Reactive `path`, `routeName`, and `engine` (`"navigation"` vs. `"history"`)
 *    properties for 1-line Ville UI data binding (`router.bind("path", ...)`).
 *
 * @ignore(URLPattern)
 * @ignore(AbortController)
 */
qx.Class.define("ville.core.Router", {
  type: "singleton",
  extend: qx.core.Object,

  construct() {
    super();
    this.__routes = [];
    this.__started = false;
    this.__suppressInternalNavigate = false;
  },

  events: {
    /**
     * Fired whenever a route matches and activates.
     * Event data: `{ name, path, params, query, state, signal, engine, navigationType }`
     */
    changeRoute: "qx.event.type.Data"
  },

  properties: {
    /**
     * URL routing mode:
     * - `"path"` (default): Uses clean pathname URLs (`/welcome`, `/dashboard`,
     *   `/ranges/chisos-mountains`) automatically prefixed with `basePath`.
     * - `"hash"`: Legacy hash fragment routing (`#/path`).
     */
    mode: {
      check: ["path", "hash"],
      init: "path"
    },

    /**
     * Optional application mount base pathname (e.g., `"/villeuiapp"` or `""` at root).
     * When `null`, `start()` automatically detects the base path from `window.qx.$$appRoot`
     * or `window.location.pathname`.
     */
    basePath: {
      check: "String",
      nullable: true,
      init: null
    },

    /**
     * Current normalized route path (e.g., `"/dashboard"`, `"/ranges/davis-mountains"`).
     */
    path: {
      check: "String",
      init: "/",
      event: "changePath"
    },

    /**
     * Currently active named route identifier (e.g., `"dashboard"`, `"range-detail"`).
     */
    routeName: {
      check: "String",
      nullable: true,
      init: null,
      event: "changeRouteName"
    },

    /**
     * Active underlying browser routing engine (`"navigation"` or `"history"`).
     */
    engine: {
      check: ["navigation", "history"],
      init: "history",
      event: "changeEngine"
    }
  },

  members: {
    /** @type {Array<{ pattern: string, name: string, handler: Function|null, regex: RegExp, keys: string[], urlPattern: Object|null }>} @private */
    __routes: null,

    /** @type {boolean} @private */
    __started: false,

    /** @type {boolean} @private */
    __suppressInternalNavigate: false,

    /** @type {AbortController|null} @private */
    __fallbackAbortController: null,

    /** @type {Function|null} @private */
    __boundOnNavigate: null,

    /** @type {Function|null} @private */
    __boundOnPopState: null,

    /** @type {Function|null} @private */
    __boundOnClick: null,

    /**
     * Registers a route pattern (`"/ranges/:id"`) with a logical route name and optional callback.
     *
     * @param {string} pattern Route pattern starting with `"/"` (supports `:param` segments).
     * @param {string} name Logical route name (e.g., `"range-detail"`).
     * @param {Function} [handler] Optional route activation callback `(ctx) => void | Promise<void>`.
     * @returns {this} This router instance for chaining.
     */
    addRoute(pattern, name, handler = null) {
      const normalized = this._normalizePath(pattern);
      const keys = [];
      const regexStr =
        "^" +
        normalized
          .replace(/\/+$/, "")
          .replace(/:([A-Za-z0-9_]+)/g, (_, key) => {
            keys.push(key);
            return "([^/]+)";
          }) +
        "/?$";
      const regex = new RegExp(normalized === "/" ? "^/?$" : regexStr);

      let urlPattern = null;
      if (
        ville.core.Environment.get("webapi.urlPattern") &&
        typeof URLPattern === "function"
      ) {
        try {
          urlPattern = new URLPattern({ pathname: normalized });
        } catch (_) {
          urlPattern = null;
        }
      }

      this.__routes.push({
        pattern: normalized,
        name,
        handler,
        regex,
        keys,
        urlPattern
      });
      return this;
    },

    /**
     * Starts listening to browser navigation events using the W3C Navigation API
     * when `ville.core.Environment.get("webapi.navigation")` is `true`, or the
     * History API (`popstate` / `hashchange` + link click delegation) when `false`.
     *
     * @param {string} [defaultPath="/welcome"] Default path if current URL has no route.
     * @returns {this}
     */
    start(defaultPath = "/welcome") {
      this.stop();

      const useNavigationApi = Boolean(
        ville.core.Environment.get("webapi.navigation") &&
          typeof window !== "undefined" &&
          window.navigation &&
          typeof window.navigation.addEventListener === "function"
      );

      this.setEngine(useNavigationApi ? "navigation" : "history");
      this.__started = true;

      if (typeof window !== "undefined" && this.getBasePath() === null) {
        this.setBasePath(this._detectBasePath());
      }

      if (typeof window !== "undefined" && this.getMode() === "path") {
        this._ensureDocumentBaseTag();
      }

      if (typeof window === "undefined") {
        this._resolveAndDispatch(defaultPath, null, "init");
        return this;
      }

      if (useNavigationApi) {
        this.__boundOnNavigate = (navEvent) => {
          if (this.__suppressInternalNavigate) {
            return;
          }
          if (
            navEvent.canIntercept === false ||
            navEvent.downloadRequest !== null ||
            navEvent.formData !== null
          ) {
            return;
          }

          const destUrl = new URL(navEvent.destination.url);
          const extractedPath = this._extractRoutePathFromUrl(destUrl);
          const matched = this._matchRoute(extractedPath);
          if (!matched) {
            return;
          }

          const state =
            navEvent.destination && typeof navEvent.destination.getState === "function"
              ? navEvent.destination.getState()
              : null;
          const navType = navEvent.navigationType || "push";

          if (typeof navEvent.intercept === "function" && !navEvent.hashChange) {
            navEvent.intercept({
              focusReset: "manual",
              scroll: "manual",
              handler: () => {
                try {
                  return this._activateMatch(
                    matched,
                    extractedPath,
                    destUrl.searchParams,
                    state,
                    navEvent.signal || null,
                    navType
                  );
                } catch (err) {
                  if (typeof console !== "undefined" && console.error) {
                    console.error("[ville.core.Router] Route handler error:", err);
                  }
                  throw err;
                }
              }
            });
          } else {
            this._activateMatch(
              matched,
              extractedPath,
              destUrl.searchParams,
              state,
              navEvent.signal || null,
              navType
            );
          }
        };
        window.navigation.addEventListener("navigate", this.__boundOnNavigate);
      } else {
        // Fallback Tier 2: HTML5 History API (`popstate` + `hashchange` + delegated `<a href>` click)
        this.__boundOnPopState = () => {
          if (this.__suppressInternalNavigate) {
            return;
          }
          const currentPath = this._getCurrentLocationPath();
          this._resolveAndDispatch(
            currentPath || defaultPath,
            window.history ? window.history.state : null,
            "traverse"
          );
        };
        window.addEventListener("popstate", this.__boundOnPopState);
        window.addEventListener("hashchange", this.__boundOnPopState);

        this.__boundOnClick = (e) => {
          if (
            e.defaultPrevented ||
            e.button !== 0 ||
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey
          ) {
            return;
          }
          const target = e.target && typeof e.target.closest === "function"
            ? e.target.closest("a[href]")
            : null;
          if (!target || target.target || target.hasAttribute("download")) {
            return;
          }
          const rawHref = target.getAttribute("href") || "";
          if (rawHref.startsWith("#/")) {
            e.preventDefault();
            this.navigate(rawHref.slice(1));
          } else if (this.getMode() === "path" && rawHref.startsWith("/")) {
            e.preventDefault();
            this.navigate(this._stripBasePath(rawHref));
          }
        };
        if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
          document.addEventListener("click", this.__boundOnClick);
        }
      }

      // Resolve initial URL on startup
      const initialPath = this._getCurrentLocationPath();
      const targetInitial =
        initialPath && initialPath !== "/" && this._matchRoute(initialPath)
          ? initialPath
          : defaultPath;

      this.navigate(targetInitial, { replace: true });
      return this;
    },

    /**
     * Stops router event listeners and aborts any in-flight fallback transition.
     */
    stop() {
      if (typeof window !== "undefined") {
        if (this.__boundOnNavigate && window.navigation) {
          window.navigation.removeEventListener("navigate", this.__boundOnNavigate);
        }
        if (this.__boundOnPopState) {
          window.removeEventListener("popstate", this.__boundOnPopState);
          window.removeEventListener("hashchange", this.__boundOnPopState);
        }
      }
      if (
        this.__boundOnClick &&
        typeof document !== "undefined" &&
        typeof document.removeEventListener === "function"
      ) {
        document.removeEventListener("click", this.__boundOnClick);
      }
      this.__boundOnNavigate = null;
      this.__boundOnPopState = null;
      this.__boundOnClick = null;
      this.__started = false;
    },

    /**
     * Programmatically navigates to `path` (e.g., `"/dashboard"`, `"/ranges/chisos-mountains"`).
     * Uses `window.navigation.navigate()` when the Navigation API is active, or
     * `window.history.pushState` / `replaceState` in the History API fallback.
     *
     * @param {string} path Route path starting with `"/"`.
     * @param {{ replace?: boolean, state?: any }} [options={}] Navigation options.
     */
    navigate(path, options = {}) {
      const normalized = this._normalizePath(path);
      const replace = Boolean(options.replace);
      const state = options.state !== undefined ? options.state : null;

      if (normalized === this.getPath() && !replace && this.getRouteName() !== null) {
        return;
      }

      const browserUrl = this._toBrowserUrl(normalized);

      const useNavigationApi =
        this.getEngine() === "navigation" &&
        Boolean(ville.core.Environment.get("webapi.navigation")) &&
        typeof window !== "undefined" &&
        window.navigation &&
        typeof window.navigation.navigate === "function";

      if (useNavigationApi) {
        try {
          window.navigation.navigate(browserUrl, {
            state,
            history: replace ? "replace" : "push"
          });
          return;
        } catch (_) {
          // Fall through to History API if browser rejects relative URL
        }
      }

      if (typeof window !== "undefined" && window.history) {
        this.__suppressInternalNavigate = true;
        try {
          if (replace && typeof window.history.replaceState === "function") {
            window.history.replaceState(state, "", browserUrl);
          } else if (typeof window.history.pushState === "function") {
            window.history.pushState(state, "", browserUrl);
          }
        } finally {
          this.__suppressInternalNavigate = false;
        }
      }

      this._resolveAndDispatch(normalized, state, replace ? "replace" : "push");
    },

    /**
     * Navigates back one entry in the session history stack.
     */
    back() {
      if (typeof window === "undefined") return;
      if (
        this.getEngine() === "navigation" &&
        window.navigation &&
        window.navigation.canGoBack &&
        typeof window.navigation.back === "function"
      ) {
        window.navigation.back();
      } else if (window.history && typeof window.history.back === "function") {
        window.history.back();
      }
    },

    /**
     * Navigates forward one entry in the session history stack.
     */
    forward() {
      if (typeof window === "undefined") return;
      if (
        this.getEngine() === "navigation" &&
        window.navigation &&
        window.navigation.canGoForward &&
        typeof window.navigation.forward === "function"
      ) {
        window.navigation.forward();
      } else if (window.history && typeof window.history.forward === "function") {
        window.history.forward();
      }
    },

    /**
     * Ensures a `<base href="...">` element is present in `document.head` when
     * `mode === "path"` and normalizes relative `<link href="../resource/...">` tags
     * to absolute URLs anchored to `window.qx.$$appRoot`.
     *
     * @protected
     */
    _ensureDocumentBaseTag() {
      if (
        typeof document === "undefined" ||
        !document.head ||
        typeof document.querySelector !== "function"
      ) {
        return;
      }
      const baseHref =
        typeof window !== "undefined" &&
        window.qx &&
        typeof window.qx.$$appRoot === "string" &&
        window.qx.$$appRoot
          ? window.qx.$$appRoot
          : `${(this.getBasePath() || "").replace(/\/+$/, "")}/`;

      let baseEl = document.querySelector("base");
      if (!baseEl && typeof document.createElement === "function") {
        baseEl = document.createElement("base");
        document.head.insertBefore(baseEl, document.head.firstChild || null);
      }
      if (baseEl) {
        baseEl.setAttribute("href", baseHref);
      }
      if (typeof document.querySelectorAll === "function" && baseHref) {
        const links = document.querySelectorAll("link[href]");
        for (let i = 0; i < links.length; i++) {
          const rawHref = links[i].getAttribute("href") || "";
          if (rawHref.startsWith("../resource/")) {
            try {
              const absUrl = new URL(rawHref, baseHref).href;
              links[i].setAttribute("href", absUrl);
            } catch (_) {
              // Ignore malformed URLs
            }
          }
        }
      }
    },

    /**
     * Automatically detects the application mount base pathname (e.g. `"/villeuiapp"`
     * or `"/compiled/source/villeuiapp"` or `""`) from `window.qx.$$appRoot` or
     * `window.location.pathname`.
     *
     * @returns {string}
     * @protected
     */
    _detectBasePath() {
      if (typeof window === "undefined") {
        return "";
      }
      if (window.qx && typeof window.qx.$$appRoot === "string" && window.qx.$$appRoot) {
        try {
          const origin =
            (window.location && window.location.origin) || "http://localhost";
          const appRootUrl = new URL(window.qx.$$appRoot, origin);
          return appRootUrl.pathname.replace(/\/+$/, "");
        } catch (_) {
          // Fall through to location.pathname detection
        }
      }
      const rawPathname =
        (window.location && window.location.pathname) || "/";
      return rawPathname
        .replace(/\/index\.html$/i, "")
        .replace(/\/+$/, "");
    },

    /**
     * Converts a logical route path (`"/dashboard"`) to a full browser URL path
     * (`"/villeuiapp/dashboard"` in `"path"` mode, or `"#/dashboard"` in `"hash"` mode).
     *
     * @param {string} normalizedPath
     * @returns {string}
     * @protected
     */
    _toBrowserUrl(normalizedPath) {
      if (this.getMode() === "hash") {
        return `#${normalizedPath}`;
      }
      const base = (this.getBasePath() || "").replace(/\/+$/, "");
      if (normalizedPath === "/") {
        return base || "/";
      }
      return `${base}${normalizedPath}`;
    },

    /**
     * Strips the configured `basePath` and any trailing `/index.html` from a browser pathname.
     *
     * @param {string} pathname
     * @returns {string}
     * @protected
     */
    _stripBasePath(pathname) {
      let clean = (pathname || "/").replace(/\/index\.html$/i, "");
      const base = (this.getBasePath() || "").replace(/\/+$/, "");
      if (base && clean.startsWith(base)) {
        clean = clean.slice(base.length) || "/";
      }
      return this._normalizePath(clean);
    },

    /**
     * Normalizes a route path to always begin with `"/"`.
     *
     * @param {string} rawPath
     * @returns {string}
     * @protected
     */
    _normalizePath(rawPath) {
      if (!rawPath) return "/";
      let p = String(rawPath).trim();
      if (p.startsWith("#")) p = p.slice(1);
      if (!p.startsWith("/")) p = "/" + p;
      if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
      return p;
    },

    /**
     * Extracts the logical route path from a full `URL` object based on `this.getMode()`.
     *
     * @param {URL} urlObj
     * @returns {string}
     * @protected
     */
    _extractRoutePathFromUrl(urlObj) {
      if (this.getMode() === "hash") {
        const hash = urlObj.hash || "";
        return this._normalizePath(hash ? hash.slice(1) : "/");
      }
      return this._stripBasePath(urlObj.pathname || "/");
    },

    /**
     * Reads the current route path from `window.location`.
     *
     * @returns {string}
     * @protected
     */
    _getCurrentLocationPath() {
      if (typeof window === "undefined" || !window.location) {
        return "/";
      }
      if (this.getMode() === "hash") {
        const h = window.location.hash || "";
        return h ? this._normalizePath(h.slice(1)) : "/";
      }
      return this._stripBasePath(window.location.pathname || "/");
    },

    /**
     * Matches a normalized path against registered routes.
     *
     * @param {string} path
     * @returns {{ route: Object, params: Object<string, string> }|null}
     * @protected
     */
    _matchRoute(path) {
      const cleanPath = path.split("?")[0];
      for (let i = 0; i < this.__routes.length; i++) {
        const r = this.__routes[i];
        if (r.urlPattern) {
          const patMatch = r.urlPattern.exec({ pathname: cleanPath });
          if (patMatch && patMatch.pathname && patMatch.pathname.groups) {
            const params = {};
            const groups = patMatch.pathname.groups;
            for (const key of Object.keys(groups)) {
              params[key] = decodeURIComponent(groups[key] || "");
            }
            return { route: r, params };
          }
        }
        const m = r.regex.exec(cleanPath);
        if (m) {
          const params = {};
          for (let k = 0; k < r.keys.length; k++) {
            params[r.keys[k]] = decodeURIComponent(m[k + 1] || "");
          }
          return { route: r, params };
        }
      }
      return null;
    },

    /**
     * Resolves `path` and dispatches the matched route in History API fallback mode.
     *
     * @param {string} path
     * @param {*} state
     * @param {string} navigationType
     * @protected
     */
    _resolveAndDispatch(path, state, navigationType) {
      const matched = this._matchRoute(path);
      if (!matched) return;

      if (this.__fallbackAbortController) {
        this.__fallbackAbortController.abort();
      }
      this.__fallbackAbortController =
        typeof AbortController !== "undefined" ? new AbortController() : null;
      const signal = this.__fallbackAbortController
        ? this.__fallbackAbortController.signal
        : null;

      this._activateMatch(matched, path, null, state, signal, navigationType);
    },

    /**
     * Updates router properties and fires `changeRoute` and the route's handler.
     *
     * @param {{ route: Object, params: Object<string, string> }} matched
     * @param {string} path
     * @param {URLSearchParams|null} searchParams
     * @param {*} state
     * @param {AbortSignal|null} signal
     * @param {string} navigationType
     * @protected
     */
    _activateMatch(matched, path, searchParams, state, signal, navigationType) {
      const { route, params } = matched;
      this.setPath(path);
      this.setRouteName(route.name);

      const ctx = {
        name: route.name,
        path,
        params,
        query: searchParams ? Object.fromEntries(searchParams.entries()) : {},
        state,
        signal,
        engine: this.getEngine(),
        navigationType
      };

      if (typeof route.handler === "function") {
        route.handler(ctx);
      }
      this.fireDataEvent("changeRoute", ctx);
    }
  },

  destruct() {
    this.stop();
    if (this.__fallbackAbortController) {
      this.__fallbackAbortController.abort();
      this.__fallbackAbortController = null;
    }
    this.__routes = null;
  }
});
