/**
 * Zero-dependency Input Masking Mixin (`ville.ui.form.MInputMask` — `STRAT-FORM-MASK`).
 *
 * Included automatically on `ville.ui.form.core.Input` (powering `TextField` and
 * `InputGroup`) to provide declarative pattern masking with cursor-position
 * preservation on mid-string edits and clean unmasked raw value extraction.
 *
 * ### Pattern Tokens
 * - `#` — Digit (`0–9`)
 * - `A` — ASCII Letter (`a–z`, `A–Z`)
 * - `*` — Alphanumeric (`0–9`, `a–z`, `A–Z`)
 * - `\` — Escapes the next character as a literal (`\#` renders a literal `#`)
 * - Any other character (`(`, `)`, ` `, `-`, `/`, `.`, `+`) — Auto-inserted literal separator
 *
 * ### Built-In Named Presets (`setMask("phone-us")`)
 * - `"phone"` / `"phone-us"` -> `"(###) ###-####"` (sets `inputmode="tel"`)
 * - `"phone-intl"` -> `"+# (###) ###-####"` (sets `inputmode="tel"`)
 * - `"ssn"` -> `"###-##-####"` (sets `inputmode="numeric"`)
 * - `"zip"` -> `"#####"` (sets `inputmode="numeric"`)
 * - `"zip+4"` -> `"#####-####"` (sets `inputmode="numeric"`)
 * - `"credit-card"` -> `"#### #### #### ####"` (sets `inputmode="numeric"`)
 * - `"expiry"` -> `"##/##"` (sets `inputmode="numeric"`)
 * - `"date"` / `"date-us"` -> `"##/##/####"` (sets `inputmode="numeric"`)
 * - `"date-iso"` -> `"####-##-##"` (sets `inputmode="numeric"`)
 * - `"ein"` -> `"##-#######"` (sets `inputmode="numeric"`)
 *
 * @example
 * const phone = new ville.ui.form.TextField("", "(432) 555-0199");
 * phone.setMask("phone-us");
 * phone.setValue("4325550199");
 * phone.getValue();    // "(432) 555-0199"
 * phone.getRawValue(); // "4325550199"
 */
