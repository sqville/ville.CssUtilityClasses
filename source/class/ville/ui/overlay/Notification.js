/**
 * Hero UI v3-Parity Top-Layer Toast Notification Manager (`ville.ui.overlay.Notification`).
 *
 * Uses the native HTML5 Popover API (`popover="manual"`) to render non-blocking
 * toast notification stacks in the browser's `#top-layer` above all `<dialog>` modals
 * and `AppShell` chrome (`STRAT-CORE-01`, `STRAT-CORE-06`):
 *  - **Zero `z-index` Wars**: `showPopover()` places each placement stack in `#top-layer`.
 *  - **Full Hero UI v3 Variant Roster**: `"default"`, `"accent"`, `"info"`, `"success"`,
 *    `"warning"`, `"danger"`, and `"loading"` (plus `Notification.promise(p, ...)` that
 *    morphs a loading spinner toast into success or danger in place).
 *  - **Hero UI 3D Stacked Deck + Smooth Expand-on-Hover (`maxVisibleToasts: 3`)**:
 *    Older toasts layer neatly behind the front toast and smoothly fan out into an
 *    expanded vertical list on hover or keyboard focus while **pausing all auto-dismiss
 *    countdown timers** until pointer leave.
 *  - **Persistent Option (`persistent: true` or `duration: 0`)**: Keeps critical or
 *    actionable toasts visible until explicitly dismissed.
 *  - **Inline Action Button (`action` / Hero UI `actionProps`)**: Renders an inline
 *    action button (e.g., `"Undo"`, `"Upgrade"`, `"View"`) next to the close button
 *    and returns `toastId` for programmatic `Notification.close(id)` / `update(id, opts)`.
 *  - **6 Placements**: `"bottom-right"` (default), `"bottom"`, `"bottom-left"`,
 *    `"top-right"`, `"top"`, `"top-left"` (plus Hero UI space-separated aliases
 *    `"bottom end"`, `"bottom start"`, `"top end"`, `"top start"`).
 *  - **100% Vector SVG Indicators (`ville.ui.icon.Default`)**: Renders crisp semantic
 *    SVG icons (`BELL`, `INFO`, `CHECK_CIRCLE`, `ALERT_TRIANGLE`, `ALERT_CIRCLE`,
 *    animated `SPINNER`, or any custom `icon` / `indicator` glyph name).
 */
