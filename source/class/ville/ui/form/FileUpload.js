/**
 * Drag-and-Drop + File Selector Upload Widget (`ville.ui.form.FileUpload`).
 *
 * Modernizes Qooxdoo's `qx.ui.form.FileSelectorButton` with native HTML5
 * drag-and-drop (`dragenter`, `dragover`, `dragleave`, `drop`) from the OS
 * file system plus a keyboard-accessible file picker button:
 *  - Fires `changeFiles` with an array of selected browser `File` objects
 *    (`{ files, names, totalBytes }`).
 */
qx.Class.define("ville.ui.form.FileUpload", {
  extend: ville.ui.core.Box,

  /**
   * @param {string} [label="Drop files here or click to browse"]
   * @param {string} [accept=".json,.csv"] Accepted file extensions or MIME types.
   */
  construct(
    label = "Drop dataset file (.json or .csv) here, or click to browse",
    accept = ".json,.csv,application/json,text/csv"
  ) {
    super("div");
    this.addClass("ville-file-upload");
    this.setTabIndex(0);
    this.setAttribute("role", "button");

    this.__fileInput = new ville.ui.core.Box("input");
    this.__fileInput.getContentElement().setAttributes({
      type: "file",
      accept: accept || "*",
      style: "display:none;"
    });

    const iconBox = new ville.ui.core.Box("div");
    iconBox.addClass("ville-file-upload-icon");
    const fileSvg = ville.ui.icon.Default.createElement("FILE", { size: 20 });
    if (fileSvg) {
      iconBox.getContentElement().add(fileSvg);
    }

    this.__titleLabel = new ville.ui.basic.Label(label);
    this.__titleLabel.addClass("ville-file-upload-title");

    this.__metaLabel = new ville.ui.basic.Label(
      `Accepted formats: ${accept} · Drag & drop from macOS Finder supported`
    );
    this.__metaLabel.addClass("ville-file-upload-meta");

    this.add(this.__fileInput, iconBox, this.__titleLabel, this.__metaLabel);

    const rootEl = this.getContentElement();
    rootEl.addListener("click", (e) => {
      const domInput = /** @type {HTMLInputElement|null} */ (
        this.__fileInput.getContentElement().getDomElement()
      );
      if (domInput && e.getTarget() !== domInput) {
        domInput.click();
      }
    });

    this.__fileInput.getContentElement().addListener("change", () => {
      const domInput = /** @type {HTMLInputElement|null} */ (
        this.__fileInput.getContentElement().getDomElement()
      );
      if (domInput && domInput.files && domInput.files.length > 0) {
        this._handleSelectedFiles(Array.from(domInput.files));
      }
    });

    rootEl.addListener("dragover", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      this.setAttribute("data-dragover", "true");
    });

    rootEl.addListener("dragleave", () => {
      this.removeAttribute("data-dragover");
    });

    rootEl.addListener("drop", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      this.removeAttribute("data-dragover");
      const nativeEvt =
        e && typeof e.getNativeEvent === "function" ? e.getNativeEvent() : e;
      if (
        nativeEvt &&
        nativeEvt.dataTransfer &&
        nativeEvt.dataTransfer.files &&
        nativeEvt.dataTransfer.files.length > 0
      ) {
        this._handleSelectedFiles(Array.from(nativeEvt.dataTransfer.files));
      }
    });
  },

  events: {
    /** Fired when one or more files are selected or dropped. Data: `{ files: File[], names: string[], totalBytes: number }` */
    changeFiles: "qx.event.type.Data"
  },

  members: {
    __fileInput: null,
    __titleLabel: null,
    __metaLabel: null,

    _handleSelectedFiles(files) {
      if (!Array.isArray(files) || files.length === 0) return;
      const names = files.map((f) => f.name);
      const totalBytes = files.reduce((sum, f) => sum + (f.size || 0), 0);
      this.__titleLabel.setValue(`Selected: ${names.join(", ")}`);
      this.__metaLabel.setValue(
        `${files.length} file(s) · ${(totalBytes / 1024).toFixed(1)} KB ready`
      );
      this.fireDataEvent("changeFiles", { files, names, totalBytes });
    }
  }
});
