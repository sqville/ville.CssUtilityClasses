/**
 * Hero UI v3.2.7-Parity Swipeable Top-Layer `<dialog>` Sheet (`ville.ui.overlay.Sheet`).
 *
 * Extends `ville.ui.overlay.Drawer` with gesture-driven drag physics, partial
 * scroll-snap height/width detents (`snapPoints`), bounded detached card styling
 * (`detached: true` by default), and nested sheet support via native `#top-layer`.
 *
 * ### Key Capabilities
 * - **Snap Points (`snapPoints`)**: Accepts pixel numbers (`[320, 620]`) or CSS lengths /
 *   viewport percentages (`["45%", "88%"]`). Opens at `snapPoints[0]` and allows
 *   dragging the `.ville-drawer-handle-row` (via `Element.setPointerCapture()`) or
 *   clicking the handle pill to snap between detents!
 * - **Swipe / Velocity Dismissal**: Dragging past the lower threshold or flicking
 *   downward (`velocity > 0.55 px/ms`) smoothly closes the sheet unless
 *   `closeOnClickOutside` is `false` (Hero UI `isDismissable={false}` parity).
 * - **Nested Sheets**: Opening a second `Sheet` inside an active `Sheet` promotes
 *   the child `<dialog>` cleanly above the parent in `#top-layer`.
 */