qx.Class.define("ville.ui.overlay.Notification", {
  type: "singleton",
  extend: qx.core.Object,

  construct() {
    qx.core.Object.call(this);
    this.__hosts = {};
    this.__records = new Map();
    this.__queues = {};
    this.__config = {
      placement: "bottom-right",
      maxVisibleToasts: 3,
      expanded: false,
      defaultDuration: 4200
    };
  },

  statics: {
    /**
     * Updates global default toast configuration (`placement`, `maxVisibleToasts`,
     * `expanded`, `defaultDuration`).
     *
     * @param {{ placement?: string, maxVisibleToasts?: number, expanded?: boolean, defaultDuration?: number }} cfg
     */
    configure(cfg) {
      ville.ui.overlay.Notification.getInstance().setConfig(cfg);
    },

    /**
     * Displays a top-layer toast notification and returns its `toastId`.
     *
     * @param {Object|string} configOrTitle
     * @param {Object} [maybeOptions] Optional Hero UI-style second argument `Notification.show("Title", { description, variant })`.
     * @returns {string} Unique `toastId`.
     */
    show(configOrTitle, maybeOptions) {
      const opts =
        typeof configOrTitle === "string"
          ? Object.assign({ title: configOrTitle, variant: "default" }, maybeOptions || {})
          : Object.assign({}, configOrTitle || {});
      return ville.ui.overlay.Notification.getInstance().notify(opts);
    },

    default(titleOrMsg, messageOrOpts, duration) {
      return ville.ui.overlay.Notification._invokeVariant(
        "default",
        titleOrMsg,
        messageOrOpts,
        duration
      );
    },

    accent(titleOrMsg, messageOrOpts, duration) {
      return ville.ui.overlay.Notification._invokeVariant(
        "accent",
        titleOrMsg,
        messageOrOpts,
        duration
      );
    },

    info(titleOrMsg, messageOrOpts, duration) {
      return ville.ui.overlay.Notification._invokeVariant(
        "info",
        titleOrMsg,
        messageOrOpts,
        duration
      );
    },

    success(titleOrMsg, messageOrOpts, duration) {
      return ville.ui.overlay.Notification._invokeVariant(
        "success",
        titleOrMsg,
        messageOrOpts,
        duration
      );
    },

    warning(titleOrMsg, messageOrOpts, duration) {
      return ville.ui.overlay.Notification._invokeVariant(
        "warning",
        titleOrMsg,
        messageOrOpts,
        duration
      );
    },

    danger(titleOrMsg, messageOrOpts, duration) {
      return ville.ui.overlay.Notification._invokeVariant(
        "danger",
        titleOrMsg,
        messageOrOpts,
        duration
      );
    },

    loading(titleOrMsg, messageOrOpts) {
      return ville.ui.overlay.Notification._invokeVariant(
        "loading",
        titleOrMsg,
        messageOrOpts,
        0
      );
    },

    /**
     * Hero UI-style async Promise toast: immediately shows a persistent `"loading"`
     * spinner toast, then morphs it in place into `"success"` or `"danger"`.
     *
     * @template T
     * @param {Promise<T>|(() => Promise<T>)} promiseOrFactory
     * @param {{ loading?: string|Object, success?: string|((val: T) => string|Object)|Object, danger?: string|((err: any) => string|Object)|Object, placement?: string }} messages
     * @returns {Promise<T>}
     */
    promise(promiseOrFactory, messages = {}) {
      const inst = ville.ui.overlay.Notification.getInstance();
      const loadingSpec =
        typeof messages.loading === "object" && messages.loading !== null
          ? Object.assign({ variant: "loading", persistent: true }, messages.loading)
          : {
              title: String(messages.loading || "Loading..."),
              variant: "loading",
              persistent: true,
              placement: messages.placement
            };

      const id = inst.notify(loadingSpec);
      const targetPromise =
        typeof promiseOrFactory === "function"
          ? Promise.resolve().then(promiseOrFactory)
          : Promise.resolve(promiseOrFactory);

      targetPromise.then(
        (val) => {
          const raw =
            typeof messages.success === "function"
              ? messages.success(val)
              : messages.success;
          const nextOpts =
            typeof raw === "object" && raw !== null
              ? Object.assign({ variant: "success", persistent: false }, raw)
              : {
                  title: String(raw || "Completed"),
                  description: "",
                  variant: "success",
                  persistent: false
                };
          inst.update(id, nextOpts);
        },
        (err) => {
          const raw =
            typeof messages.danger === "function"
              ? messages.danger(err)
              : messages.danger;
          const nextOpts =
            typeof raw === "object" && raw !== null
              ? Object.assign({ variant: "danger", persistent: false }, raw)
              : {
                  title: String(
                    raw || (err && err.message) || "Operation failed"
                  ),
                  description: "",
                  variant: "danger",
                  persistent: false
                };
          inst.update(id, nextOpts);
        }
      );

      return targetPromise;
    },

    /**
     * Updates an existing active toast in place.
     *
     * @param {string} toastId
     * @param {Object} nextOpts
     */
    update(toastId, nextOpts) {
      ville.ui.overlay.Notification.getInstance().update(toastId, nextOpts);
    },

    /**
     * Dismisses a specific toast by `toastId`.
     *
     * @param {string} toastId
     */
    close(toastId) {
      ville.ui.overlay.Notification.getInstance().close(toastId);
    },

    /**
     * Clears all active toasts (optionally scoped to a single placement).
     *
     * @param {string} [placement]
     */
    clear(placement) {
      ville.ui.overlay.Notification.getInstance().clear(placement);
    },

    /**
     * Internal helper supporting both `(message)` and `(title, message, duration)`
     * and Hero UI `(title, { description, actionProps, persistent })` signatures.
     *
     * @private
     */
    _invokeVariant(variant, titleOrMsg, messageOrOpts, duration) {
      let opts;
      if (messageOrOpts && typeof messageOrOpts === "object") {
        opts = Object.assign({ title: titleOrMsg, variant }, messageOrOpts);
      } else if (messageOrOpts !== undefined) {
        opts = {
          title: titleOrMsg,
          message: messageOrOpts,
          variant,
          duration
        };
      } else {
        opts = { title: titleOrMsg, variant, duration };
      }
      return ville.ui.overlay.Notification.getInstance().notify(opts);
    }
  },

  members: {
    /** @type {Record<string, HTMLElement>} @private */
    __hosts: null,

    /** @type {Map<string, Object>} @private */
    __records: null,

    /** @type {Record<string, string[]>} @private */
    __queues: null,

    /** @type {Object} @private */
    __config: null,

    /** @type {number} @private */
    __seq: 0,

    /**
     * Normalizes placement aliases (including Hero UI `"bottom end"` / `"top start"`)
     * to canonical `"bottom-right"`, `"bottom"`, `"bottom-left"`, `"top-right"`, `"top"`, `"top-left"`.
     *
     * @param {string} [raw]
     * @returns {string}
     * @private
     */
    _normalizePlacement(raw) {
      const val = String(raw || this.__config.placement || "bottom-right")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-");
      const map = {
        "bottom-end": "bottom-right",
        "bottom-right": "bottom-right",
        "bottom-center": "bottom",
        bottom: "bottom",
        "bottom-start": "bottom-left",
        "bottom-left": "bottom-left",
        "top-end": "top-right",
        "top-right": "top-right",
        "top-center": "top",
        top: "top",
        "top-start": "top-left",
        "top-left": "top-left"
      };
      return map[val] || "bottom-right";
    },

    /**
     * Applies global default settings and re-layouts active stacks.
     *
     * @param {Object} cfg
     */
    setConfig(cfg = {}) {
      if (cfg.placement) {
        this.__config.placement = this._normalizePlacement(cfg.placement);
      }
      if (typeof cfg.maxVisibleToasts === "number" && cfg.maxVisibleToasts >= 1) {
        this.__config.maxVisibleToasts = Math.round(cfg.maxVisibleToasts);
      }
      if (typeof cfg.expanded === "boolean") {
        this.__config.expanded = cfg.expanded;
        for (const p of Object.keys(this.__hosts)) {
          this.__hosts[p].setAttribute(
            "data-expanded",
            cfg.expanded ? "true" : "false"
          );
          this._layoutStack(p);
        }
      }
      if (typeof cfg.defaultDuration === "number" && cfg.defaultDuration >= 0) {
        this.__config.defaultDuration = cfg.defaultDuration;
      }
    },

    /**
     * Ensures a `#top-layer` `popover="manual"` container exists for `placement`.
     *
     * @param {string} placement
     * @returns {HTMLElement|null}
     * @private
     */
    _ensureHost(placement) {
      if (typeof document === "undefined" || !document.body) {
        return null;
      }
      const norm = this._normalizePlacement(placement);
      let host = this.__hosts[norm];

      if (!host || !host.isConnected) {
        host = document.createElement("div");
        host.id = `ville-notification-stack-${norm}`;
        host.className = "ville-toast-stack";
        host.setAttribute("popover", "manual");
        host.setAttribute("data-placement", norm);
        host.setAttribute(
          "data-expanded",
          this.__config.expanded ? "true" : "false"
        );
        host.setAttribute("role", "region");
        host.setAttribute("aria-label", "Notifications");
        host.setAttribute("aria-live", "polite");

        const expandAndPause = () => {
          host.setAttribute("data-hover-expanded", "true");
          this._pauseStackTimers(norm);
          this._layoutStack(norm);
        };

        const collapseAndResume = (evt) => {
          if (
            evt &&
            evt.relatedTarget &&
            host.contains(/** @type {Node} */ (evt.relatedTarget))
          ) {
            return;
          }
          host.removeAttribute("data-hover-expanded");
          this._resumeStackTimers(norm);
          this._layoutStack(norm);
        };

        host.addEventListener("pointerenter", expandAndPause);
        host.addEventListener("pointerleave", collapseAndResume);
        host.addEventListener("focusin", expandAndPause);
        host.addEventListener("focusout", collapseAndResume);

        document.body.appendChild(host);
        this.__hosts[norm] = host;
        if (!this.__queues[norm]) {
          this.__queues[norm] = [];
        }
      }

      if (typeof host.showPopover === "function") {
        try {
          if (!host.matches(":popover-open")) {
            host.showPopover();
          }
        } catch (_) {}
      }
      return host;
    },

    /**
     * Resolves the default `ville.ui.icon.Default` glyph name for a toast variant.
     *
     * @param {string} variant
     * @param {string|null} [customIcon]
     * @returns {string}
     * @private
     */
    _resolveGlyphKey(variant, customIcon) {
      if (customIcon && typeof customIcon === "string") {
        return customIcon;
      }
      switch (variant) {
        case "success":
          return "CHECK_CIRCLE";
        case "warning":
          return "ALERT_TRIANGLE";
        case "danger":
          return "ALERT_CIRCLE";
        case "loading":
          return "SPINNER";
        case "info":
        case "accent":
          return "INFO";
        default:
          return "BELL";
      }
    },

    /**
     * Creates a live SVG DOM icon element via `ville.ui.icon.Default`.
     *
     * @param {string} glyphKey
     * @param {number} [size=16]
     * @param {string} [cssClass]
     * @returns {Element|null}
     * @private
     */
    _buildSvgDom(glyphKey, size = 16, cssClass = "") {
      if (
        typeof ville !== "undefined" &&
        ville.ui &&
        ville.ui.icon &&
        ville.ui.icon.Default
      ) {
        return ville.ui.icon.Default.createDomElement(glyphKey, {
          size,
          cssClass,
          useSprite: false
        });
      }
      return null;
    },

    /**
     * Renders a new toast card into its placement stack and returns `toastId`.
     *
     * @param {Object} opts
     * @returns {string}
     */
    notify(opts = {}) {
      const placement = this._normalizePlacement(opts.placement);
      const host = this._ensureHost(placement);
      const toastId = opts.id || `ville-toast-${++this.__seq}`;
      if (!host) {
        return toastId;
      }

      // Re-promote popover to top of #top-layer in case a <dialog>.showModal() opened after the host
      if (typeof host.hidePopover === "function" && typeof host.showPopover === "function") {
        try {
          if (host.matches(":popover-open")) {
            host.hidePopover();
          }
          host.showPopover();
        } catch (_) {}
      }

      const variant = opts.variant || "default";
      const isPersistent =
        Boolean(opts.persistent) ||
        variant === "loading" ||
        opts.duration === 0;
      const duration = isPersistent
        ? 0
        : opts.duration !== undefined
        ? Number(opts.duration)
        : this.__config.defaultDuration;

      const card = document.createElement("div");
      card.id = toastId;
      card.className = "ville-toast-card";
      card.setAttribute("data-entering", "true");

      const record = {
        id: toastId,
        placement,
        card,
        variant,
        title: opts.title || "",
        description:
          opts.description !== undefined
            ? opts.description
            : opts.message || "",
        icon: opts.icon || (typeof opts.indicator === "string" ? opts.indicator : null),
        hideIndicator: opts.indicator === null || opts.hideIcon === true,
        closable: opts.closable !== false,
        persistent: isPersistent,
        duration,
        remainingMs: duration,
        timerId: null,
        startedAt: 0,
        paused:
          host.getAttribute("data-hover-expanded") === "true" || false,
        action: this._normalizeAction(opts.action || opts.actionProps)
      };

      this._populateCardDom(record);

      // Insert newest toast at index 0 of the logical queue
      const queue = this.__queues[placement] || (this.__queues[placement] = []);
      queue.unshift(toastId);
      this.__records.set(toastId, record);

      host.appendChild(card);

      // Measure & layout deck positions
      this._layoutStack(placement);

      if (record.duration > 0 && !record.paused) {
        this._startRecordTimer(record);
      }

      return toastId;
    },

    /**
     * Normalizes Ville UI `action: { label, onPress, variant }` and Hero UI
     * `actionProps: { children, onPress, variant }` into a unified descriptor.
     *
     * @param {Object|null|undefined} raw
     * @returns {{ label: string, variant: string, onPress: Function|null, closeOnAction: boolean }|null}
     * @private
     */
    _normalizeAction(raw) {
      if (!raw || typeof raw !== "object") {
        return null;
      }
      const label = String(raw.label ?? raw.children ?? "").trim();
      if (!label) {
        return null;
      }
      return {
        label,
        variant: raw.variant || "tertiary",
        onPress:
          typeof raw.onPress === "function"
            ? raw.onPress
            : typeof raw.onClick === "function"
            ? raw.onClick
            : null,
        closeOnAction: raw.closeOnAction !== false
      };
    },

    /**
     * Populates (or refreshes) the inner DOM anatomy of a toast card:
     * Indicator -> Content (Title + Description) -> ActionButton -> CloseButton.
     *
     * @param {Object} rec
     * @private
     */
    _populateCardDom(rec) {
      const { card } = rec;
      card.innerHTML = "";
      card.setAttribute("data-variant", rec.variant);
      card.setAttribute(
        "data-persistent",
        rec.persistent ? "true" : "false"
      );
      card.setAttribute(
        "role",
        rec.variant === "danger" ? "alert" : "status"
      );

      // 1. Toast.Indicator
      if (!rec.hideIndicator) {
        const badge = document.createElement("span");
        badge.className = "ville-toast-icon";
        if (rec.variant === "loading") {
          badge.setAttribute("data-spinning", "true");
        }
        const glyphKey = this._resolveGlyphKey(rec.variant, rec.icon);
        const svgEl = this._buildSvgDom(glyphKey, 16, "ville-toast-svg");
        if (svgEl) {
          badge.appendChild(svgEl);
        }
        card.appendChild(badge);
      }

      // 2. Toast.Content (Title + Description)
      const body = document.createElement("div");
      body.className = "ville-toast-body";

      const primaryTitle = rec.title || rec.description || "";
      const secondaryDesc = rec.title ? rec.description : "";

      if (primaryTitle) {
        const titleEl = document.createElement("div");
        titleEl.className = "ville-toast-title";
        titleEl.textContent = primaryTitle;
        body.appendChild(titleEl);
      }

      if (secondaryDesc) {
        const msgEl = document.createElement("div");
        msgEl.className = "ville-toast-message";
        msgEl.textContent = secondaryDesc;
        body.appendChild(msgEl);
      }

      card.appendChild(body);

      // 3. Toast.ActionButton + Toast.CloseButton container
      const controls = document.createElement("div");
      controls.className = "ville-toast-controls";

      if (rec.action) {
        const actionBtn = document.createElement("button");
        actionBtn.type = "button";
        actionBtn.className = "ville-toast-action";
        actionBtn.setAttribute("data-action-variant", rec.action.variant);
        actionBtn.textContent = rec.action.label;
        actionBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (rec.action.onPress) {
            rec.action.onPress(rec.id);
          }
          if (rec.action.closeOnAction && this.__records.has(rec.id)) {
            this.close(rec.id);
          }
        });
        controls.appendChild(actionBtn);
      }

      if (rec.closable) {
        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "ville-toast-close";
        closeBtn.setAttribute("aria-label", "Dismiss notification");
        const closeSvg = this._buildSvgDom("CLOSE", 13);
        if (closeSvg) {
          closeBtn.appendChild(closeSvg);
        } else {
          closeBtn.textContent = "×";
        }
        closeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.close(rec.id);
        });
        controls.appendChild(closeBtn);
      }

      if (controls.childNodes.length > 0) {
        card.appendChild(controls);
      }
    },

    /**
     * Updates an active toast record in place (used by `Notification.promise()` and `update()`).
     *
     * @param {string} toastId
     * @param {Object} nextOpts
     */
    update(toastId, nextOpts = {}) {
      const rec = this.__records.get(toastId);
      if (!rec) return;

      if (rec.timerId) {
        clearTimeout(rec.timerId);
        rec.timerId = null;
      }

      if (nextOpts.variant !== undefined) rec.variant = nextOpts.variant;
      if (nextOpts.title !== undefined) rec.title = nextOpts.title;
      if (nextOpts.description !== undefined) {
        rec.description = nextOpts.description;
      } else if (nextOpts.message !== undefined) {
        rec.description = nextOpts.message;
      }
      if (nextOpts.icon !== undefined || nextOpts.indicator !== undefined) {
        rec.icon =
          nextOpts.icon ||
          (typeof nextOpts.indicator === "string" ? nextOpts.indicator : null);
        rec.hideIndicator = nextOpts.indicator === null;
      }
      if (nextOpts.action !== undefined || nextOpts.actionProps !== undefined) {
        rec.action = this._normalizeAction(
          nextOpts.action || nextOpts.actionProps
        );
      }
      if (nextOpts.closable !== undefined) {
        rec.closable = Boolean(nextOpts.closable);
      }

      const isPersistent =
        nextOpts.persistent !== undefined
          ? Boolean(nextOpts.persistent)
          : rec.variant === "loading" || nextOpts.duration === 0;
      rec.persistent = isPersistent;
      rec.duration = isPersistent
        ? 0
        : nextOpts.duration !== undefined
        ? Number(nextOpts.duration)
        : this.__config.defaultDuration;
      rec.remainingMs = rec.duration;

      this._populateCardDom(rec);
      this._layoutStack(rec.placement);

      if (rec.duration > 0 && !rec.paused) {
        this._startRecordTimer(rec);
      }
    },

    /**
     * Smoothly closes and removes a toast by `toastId`.
     *
     * @param {string} toastId
     */
    close(toastId) {
      const rec = this.__records.get(toastId);
      if (!rec) return;

      if (rec.timerId) {
        clearTimeout(rec.timerId);
        rec.timerId = null;
      }

      this.__records.delete(toastId);
      const q = this.__queues[rec.placement];
      if (q) {
        const idx = q.indexOf(toastId);
        if (idx !== -1) q.splice(idx, 1);
      }

      rec.card.setAttribute("data-closing", "true");
      this._layoutStack(rec.placement);

      setTimeout(() => {
        if (rec.card.isConnected) {
          rec.card.remove();
        }
        const host = this.__hosts[rec.placement];
        const remaining = this.__queues[rec.placement] || [];
        if (host && remaining.length === 0 && typeof host.hidePopover === "function") {
          try {
            if (host.matches(":popover-open")) {
              host.hidePopover();
            }
          } catch (_) {}
        }
      }, 200);
    },

    /**
     * Clears all active toasts (or all toasts in a given placement).
     *
     * @param {string} [placement]
     */
    clear(placement) {
      if (placement) {
        const norm = this._normalizePlacement(placement);
        const ids = (this.__queues[norm] || []).slice();
        for (const id of ids) {
          this.close(id);
        }
        return;
      }
      for (const id of Array.from(this.__records.keys())) {
        this.close(id);
      }
    },

    /**
     * Computes 3D stacked deck offsets vs. expanded fan-out offsets for `placement`.
     *
     * @param {string} placement
     * @private
     */
    _layoutStack(placement) {
      const host = this.__hosts[placement];
      const queue = this.__queues[placement] || [];
      if (!host) return;

      const isTop = placement.startsWith("top");
      const isExpanded =
        this.__config.expanded ||
        host.getAttribute("data-hover-expanded") === "true";
      const maxVis = this.__config.maxVisibleToasts || 3;
      const gapPx = 10;
      const peekPx = 11;

      // Measure natural heights first so both front-card stack height and expanded offsets are exact
      let runningOffset = 0;
      let frontHeight = 0;

      for (let i = 0; i < queue.length; i++) {
        const rec = this.__records.get(queue[i]);
        if (!rec || !rec.card) continue;
        const cardH = rec.card.offsetHeight || 68;
        if (i === 0) {
          frontHeight = cardH;
        }

        const sign = isTop ? 1 : -1;
        const hiddenBehind = i >= maxVis;

        rec.card.style.zIndex = String(100 - i);
        rec.card.setAttribute(
          "data-stack-hidden",
          hiddenBehind ? "true" : "false"
        );

        if (hiddenBehind) {
          const clampIdx = maxVis;
          const collapsedY = sign * clampIdx * peekPx;
          rec.card.style.transform = `translate3d(0, ${collapsedY}px, 0) scale(${Math.max(
            0.84,
            1 - clampIdx * 0.045
          )})`;
          rec.card.style.opacity = "0";
          rec.card.style.pointerEvents = "none";
        } else if (isExpanded) {
          const expandedY = sign * runningOffset;
          rec.card.style.transform = `translate3d(0, ${expandedY}px, 0) scale(1)`;
          rec.card.style.opacity = "1";
          rec.card.style.pointerEvents = "auto";
          runningOffset += cardH + gapPx;
        } else {
          const collapsedY = sign * i * peekPx;
          const scale = Number((1 - i * 0.045).toFixed(3));
          const opacity = i === 0 ? 1 : Number(Math.max(0.72, 1 - i * 0.1).toFixed(2));
          rec.card.style.transform = `translate3d(0, ${collapsedY}px, 0) scale(${scale})`;
          rec.card.style.opacity = String(opacity);
          rec.card.style.pointerEvents = i === 0 ? "auto" : "auto";
          runningOffset += cardH + gapPx;
        }
      }

      // Reserve interactive hover hit-box height on the stack host so pointerleave doesn't flicker between cards
      const activeCount = Math.min(queue.length, maxVis);
      const totalHeight =
        activeCount === 0
          ? 0
          : isExpanded
          ? Math.max(frontHeight, runningOffset - gapPx)
          : frontHeight + Math.max(0, activeCount - 1) * peekPx;
      host.style.height = totalHeight > 0 ? `${totalHeight}px` : "0px";
      host.style.pointerEvents = activeCount > 0 ? "auto" : "none";
    },

    _startRecordTimer(rec) {
      if (!rec || rec.persistent || rec.remainingMs <= 0) return;
      rec.startedAt = Date.now();
      rec.timerId = setTimeout(() => {
        rec.timerId = null;
        this.close(rec.id);
      }, rec.remainingMs);
    },

    _pauseStackTimers(placement) {
      const queue = this.__queues[placement] || [];
      const now = Date.now();
      for (const id of queue) {
        const rec = this.__records.get(id);
        if (!rec || rec.paused) continue;
        rec.paused = true;
        if (rec.timerId) {
          clearTimeout(rec.timerId);
          rec.timerId = null;
          const elapsed = Math.max(0, now - rec.startedAt);
          rec.remainingMs = Math.max(450, rec.remainingMs - elapsed);
        }
      }
    },

    _resumeStackTimers(placement) {
      const queue = this.__queues[placement] || [];
      for (const id of queue) {
        const rec = this.__records.get(id);
        if (!rec || !rec.paused) continue;
        rec.paused = false;
        if (!rec.persistent && rec.remainingMs > 0) {
          this._startRecordTimer(rec);
        }
      }
    }
  }
});