qx.Mixin.define("ville.ui.form.MInputMask", {
  statics: {
    /**
     * Built-in mask presets keyed by preset name.
     *
     * @type {Record<string, { pattern: string, inputMode?: string, autoComplete?: string }>}
     */
    PRESETS: {
      phone: { pattern: "(###) ###-####", inputMode: "tel", autoComplete: "tel" },
      "phone-us": { pattern: "(###) ###-####", inputMode: "tel", autoComplete: "tel" },
      "phone-intl": { pattern: "+# (###) ###-####", inputMode: "tel", autoComplete: "tel" },
      ssn: { pattern: "###-##-####", inputMode: "numeric" },
      zip: { pattern: "#####", inputMode: "numeric", autoComplete: "postal-code" },
      "zip+4": { pattern: "#####-####", inputMode: "numeric", autoComplete: "postal-code" },
      "credit-card": {
        pattern: "#### #### #### ####",
        inputMode: "numeric",
        autoComplete: "cc-number"
      },
      expiry: { pattern: "##/##", inputMode: "numeric", autoComplete: "cc-exp" },
      date: { pattern: "##/##/####", inputMode: "numeric" },
      "date-us": { pattern: "##/##/####", inputMode: "numeric" },
      "date-iso": { pattern: "####-##-##", inputMode: "numeric" },
      ein: { pattern: "##-#######", inputMode: "numeric" }
    },

    /**
     * Compiles a mask pattern string (or preset name) into an array of slot descriptors.
     *
     * @param {string|null} maskSpec Preset key or custom pattern string.
     * @returns {{ slots: Array<{ kind: "token"|"literal", token?: "#"|"A"|"*", char?: string }>, preset: Object|null }|null}
     */
    compileMask(maskSpec) {
      if (!maskSpec || typeof maskSpec !== "string") {
        return null;
      }
      const preset = ville.ui.form.MInputMask.PRESETS[maskSpec] || null;
      const pattern = preset ? preset.pattern : maskSpec;
      const slots = [];

      for (let i = 0; i < pattern.length; i++) {
        const ch = pattern[i];
        if (ch === "\\" && i + 1 < pattern.length) {
          slots.push({ kind: "literal", char: pattern[++i] });
        } else if (ch === "#" || ch === "A" || ch === "*") {
          slots.push({ kind: "token", token: ch });
        } else {
          slots.push({ kind: "literal", char: ch });
        }
      }

      return { slots, preset };
    },

    /**
     * Tests whether a single character matches a mask token (`#`, `A`, or `*`).
     *
     * @param {"#"|"A"|"*"} token
     * @param {string} ch
     * @returns {boolean}
     */
    matchesToken(token, ch) {
      if (!ch) return false;
      if (token === "#") return ch >= "0" && ch <= "9";
      if (token === "A") return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z");
      if (token === "*") {
        return (
          (ch >= "0" && ch <= "9") ||
          (ch >= "a" && ch <= "z") ||
          (ch >= "A" && ch <= "Z")
        );
      }
      return false;
    },

    /**
     * Formats a raw or partially-formatted string against compiled mask slots and
     * computes the corresponding caret index so mid-string edits preserve cursor placement.
     *
     * @param {string} inputStr Input text to format.
     * @param {Array<{ kind: "token"|"literal", token?: "#"|"A"|"*", char?: string }>} slots Compiled slots.
     * @param {number|null} [caretIndex=null] Current caret index inside `inputStr`.
     * @returns {{ formatted: string, raw: string, complete: boolean, nextCaret: number }}
     */
    applyCompiledMask(inputStr, slots, caretIndex = null) {
      const str = String(inputStr ?? "");
      const targetCaret = caretIndex != null ? Math.max(0, caretIndex) : str.length;

      // Extract accepted characters in order while counting how many accepted chars precede `targetCaret`
      const cleanChars = [];
      let tokensBeforeCaret = 0;
      let tokenSlotCursor = 0;
      const tokenSlots = slots.filter((s) => s.kind === "token");

      for (let i = 0; i < str.length && tokenSlotCursor < tokenSlots.length; i++) {
        const ch = str[i];
        const expectedToken = tokenSlots[tokenSlotCursor].token;
        if (ville.ui.form.MInputMask.matchesToken(expectedToken, ch)) {
          cleanChars.push(ch);
          if (i < targetCaret) {
            tokensBeforeCaret++;
          }
          tokenSlotCursor++;
        }
      }

      if (cleanChars.length === 0) {
        return {
          formatted: "",
          raw: "",
          complete: tokenSlots.length === 0,
          nextCaret: 0
        };
      }

      let out = "";
      let consumedTokens = 0;
      let nextCaret = 0;
      let caretResolved = tokensBeforeCaret === 0;

      for (let s = 0; s < slots.length; s++) {
        const slot = slots[s];
        if (slot.kind === "literal") {
          if (consumedTokens < cleanChars.length) {
            out += slot.char;
            if (!caretResolved) {
              nextCaret = out.length;
            }
          }
        } else {
          if (consumedTokens >= cleanChars.length) {
            break;
          }
          out += cleanChars[consumedTokens];
          consumedTokens++;
          if (!caretResolved && consumedTokens >= tokensBeforeCaret) {
            nextCaret = out.length;
            caretResolved = true;
          }
        }
      }

      if (!caretResolved) {
        nextCaret = out.length;
      }

      return {
        formatted: out,
        raw: cleanChars.join(""),
        complete: consumedTokens === tokenSlots.length,
        nextCaret
      };
    }
  },

  properties: {
    /**
     * Declarative input mask pattern (e.g., `"(###) ###-####"`) or preset name
     * (`"phone-us"`, `"ssn"`, `"credit-card"`, `"zip+4"`, `"date-us"`, `"date-iso"`).
     * Set to `null` to disable masking.
     */
    mask: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applyMask",
      event: "changeMask"
    }
  },

  members: {
    /**
     * Compiled mask descriptor cache for the active `mask` property.
     *
     * @type {{ slots: Array<Object>, preset: Object|null }|null}
     * @private
     */
    __compiledMask: null,

    /**
     * Last extracted unmasked value (`"4325550199"`).
     *
     * @type {string}
     * @private
     */
    __rawMaskValue: "",

    /**
     * Property apply handler for `mask`.
     *
     * @param {string|null} value New mask preset or pattern.
     * @protected
     */
    _applyMask(value) {
      this.__compiledMask = ville.ui.form.MInputMask.compileMask(value);

      if (this.__compiledMask) {
        const preset = this.__compiledMask.preset;
        if (preset && preset.inputMode && typeof this._setAttribute === "function") {
          this._setAttribute("inputmode", preset.inputMode);
        }
        if (
          preset &&
          preset.autoComplete &&
          typeof this.getAutoComplete === "function" &&
          !this.getAutoComplete()
        ) {
          this.setAutoComplete(preset.autoComplete);
        }
        const current = typeof this.getValue === "function" ? this.getValue() : "";
        if (current) {
          const res = ville.ui.form.MInputMask.applyCompiledMask(
            String(current),
            this.__compiledMask.slots
          );
          this.__rawMaskValue = res.raw;
          if (res.formatted !== current && typeof this.setValue === "function") {
            this.setValue(res.formatted);
          }
        } else {
          this.__rawMaskValue = "";
        }
      } else {
        this.__rawMaskValue = "";
      }
    },

    /**
     * Formats an incoming string value using the active mask if one is configured.
     *
     * @param {any} rawInput Value to format.
     * @param {number|null} [caretIndex=null] Optional DOM `selectionStart`.
     * @returns {{ formatted: any, raw: string, nextCaret: number|null, masked: boolean }}
     * @protected
     */
    _formatValueWithMask(rawInput, caretIndex = null) {
      if (!this.__compiledMask || rawInput == null) {
        return {
          formatted: rawInput,
          raw: rawInput != null ? String(rawInput) : "",
          nextCaret: null,
          masked: false
        };
      }
      const res = ville.ui.form.MInputMask.applyCompiledMask(
        String(rawInput),
        this.__compiledMask.slots,
        caretIndex
      );
      this.__rawMaskValue = res.raw;
      return {
        formatted: res.formatted,
        raw: res.raw,
        nextCaret: res.nextCaret,
        masked: true
      };
    },

    /**
     * Returns the unmasked raw characters (e.g., `"4325550199"` for `"(432) 555-0199"`).
     * When no `mask` is set, returns `String(this.getValue() ?? "")`.
     *
     * @returns {string}
     */
    getRawValue() {
      const current = typeof this.getValue === "function" ? this.getValue() : "";
      if (!this.__compiledMask) {
        return current != null ? String(current) : "";
      }
      const res = ville.ui.form.MInputMask.applyCompiledMask(
        String(current ?? ""),
        this.__compiledMask.slots
      );
      this.__rawMaskValue = res.raw;
      return res.raw;
    },

    /**
     * Returns `true` when no `mask` is configured or when every token slot in the
     * active mask is populated.
     *
     * @returns {boolean}
     */
    isMaskComplete() {
      if (!this.__compiledMask) {
        return true;
      }
      const current = typeof this.getValue === "function" ? this.getValue() : "";
      return ville.ui.form.MInputMask.applyCompiledMask(
        String(current ?? ""),
        this.__compiledMask.slots
      ).complete;
    }
  }
});
