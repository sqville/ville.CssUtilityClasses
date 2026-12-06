/**
 * Hero UI-inspired `ScrollShadow` Mixin (`ville.ui.core.MScrollShadow`).
 *
 * Adds zero-wrapper-bloat CSS `mask-image: linear-gradient(...)` scroll edge fade
 * indicators (`data-scroll-shadow="none|left|right|both|top|bottom|both-v"`) to any
 * scrollable widget or child control whenever its content overflows:
 *  - Avoids extra overlay `<div>` elements or hardcoded background-color gradients by
 *    fading the scrolling container's alpha mask (`--ville-scroll-shadow-size`, default `32px`),
 *    so it works seamlessly across all 7 light/dark vendor themes and over any surface.
 *  - Automatically attaches a passive `"scroll"` listener and `ResizeObserver` to the
 *    target scrollable element and updates `data-scroll-shadow` in real time.
 *
 * @ignore(ResizeObserver)
 */
qx.Mixin.define("ville.ui.core.MScrollShadow", {
  properties: {
    /**
     * Whether edge scroll-shadow gradient masks are enabled when the container overflows.
     */
    scrollShadowEnabled: {
      check: "Boolean",
      init: true,
      apply: "_applyScrollShadowConfig",
      event: "changeScrollShadowEnabled"
    },

    /**
     * Scroll axis monitored for overflow (`"vertical"`, `"horizontal"`, or `"both"`).
     */
    scrollShadowOrientation: {
      check: ["vertical", "horizontal", "both"],
      init: "vertical",
      apply: "_applyScrollShadowConfig"
    },

    /**
     * Size in pixels of the fade gradient mask at each overflowing edge (`--ville-scroll-shadow-size`).
     */
    scrollShadowSize: {
      check: "Integer",
      init: 36,
      apply: "_applyScrollShadowConfig"
    },

    /**
     * Whether native browser scrollbars should be visually hidden (`data-hide-scrollbar="true"`),
     * relying on the `ScrollShadow` edge gradients as the visual scroll affordance.
     */
    hideScrollBar: {
      check: "Boolean",
      init: false,
      apply: "_applyScrollShadowConfig"
    }
  },

  members: {
    /** @type {ville.ui.core.Widget|ville.html.Element|null} @private */
    __scrollShadowTarget: null,

    /** @type {ResizeObserver|null} @private */
    __scrollShadowResizeObserver: null,

    /** @type {boolean} @private */
    __scrollShadowListenerBound: false,

    /**
     * Binds `MScrollShadow` overflow tracking to a target scrollable widget
     * or `ville.html.Element` (defaults to `this` if no child control is passed).
     *
     * @param {ville.ui.core.Widget|ville.html.Element} [targetWidget=this]
     * @param {"vertical"|"horizontal"|"both"} [orientation]
     * @protected
     */
    _bindScrollShadowTarget(targetWidget, orientation) {
      if (orientation && typeof this.setScrollShadowOrientation === "function") {
        this.setScrollShadowOrientation(orientation);
      }
      const target = targetWidget || this;
      this.__scrollShadowTarget = target;
      if (typeof target.addClass === "function") {
        target.addClass("ville-scroll-shadow");
      }
      this._applyScrollShadowConfig();

      const contentEl =
        typeof target.getContentElement === "function"
          ? target.getContentElement()
          : target;

      if (!this.__scrollShadowListenerBound) {
        this.__scrollShadowListenerBound = true;
        if (contentEl && typeof contentEl.addListener === "function") {
          contentEl.addListener("scroll", () => {
            this.updateScrollShadow();
          });
        }
        if (typeof target.addListener === "function") {
          target.addListener("appear", () => {
            this._ensureScrollShadowObserver();
            this.updateScrollShadow();
          });
        }
      }

      queueMicrotask(() => {
        this._ensureScrollShadowObserver();
        this.updateScrollShadow();
      });
    },

    /**
     * Alias for `_bindScrollShadowTarget(targetOrElement, orientation)`.
     *
     * @param {ville.ui.core.Widget|ville.html.Element} [targetOrElement=this]
     * @param {"vertical"|"horizontal"|"both"} [orientation]
     * @protected
     */
    _observeScrollShadow(targetOrElement, orientation) {
      return this._bindScrollShadowTarget(targetOrElement, orientation);
    },

    _ensureScrollShadowObserver() {
      if (
        this.__scrollShadowResizeObserver ||
        typeof ResizeObserver === "undefined"
      ) {
        return;
      }
      const target = this.__scrollShadowTarget || this;
      const contentEl =
        target && typeof target.getContentElement === "function"
          ? target.getContentElement()
          : target;
      const domEl =
        contentEl && typeof contentEl.getDomElement === "function"
          ? contentEl.getDomElement()
          : null;
      if (!domEl) return;

      this.__scrollShadowResizeObserver = new ResizeObserver(() => {
        this.updateScrollShadow();
      });
      this.__scrollShadowResizeObserver.observe(domEl);
    },

    _applyScrollShadowConfig() {
      const target = this.__scrollShadowTarget || this;
      if (!target || typeof target.setStyle !== "function") return;

      target.setStyle(
        "--ville-scroll-shadow-size",
        `${this.getScrollShadowSize() || 36}px`
      );
      target.setAttribute(
        "data-hide-scrollbar",
        this.getHideScrollBar() ? "true" : null
      );
      this.updateScrollShadow();
    },

    /**
     * Computes live overflow state on the bound scroll target, sets
     * `data-scroll-shadow="none|left|right|both|top|bottom|both-v"`,
     * and returns the overflow metrics.
     *
     * @returns {{ overflow: boolean, canPrev: boolean, canNext: boolean, shadowState: string }}
     */
    updateScrollShadow() {
      const target = this.__scrollShadowTarget || this;
      const contentEl =
        target && typeof target.getContentElement === "function"
          ? target.getContentElement()
          : target;
      const domEl =
        contentEl && typeof contentEl.getDomElement === "function"
          ? contentEl.getDomElement()
          : null;

      if (!domEl || !this.getScrollShadowEnabled()) {
        if (target && typeof target.setAttribute === "function") {
          target.setAttribute("data-scroll-shadow", "none");
        }
        return {
          overflow: false,
          canPrev: false,
          canNext: false,
          shadowState: "none"
        };
      }

      const orientation = this.getScrollShadowOrientation();
      const isHorizontal = orientation === "horizontal";

      if (isHorizontal) {
        const maxScroll = domEl.scrollWidth - domEl.clientWidth;
        if (maxScroll <= 2) {
          target.setAttribute("data-scroll-shadow", "none");
          return {
            overflow: false,
            canPrev: false,
            canNext: false,
            shadowState: "none"
          };
        }
        const canPrev = domEl.scrollLeft > 2;
        const canNext = domEl.scrollLeft < maxScroll - 2;
        const shadowState =
          canPrev && canNext
            ? "both"
            : canPrev
            ? "left"
            : canNext
            ? "right"
            : "none";
        target.setAttribute("data-scroll-shadow", shadowState);
        return { overflow: true, canPrev, canNext, shadowState };
      }

      const maxScroll = domEl.scrollHeight - domEl.clientHeight;
      if (maxScroll <= 2) {
        target.setAttribute("data-scroll-shadow", "none");
        return {
          overflow: false,
          canPrev: false,
          canNext: false,
          shadowState: "none"
        };
      }
      const canPrev = domEl.scrollTop > 2;
      const canNext = domEl.scrollTop < maxScroll - 2;
      const shadowState =
        canPrev && canNext
          ? "both-v"
          : canPrev
          ? "top"
          : canNext
          ? "bottom"
          : "none";
      target.setAttribute("data-scroll-shadow", shadowState);
      return { overflow: true, canPrev, canNext, shadowState };
    }
  },

  destruct() {
    if (this.__scrollShadowResizeObserver) {
      this.__scrollShadowResizeObserver.disconnect();
      this.__scrollShadowResizeObserver = null;
    }
    this.__scrollShadowTarget = null;
  }
});