qx.Class.define("ville.ui.overlay.Sheet", {
  extend: ville.ui.overlay.Drawer,

  /**
   * @param {string|null} [caption=null] Optional sheet heading.
   * @param {Array<number|string>|null} [snapPoints=null] Optional snap detents (e.g. `["48%", "90%"]`).
   */
  construct(caption = null, snapPoints = null) {
    // @ts-ignore
    super(caption, "bottom");

    const el = this.getContentElement();
    el.addClass("ville-sheet");

    this.setShowHandle(true);
    this.initDetached();

    if (Array.isArray(snapPoints) && snapPoints.length > 0) {
      this.setSnapPoints(snapPoints);
    }

    this._attachSwipeGesture();
  },

  events: {
    /** Fired when the active snap point index changes. Data: `{ index, snapPoint }` */
    changeSnapIndex: "qx.event.type.Data"
  },

  properties: {
    appearance: {
      refine: true,
      init: "sheet"
    },

    placement: {
      refine: true,
      init: "bottom"
    },

    showHandle: {
      refine: true,
      init: true
    },

    /**
     * Whether the sheet renders as a bounded floating card (`max-width: 28rem`,
     * rounded all-around corners, subtle viewport margin) like Hero UI's default Sheet.
     */
    detached: {
      check: "Boolean",
      init: true,
      apply: "_applyDetached"
    },

    /**
     * Optional array of partial-to-full snap detents (numbers = pixels; strings = CSS lengths
     * or viewport percentages such as `["45%", "88%"]`).
     */
    snapPoints: {
      check: "Array",
      nullable: true,
      init: null,
      apply: "_applySnapPoints"
    },

    /**
     * Active index inside `snapPoints` (`0` = initial partial detent).
     */
    activeSnapIndex: {
      check: "Integer",
      init: 0,
      apply: "_applyActiveSnapIndex",
      event: "changeActiveSnapIndex"
    }
  },

  members: {
    /** @type {boolean} @private */
    __gestureWired: false,

    _applyDetached(value) {
      const el = this.getContentElement();
      if (el) {
        el.setAttribute("data-detached", value ? "true" : "false");
      }
    },

    _applySnapPoints(value) {
      if (Array.isArray(value) && value.length > 0) {
        this.setActiveSnapIndex(0);
        this._syncSnapDimension();
      } else {
        const el = this.getContentElement();
        if (el) {
          el.setStyle("--ville-sheet-snap-size", null);
          el.removeAttribute("data-has-snaps");
        }
      }
    },

    _applyActiveSnapIndex(value) {
      this._syncSnapDimension();
      const pts = this.getSnapPoints();
      if (Array.isArray(pts) && pts[value] !== undefined) {
        this.fireDataEvent("changeSnapIndex", {
          index: value,
          snapPoint: pts[value]
        });
      }
    },

    /**
     * @override
     */
    _applyOpened(value) {
      if (value && Array.isArray(this.getSnapPoints()) && this.getSnapPoints().length > 0) {
        this.setActiveSnapIndex(0);
        this._syncSnapDimension();
      }
      super._applyOpened(value);
    },

    /**
     * Resolves a snap point entry (`340`, `"50%"`, `"28rem"`, `"75dvh"`) into pixels
     * relative to the current viewport axis.
     *
     * @param {number|string} pt
     * @returns {number}
     * @private
     */
    _resolveSnapPointPx(pt) {
      const isHorizontal =
        this.getPlacement() === "left" || this.getPlacement() === "right";
      const viewportAxis =
        typeof window !== "undefined"
          ? isHorizontal
            ? window.innerWidth
            : window.innerHeight
          : 800;

      if (typeof pt === "number") {
        return pt > 0 && pt <= 1 ? Math.round(viewportAxis * pt) : Math.round(pt);
      }
      const s = String(pt || "").trim();
      if (s.endsWith("%")) {
        const pct = parseFloat(s) / 100;
        return Math.round(viewportAxis * (Number.isFinite(pct) ? pct : 0.5));
      }
      if (s.endsWith("vh") || s.endsWith("dvh") || s.endsWith("vw") || s.endsWith("dvw")) {
        const pct = parseFloat(s) / 100;
        return Math.round(viewportAxis * (Number.isFinite(pct) ? pct : 0.5));
      }
      if (s.endsWith("rem")) {
        return Math.round(parseFloat(s) * 16);
      }
      const n = parseFloat(s);
      return Number.isFinite(n) ? Math.round(n) : Math.round(viewportAxis * 0.55);
    },

    /**
     * Applies `--ville-sheet-snap-size` onto `<dialog>` for the active snap point.
     *
     * @private
     */
    _syncSnapDimension() {
      const el = this.getContentElement();
      const pts = this.getSnapPoints();
      if (!el) return;

      if (!Array.isArray(pts) || pts.length === 0) {
        el.setStyle("--ville-sheet-snap-size", null);
        el.removeAttribute("data-has-snaps");
        return;
      }

      const idx = Math.max(0, Math.min(pts.length - 1, this.getActiveSnapIndex()));
      const px = this._resolveSnapPointPx(pts[idx]);
      el.setAttribute("data-has-snaps", "true");
      el.setStyle("--ville-sheet-snap-size", `${px}px`);
      ville.ui.core.Widget.scheduleFlush();
    },

    /**
     * Wires pointer-captured drag-to-snap and swipe-to-dismiss onto the handle bar.
     * Clicking the handle without dragging cycles through `snapPoints` for effortless
     * desktop mouse/keyboard control.
     *
     * @private
     */
    _attachSwipeGesture() {
      if (this.__gestureWired) return;
      const handleWidget = this.getHandleWidget();
      if (!handleWidget) return;
      this.__gestureWired = true;

      const handleEl = handleWidget.getContentElement();
      handleEl.addListener("pointerdown", (e) => {
        const nativeEvt = e?.getNativeEvent ? e.getNativeEvent() : e;
        const domDialog = /** @type {HTMLElement|null} */ (
          this.getContentElement().getDomElement()
        );
        const domHandle = /** @type {HTMLElement|null} */ (handleEl.getDomElement());
        if (!nativeEvt || !domDialog || !domHandle) return;

        if (typeof nativeEvt.preventDefault === "function") {
          nativeEvt.preventDefault();
        }

        const placement = this.getPlacement();
        const isVertical = placement === "bottom" || placement === "top";
        const startCoord = isVertical ? nativeEvt.clientY : nativeEvt.clientX;
        const startRect = domDialog.getBoundingClientRect();
        const startSize = isVertical ? startRect.height : startRect.width;
        const startTime = Date.now();
        let movedPx = 0;

        const pointerId = nativeEvt.pointerId;
        if (pointerId != null && typeof domHandle.setPointerCapture === "function") {
          try {
            domHandle.setPointerCapture(pointerId);
          } catch (_) {}
        }

        domDialog.setAttribute("data-dragging", "true");

        const onMove = (me) => {
          const currCoord = isVertical ? me.clientY : me.clientX;
          const rawDelta = currCoord - startCoord;
          movedPx = Math.max(movedPx, Math.abs(rawDelta));

          const pts = this.getSnapPoints();
          if (Array.isArray(pts) && pts.length > 0 && placement === "bottom") {
            // Live resize between snap points when dragging upward/downward
            const nextH = Math.max(140, Math.min(window.innerHeight * 0.95, startSize - rawDelta));
            domDialog.style.setProperty("--ville-sheet-snap-size", `${Math.round(nextH)}px`);
            if (startSize - rawDelta < 150 && this.getCloseOnClickOutside()) {
              const pullDown = Math.max(0, rawDelta - (startSize - 150));
              domDialog.style.transform = `translate3d(0, ${Math.round(pullDown)}px, 0)`;
            } else {
              domDialog.style.transform = "";
            }
          } else {
            // Standard directional drag-to-dismiss rubberband
            let tx = 0;
            let ty = 0;
            if (placement === "bottom") ty = Math.max(-24, rawDelta);
            else if (placement === "top") ty = Math.min(24, rawDelta);
            else if (placement === "right") tx = Math.max(-24, rawDelta);
            else if (placement === "left") tx = Math.min(24, rawDelta);
            domDialog.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
          }
        };

        const onUp = (ue) => {
          domHandle.removeEventListener("pointermove", onMove);
          domHandle.removeEventListener("pointerup", onUp);
          domHandle.removeEventListener("pointercancel", onUp);
          domDialog.removeAttribute("data-dragging");
          domDialog.style.transform = "";

          const endCoord = isVertical ? ue.clientY : ue.clientX;
          const rawDelta = endCoord - startCoord;
          const elapsed = Math.max(16, Date.now() - startTime);
          const velocity = rawDelta / elapsed; // px/ms

          const pts = this.getSnapPoints();

          // Tap on handle without dragging -> cycle to next snap point!
          if (movedPx < 6 && Array.isArray(pts) && pts.length > 1) {
            const nextIdx = (this.getActiveSnapIndex() + 1) % pts.length;
            this.setActiveSnapIndex(nextIdx);
            return;
          }

          // Check dismiss gesture along placement outward vector
          const dismissSign =
            placement === "bottom" || placement === "right" ? 1 : -1;
          const outwardDelta = rawDelta * dismissSign;
          const outwardVel = velocity * dismissSign;

          if (
            this.getCloseOnClickOutside() &&
            (outwardVel > 0.58 ||
              (!pts && outwardDelta > Math.min(130, startSize * 0.35)) ||
              (Array.isArray(pts) && startSize - rawDelta < 155 && placement === "bottom"))
          ) {
            this.close("swipe-dismiss");
            return;
          }

          // Snap to nearest snapPoint if configured
          if (Array.isArray(pts) && pts.length > 0 && placement === "bottom") {
            const finalH = startSize - rawDelta;
            let bestIdx = 0;
            let bestDist = Infinity;
            for (let i = 0; i < pts.length; i++) {
              const targetPx = this._resolveSnapPointPx(pts[i]);
              const dist = Math.abs(targetPx - finalH);
              if (dist < bestDist) {
                bestDist = dist;
                bestIdx = i;
              }
            }
            this.setActiveSnapIndex(bestIdx);
            this._syncSnapDimension();
          }
        };

        domHandle.addEventListener("pointermove", onMove);
        domHandle.addEventListener("pointerup", onUp);
        domHandle.addEventListener("pointercancel", onUp);
      });
    }
  }
});
