/**
 * Path B Block-Caching Remote Table Model (`ville.ui.table.model.Remote` — `STRAT-CORE-09`, `STRAT-WIDGET-08`).
 *
 * Replaces Qooxdoo v7.9's `qx.ui.table.model.Remote` (which extended the excluded
 * `qx.ui.table.model.Abstract`) with a zero-leak Path B implementation of
 * `ville.ui.table.ITableModel` backed by an LRU row-block cache and W3C `AbortController`:
 *  - **Dual Developer Ergonomics**:
 *    1. *Classic Qooxdoo v7.9 Subclassing*: Subclass `ville.ui.table.model.Remote` and
 *       override `_loadRowCount()` -> `this._onRowCountLoaded(rowCount)` and
 *       `_loadRowData(firstRow, lastRow)` -> `this._onRowDataLoaded(rowDataArr)`.
 *    2. *Modern Config / Async `fetch()` Callbacks*: Instantiate directly with
 *       `new ville.ui.table.model.Remote({ loadRowCount, loadRowData })` where each async
 *       callback receives `{ firstRow, lastRow, signal, sortColumnIndex, sortColumnId, sortAscending, searchQuery }`
 *       and resolves to a count or array of row maps/arrays!
 *  - **LRU Block Cache**: Divides remote datasets (`1,000` to `1,000,000+` server rows) into
 *    fixed-size blocks (`blockSize`, default `50`), caching up to `maxCachedBlockCount` (`15`)
 *    blocks in memory and evicting the least-recently-used block automatically.
 *  - **`AbortController` Cancellation & Reactive `busy` State**: Automatically cancels stale
 *    in-flight requests via `_cancelCurrentRequest()` when sorting, filtering, or reloading,
 *    and exposes a bindable `busy` boolean property (`changeBusy`).
 *
 * @ignore(AbortController)
 * @ignore(AbortSignal)
 */
qx.Class.define("ville.ui.table.model.Remote", {
  extend: qx.core.Object,
  implement: [ville.ui.table.ITableModel],

  /**
   * @param {Object} [config] Optional loader configuration (`{ columns, columnIds, blockSize, maxCachedBlockCount, loadRowCount, loadRowData }`).
   */
  construct(config = null) {
    // @ts-ignore
    super();

    this.__columnNameArr = [];
    this.__columnIdArr = [];
    this.__columnIndexMap = {};
    this.__editableColMap = {};
    this.__sortableColMap = {};

    this.__rowCount = -1;
    this.__isLoadingRowCount = false;
    this.__firstRowToLoad = -1;
    this.__lastRowToLoad = -1;
    this.__firstLoadingBlock = -1;
    this.__ignoreCurrentRequest = false;

    this.__rowBlockCache = {};
    this.__rowBlockCount = 0;
    this.__lruCounter = 0;
    this.__totalBlocksLoaded = 0;

    if (config && typeof config === "object") {
      if (typeof config.loadRowCount === "function") {
        this.__loadRowCountFn = config.loadRowCount;
      }
      if (typeof config.loadRowData === "function") {
        this.__loadRowDataFn = config.loadRowData;
      }
      if (typeof config.blockSize === "number") {
        this.setBlockSize(config.blockSize);
      }
      if (typeof config.maxCachedBlockCount === "number") {
        this.setMaxCachedBlockCount(config.maxCachedBlockCount);
      }
      if (Array.isArray(config.columns)) {
        this.setColumns(config.columns, config.columnIds);
      }
    }
  },

  events: {
    /** Fired when table row/cell data changes (`ITableModel` contract). */
    dataChanged: "qx.event.type.Data",

    /** Fired when column metadata or sort state changes (`ITableModel` contract). */
    metaDataChanged: "qx.event.type.Event",

    /** Fired after sorting changes (`ITableModel` contract). Data: `{ columnIndex, ascending }` */
    sorted: "qx.event.type.Data"
  },

  properties: {
    /** Number of rows fetched per server block request (`default: 50`). */
    blockSize: {
      check: "Integer",
      init: 50
    },

    /** Maximum number of blocks retained in the client LRU cache (`default: 15`). */
    maxCachedBlockCount: {
      check: "Integer",
      init: 15
    },

    /** Whether to clear the entire block cache vs. splice locally on `removeRow()`. */
    clearCacheOnRemove: {
      check: "Boolean",
      init: false
    },

    /** Whether concurrent `_loadRowCount` calls are suppressed while one is already in flight. */
    blockConcurrentLoadRowCount: {
      check: "Boolean",
      init: true
    },

    /** Default column editability unless overridden via `setColumnEditable()`. */
    editable: {
      check: "Boolean",
      init: false,
      apply: "_applyEditable"
    },

    /** Optional server-side search query string passed to remote loaders; triggers `reloadData()`. */
    searchQuery: {
      check: "String",
      nullable: true,
      init: null,
      apply: "_applySearchQuery",
      event: "changeSearchQuery"
    },

    /** Reactive flag (`true` while a remote row-count or row-block request is in flight). */
    busy: {
      check: "Boolean",
      init: false,
      event: "changeBusy"
    }
  },

  members: {
    /** @type {string[]} @private */
    __columnNameArr: null,

    /** @type {string[]} @private */
    __columnIdArr: null,

    /** @type {Object<string, number>} @private */
    __columnIndexMap: null,

    /** @type {Object<number, boolean>} @private */
    __editableColMap: null,

    /** @type {Object<number, boolean>} @private */
    __sortableColMap: null,

    /** @type {number} @private */
    __sortColumnIndex: -1,

    /** @type {boolean} @private */
    __sortAscending: true,

    /** @type {number} @private */
    __rowCount: -1,

    /** @type {boolean} @private */
    __isLoadingRowCount: false,

    /** @type {number} @private */
    __firstRowToLoad: -1,

    /** @type {number} @private */
    __lastRowToLoad: -1,

    /** @type {number} @private */
    __firstLoadingBlock: -1,

    /** @type {boolean} @private */
    __ignoreCurrentRequest: false,

    /** @type {Object<number, { lru: number, rowDataArr: Array<Object|Array> }>} @private */
    __rowBlockCache: null,

    /** @type {number} @private */
    __rowBlockCount: 0,

    /** @type {number} @private */
    __lruCounter: 0,

    /** @type {number} @private */
    __totalBlocksLoaded: 0,

    /** @type {Function|null} @private */
    __loadRowCountFn: null,

    /** @type {Function|null} @private */
    __loadRowDataFn: null,

    /** @type {AbortController|null} @private */
    __abortController: null,

    /*
    ---------------------------------------------------------------------------
      COLUMN METADATA (`ITableModel`)
    ---------------------------------------------------------------------------
    */

    /**
     * Sets display names and optional programmatic IDs for table columns.
     *
     * @param {string[]} columnNameArr
     * @param {string[]} [columnIdArr]
     */
    setColumns(columnNameArr, columnIdArr) {
      this.__columnNameArr = Array.isArray(columnNameArr)
        ? columnNameArr.map((n) => String(n))
        : [];
      this.__columnIdArr = Array.isArray(columnIdArr)
        ? columnIdArr.map((id) => String(id))
        : this.__columnNameArr.slice();

      this.__columnIndexMap = {};
      for (let i = 0; i < this.__columnIdArr.length; i++) {
        this.__columnIndexMap[this.__columnIdArr[i]] = i;
      }

      this.fireEvent("metaDataChanged");
    },

    getColumnCount() {
      return this.__columnNameArr ? this.__columnNameArr.length : 0;
    },

    getColumnId(columnIndex) {
      return this.__columnIdArr ? this.__columnIdArr[columnIndex] : undefined;
    },

    getColumnIndexById(columnId) {
      return this.__columnIndexMap && columnId in this.__columnIndexMap
        ? this.__columnIndexMap[columnId]
        : undefined;
    },

    getColumnName(columnIndex) {
      return this.__columnNameArr ? this.__columnNameArr[columnIndex] : undefined;
    },

    setColumnEditable(columnIndex, editable) {
      this.__editableColMap[columnIndex] = Boolean(editable);
      this.fireEvent("metaDataChanged");
    },

    isColumnEditable(columnIndex) {
      if (columnIndex in this.__editableColMap) {
        return this.__editableColMap[columnIndex];
      }
      return this.getEditable();
    },

    setColumnSortable(columnIndex, sortable) {
      this.__sortableColMap[columnIndex] = Boolean(sortable);
      this.fireEvent("metaDataChanged");
    },

    isColumnSortable(columnIndex) {
      if (columnIndex in this.__sortableColMap) {
        return this.__sortableColMap[columnIndex];
      }
      return true;
    },

    _applyEditable() {
      this.fireEvent("metaDataChanged");
    },

    _applySearchQuery() {
      this.reloadData();
    },

    /*
    ---------------------------------------------------------------------------
      ABORTCONTROLLER & REQUEST CONTEXT HELPERS
    ---------------------------------------------------------------------------
    */

    /**
     * Creates a fresh `AbortSignal` for an outgoing count or block request
     * (chained to `this.getDestroySignal()` when available).
     *
     * @returns {AbortSignal|null}
     * @protected
     */
    _createRequestSignal() {
      if (typeof AbortController === "undefined") {
        return null;
      }
      if (this.__abortController) {
        try {
          this.__abortController.abort();
        } catch (_) {}
      }
      this.__abortController = new AbortController();
      const reqSignal = this.__abortController.signal;
      if (
        typeof this.getDestroySignal === "function" &&
        typeof AbortSignal !== "undefined" &&
        typeof AbortSignal.any === "function"
      ) {
        return AbortSignal.any([reqSignal, this.getDestroySignal()]);
      }
      return reqSignal;
    },

    /**
     * Cancels any active `AbortController`-backed request. Subclasses may override
     * or extend this method. Returns `true` if cancellation succeeded.
     *
     * @returns {boolean}
     * @protected
     */
    _cancelCurrentRequest() {
      if (this.__abortController) {
        try {
          this.__abortController.abort();
        } catch (_) {}
        this.__abortController = null;
        return true;
      }
      return false;
    },

    /**
     * Builds the query context object passed to `loadRowCount` and `loadRowData` callbacks.
     *
     * @param {number} [firstRow=0]
     * @param {number} [lastRow=0]
     * @returns {Object}
     * @protected
     */
    _buildQueryContext(firstRow = 0, lastRow = 0) {
      const sortCol = this.__sortColumnIndex;
      return {
        firstRow,
        lastRow,
        blockSize: this.getBlockSize(),
        sortColumnIndex: sortCol,
        sortColumnId: sortCol >= 0 ? this.getColumnId(sortCol) : null,
        sortAscending: this.__sortAscending,
        searchQuery: this.getSearchQuery() || "",
        signal: this._createRequestSignal()
      };
    },

    _syncBusyFlag() {
      const active =
        Boolean(this.__isLoadingRowCount) || this.__firstLoadingBlock !== -1;
      if (this.getBusy() !== active) {
        this.setBusy(active);
      }
    },

    /*
    ---------------------------------------------------------------------------
      ROW COUNT & BLOCK PREFETCHING (`_loadRowCount`, `_loadRowData`, `prefetchRows`)
    ---------------------------------------------------------------------------
    */

    /**
     * Returns the current known remote row count (initiating `_loadRowCount()` on first access).
     *
     * @override
     * @returns {number}
     */
    getRowCount() {
      if (this.__rowCount === -1) {
        if (!this.__isLoadingRowCount || !this.getBlockConcurrentLoadRowCount()) {
          this.__isLoadingRowCount = true;
          this._syncBusyFlag();
          this._loadRowCount();
        }
        return 0;
      }
      return this.__rowCount;
    },

    /**
     * Alias used by `ville.ui.table.Table` status bar.
     *
     * @returns {number}
     */
    getUnfilteredRowCount() {
      return this.__rowCount >= 0 ? this.__rowCount : 0;
    },

    /**
     * Returns the number of blocks currently held in the client LRU cache.
     *
     * @returns {number}
     */
    getCachedBlockCount() {
      return this.__rowBlockCount;
    },

    /**
     * Returns the cumulative count of block loads completed in this session.
     *
     * @returns {number}
     */
    getTotalBlocksLoaded() {
      return this.__totalBlocksLoaded;
    },

    /**
     * Returns `true` if `rowIndex` is already present in the client LRU block cache.
     *
     * @param {number} rowIndex
     * @returns {boolean}
     */
    isRowLoaded(rowIndex) {
      const blockSize = this.getBlockSize();
      const block = Math.floor(rowIndex / blockSize);
      return Boolean(this.__rowBlockCache && this.__rowBlockCache[block]);
    },

    /**
     * Requests the total number of rows from the remote backend.
     * Subclasses may override this and call `this._onRowCountLoaded(count)`,
     * OR pass `config.loadRowCount` to the constructor.
     *
     * @protected
     */
    _loadRowCount() {
      if (typeof this.__loadRowCountFn === "function") {
        const ctx = this._buildQueryContext(0, 0);
        Promise.resolve(this.__loadRowCountFn(ctx))
          .then((count) => {
            if (this.isDisposed() || (ctx.signal && ctx.signal.aborted)) return;
            this._onRowCountLoaded(Number(count) || 0);
          })
          .catch((err) => {
            if (err && err.name === "AbortError") return;
            if (!this.isDisposed()) {
              this._onRowCountLoaded(0);
            }
          });
      }
    },

    /**
     * Callback invoked by `_loadRowCount()` once the backend returns `rowCount`.
     *
     * @param {number} rowCount
     * @protected
     */
    _onRowCountLoaded(rowCount) {
      this.__isLoadingRowCount = false;
      if (rowCount == null || rowCount < 0) {
        rowCount = 0;
      }
      this.__rowCount = rowCount;
      this._syncBusyFlag();

      this.fireDataEvent("dataChanged", {
        firstRow: 0,
        lastRow: Math.max(0, rowCount - 1),
        firstColumn: 0,
        lastColumn: Math.max(0, this.getColumnCount() - 1)
      });
    },

    /**
     * Reloads remote data and clears the local LRU block cache.
     */
    reloadData() {
      this.clearCache();

      if (!this.__isLoadingRowCount || !this.getBlockConcurrentLoadRowCount()) {
        this.__isLoadingRowCount = true;
        this._syncBusyFlag();
        this._loadRowCount();
      }
    },

    /**
     * Clears all cached blocks and cancels or ignores any in-flight block request.
     */
    clearCache() {
      if (this.__firstLoadingBlock !== -1) {
        if (this._cancelCurrentRequest()) {
          this.__firstLoadingBlock = -1;
          this.__firstRowToLoad = -1;
          this.__lastRowToLoad = -1;
        } else {
          this.__ignoreCurrentRequest = true;
        }
      }

      const previousRowCount = this.__rowCount;
      this.__rowBlockCache = {};
      this.__rowBlockCount = 0;
      this.__rowCount = -1;
      this._syncBusyFlag();

      if (previousRowCount > 0) {
        this.fireDataEvent("dataChanged", {
          firstRow: 0,
          lastRow: previousRowCount - 1,
          firstColumn: 0,
          lastColumn: Math.max(0, this.getColumnCount() - 1),
          removeStart: 0,
          removeCount: previousRowCount
        });
      }
    },

    /**
     * Returns a serializable snapshot of the current LRU block cache.
     *
     * @returns {Object}
     */
    getCacheContent() {
      return {
        sortColumnIndex: this.__sortColumnIndex,
        sortAscending: this.__sortAscending,
        rowCount: this.__rowCount,
        lruCounter: this.__lruCounter,
        rowBlockCache: qx.lang.Object.clone(this.__rowBlockCache, true),
        rowBlockCount: this.__rowBlockCount
      };
    },

    /**
     * Restores a previously captured cache snapshot without hitting the network.
     *
     * @param {Object} restoreState
     */
    restoreCacheContent(restoreState) {
      if (!restoreState) return;
      if (this.__firstLoadingBlock !== -1) {
        if (!this._cancelCurrentRequest()) {
          this.__ignoreCurrentRequest = true;
        }
        this.__firstLoadingBlock = -1;
      }

      this.__sortColumnIndex = restoreState.sortColumnIndex ?? -1;
      this.__sortAscending = Boolean(restoreState.sortAscending ?? true);
      this.__rowCount = restoreState.rowCount ?? 0;
      this.__lruCounter = restoreState.lruCounter ?? 0;
      this.__rowBlockCache = restoreState.rowBlockCache || {};
      this.__rowBlockCount = restoreState.rowBlockCount || 0;
      this._syncBusyFlag();

      this.fireEvent("metaDataChanged");
      this.fireDataEvent("dataChanged", {
        firstRow: 0,
        lastRow: Math.max(0, this.__rowCount - 1),
        firstColumn: 0,
        lastColumn: Math.max(0, this.getColumnCount() - 1)
      });
    },

    /**
     * Ensures that blocks covering `firstRowIndex..lastRowIndex` are cached or queued for fetch.
     * Automatically invoked by `ville.ui.table.Table` as the viewport scrolls!
     *
     * @param {number} firstRowIndex
     * @param {number} lastRowIndex
     */
    prefetchRows(firstRowIndex, lastRowIndex) {
      if (this.__rowCount <= 0) {
        return;
      }
      if (this.__firstLoadingBlock === -1) {
        const blockSize = this.getBlockSize();
        const totalBlocks = Math.ceil(this.__rowCount / blockSize);

        const firstBlock = Math.max(
          0,
          Math.floor(firstRowIndex / blockSize) - 1
        );
        const lastBlock = Math.min(
          totalBlocks - 1,
          Math.floor(lastRowIndex / blockSize) + 2
        );

        let firstBlockToLoad = -1;
        let lastBlockToLoad = -1;
        const maxBlocks = Math.max(1, this.getMaxCachedBlockCount());
        const targetFirstBlock = Math.floor(firstRowIndex / blockSize);
        for (let block = firstBlock; block <= lastBlock; block++) {
          if (!this.__rowBlockCache[block]) {
            if (firstBlockToLoad === -1) {
              firstBlockToLoad = block;
            }
            if (block - firstBlockToLoad + 1 <= maxBlocks || block <= targetFirstBlock) {
              lastBlockToLoad = block;
            }
          }
        }

        if (firstBlockToLoad !== -1) {
          if (lastBlockToLoad - firstBlockToLoad + 1 > maxBlocks) {
            firstBlockToLoad = Math.min(targetFirstBlock, lastBlockToLoad);
            lastBlockToLoad = Math.min(
              lastBlockToLoad,
              firstBlockToLoad + maxBlocks - 1
            );
          }
          this.__firstRowToLoad = -1;
          this.__lastRowToLoad = -1;
          this.__firstLoadingBlock = firstBlockToLoad;
          this._syncBusyFlag();

          this._loadRowData(
            firstBlockToLoad * blockSize,
            Math.min(this.__rowCount, (lastBlockToLoad + 1) * blockSize) - 1
          );
        }
      } else {
        this.__firstRowToLoad = firstRowIndex;
        this.__lastRowToLoad = lastRowIndex;
      }
    },

    /**
     * Loads a contiguous slice of row records (`firstRow..lastRow`, inclusive) from the backend.
     * Subclasses may override this and call `this._onRowDataLoaded(rowDataArr)`,
     * OR pass `config.loadRowData` to the constructor.
     *
     * @param {number} firstRow
     * @param {number} lastRow
     * @protected
     */
    _loadRowData(firstRow, lastRow) {
      if (typeof this.__loadRowDataFn === "function") {
        const ctx = this._buildQueryContext(firstRow, lastRow);
        Promise.resolve(this.__loadRowDataFn(ctx))
          .then((rowDataArr) => {
            if (this.isDisposed() || (ctx.signal && ctx.signal.aborted)) return;
            this._onRowDataLoaded(Array.isArray(rowDataArr) ? rowDataArr : null);
          })
          .catch((err) => {
            if (err && err.name === "AbortError") return;
            if (!this.isDisposed()) {
              this._onRowDataLoaded(null);
            }
          });
      }
    },

    /**
     * Callback invoked when `_loadRowData(firstRow, lastRow)` finishes.
     * Populates blocks in the LRU cache, evicts oldest blocks above `maxCachedBlockCount`,
     * fires `dataChanged`, and drains any queued viewport prefetch!
     *
     * @param {Array<Object|Array>|null} rowDataArr
     * @protected
     */
    _onRowDataLoaded(rowDataArr) {
      if (!this.__ignoreCurrentRequest && this.__firstLoadingBlock !== -1) {
        if (Array.isArray(rowDataArr) && rowDataArr.length > 0) {
          const blockSize = this.getBlockSize();
          const blockCount = Math.ceil(rowDataArr.length / blockSize);

          for (let i = 0; i < blockCount; i++) {
            const slice = rowDataArr.slice(
              i * blockSize,
              Math.min(rowDataArr.length, (i + 1) * blockSize)
            );
            this._setRowBlockData(this.__firstLoadingBlock + i, slice);
            this.__totalBlocksLoaded++;
          }

          // Evict least-recently-used blocks if over maxCachedBlockCount
          const maxBlocks = this.getMaxCachedBlockCount();
          while (this.__rowBlockCount > maxBlocks) {
            let minLru = Infinity;
            let blockToEvict = -1;
            for (const key in this.__rowBlockCache) {
              const bNum = Number(key);
              const entry = this.__rowBlockCache[bNum];
              if (entry && entry.lru < minLru) {
                minLru = entry.lru;
                blockToEvict = bNum;
              }
            }
            if (blockToEvict === -1) break;
            delete this.__rowBlockCache[blockToEvict];
            this.__rowBlockCount--;
          }

          const firstRow = this.__firstLoadingBlock * blockSize;
          this.fireDataEvent("dataChanged", {
            firstRow,
            lastRow: firstRow + blockCount * blockSize - 1,
            firstColumn: 0,
            lastColumn: Math.max(0, this.getColumnCount() - 1)
          });
        }
      }

      this.__firstLoadingBlock = -1;
      this.__ignoreCurrentRequest = false;
      this._syncBusyFlag();

      if (this.__firstRowToLoad !== -1) {
        const nextFirst = this.__firstRowToLoad;
        const nextLast = this.__lastRowToLoad;
        this.__firstRowToLoad = -1;
        this.__lastRowToLoad = -1;
        this.prefetchRows(nextFirst, nextLast);
      }
    },

    /**
     * Stores a loaded row slice in the LRU block cache.
     *
     * @param {number} block
     * @param {Array<Object|Array>} rowDataArr
     * @protected
     */
    _setRowBlockData(block, rowDataArr) {
      if (!this.__rowBlockCache[block]) {
        this.__rowBlockCount++;
      }
      this.__rowBlockCache[block] = {
        lru: ++this.__lruCounter,
        rowDataArr
      };
    },

    /*
    ---------------------------------------------------------------------------
      CELL & ROW ACCESSORS (`getRowData`, `getValue`, `setValue`, `removeRow`)
    ---------------------------------------------------------------------------
    */

    /**
     * Removes a row at `rowIndex` (either clearing cache or shifting cached rows locally).
     *
     * @param {number} rowIndex
     */
    removeRow(rowIndex) {
      if (this.getClearCacheOnRemove()) {
        this.clearCache();
        this.reloadData();
        return;
      }

      const blockSize = this.getBlockSize();
      const blockCount = Math.ceil(this.__rowCount / blockSize);
      const startBlock = Math.floor(rowIndex / blockSize);

      for (let block = startBlock; block <= blockCount; block++) {
        const blockData = this.__rowBlockCache[block];
        if (blockData) {
          let removeIndex = 0;
          if (block === startBlock) {
            removeIndex = rowIndex - block * blockSize;
          }
          blockData.rowDataArr.splice(removeIndex, 1);

          if (block === blockCount - 1) {
            if (blockData.rowDataArr.length === 0) {
              delete this.__rowBlockCache[block];
              this.__rowBlockCount--;
            }
          } else {
            const nextBlockData = this.__rowBlockCache[block + 1];
            if (nextBlockData && nextBlockData.rowDataArr.length > 0) {
              blockData.rowDataArr.push(nextBlockData.rowDataArr[0]);
            } else {
              delete this.__rowBlockCache[block];
              this.__rowBlockCount--;
            }
          }
        }
      }

      if (this.__rowCount > 0) {
        this.__rowCount--;
      }

      this.fireDataEvent("dataChanged", {
        firstRow: rowIndex,
        lastRow: Math.max(rowIndex, this.__rowCount),
        firstColumn: 0,
        lastColumn: Math.max(0, this.getColumnCount() - 1)
      });
    },

    /**
     * Iterates through all currently cached rows (`iterator.call(object, rowIndex, rowData)`).
     * If `iterator` returns a non-null/undefined value, replaces the cached row entry with it.
     *
     * @param {Function} iterator
     * @param {Object} [object]
     */
    iterateCachedRows(iterator, object) {
      const blockSize = this.getBlockSize();
      for (const key in this.__rowBlockCache) {
        const block = Number(key);
        const blockData = this.__rowBlockCache[block];
        if (!blockData) continue;
        const rowOffset = block * blockSize;
        const rowDataArr = blockData.rowDataArr;
        for (let relRow = 0; relRow < rowDataArr.length; relRow++) {
          const rowData = rowDataArr[relRow];
          const newRowData = iterator.call(object, rowOffset + relRow, rowData);
          if (newRowData !== null && newRowData !== undefined) {
            rowDataArr[relRow] = newRowData;
          }
        }
      }
    },

    /**
     * Returns the raw cached row entry (map or array) for `rowIndex`, or `null` if not yet loaded.
     *
     * @override
     * @param {number} rowIndex
     * @returns {Object|Array|null}
     */
    getRowData(rowIndex) {
      const blockSize = this.getBlockSize();
      const block = Math.floor(rowIndex / blockSize);
      const blockData = this.__rowBlockCache ? this.__rowBlockCache[block] : null;
      if (!blockData) {
        return null;
      }
      blockData.lru = ++this.__lruCounter;
      return blockData.rowDataArr[rowIndex - block * blockSize] || null;
    },

    /**
     * Returns the row at `rowIndex` as a column-keyed object map (or `null` if not cached yet).
     *
     * @param {number} rowIndex
     * @returns {Object|null}
     */
    getRowDataAsMap(rowIndex) {
      const rowData = this.getRowData(rowIndex);
      if (!rowData) return null;
      if (!Array.isArray(rowData) && typeof rowData === "object") {
        return Object.assign({}, rowData);
      }
      const map = {};
      for (let c = 0; c < this.getColumnCount(); c++) {
        map[this.__columnIdArr[c]] = rowData[c];
      }
      return map;
    },

    /**
     * Returns a cell value (`ITableModel` contract), supporting both map-shaped and array-shaped
     * remote row records seamlessly!
     *
     * @override
     * @param {number} columnIndex
     * @param {number} rowIndex
     * @returns {*}
     */
    getValue(columnIndex, rowIndex) {
      const rowData = this.getRowData(rowIndex);
      if (!rowData) {
        return undefined;
      }
      if (Array.isArray(rowData)) {
        return rowData[columnIndex];
      }
      const columnId = this.getColumnId(columnIndex);
      return columnId !== undefined ? rowData[columnId] : undefined;
    },

    getValueById(columnId, rowIndex) {
      const colIdx = this.getColumnIndexById(columnId);
      return colIdx !== undefined ? this.getValue(colIdx, rowIndex) : undefined;
    },

    /**
     * Updates a cached cell value in-place and fires `dataChanged`.
     *
     * @override
     * @param {number} columnIndex
     * @param {number} rowIndex
     * @param {*} value
     */
    setValue(columnIndex, rowIndex, value) {
      const rowData = this.getRowData(rowIndex);
      if (!rowData) return;

      if (Array.isArray(rowData)) {
        if (rowData[columnIndex] === value) return;
        rowData[columnIndex] = value;
      } else {
        const columnId = this.getColumnId(columnIndex);
        if (!columnId || rowData[columnId] === value) return;
        rowData[columnId] = value;
      }

      this.fireDataEvent("dataChanged", {
        firstRow: rowIndex,
        lastRow: rowIndex,
        firstColumn: columnIndex,
        lastColumn: columnIndex
      });
    },

    setValueById(columnId, rowIndex, value) {
      const colIdx = this.getColumnIndexById(columnId);
      if (colIdx !== undefined) {
        this.setValue(colIdx, rowIndex, value);
      }
    },

    /*
    ---------------------------------------------------------------------------
      SERVER-DELEGATED SORTING (`sortByColumn`, `clearSorting`)
    ---------------------------------------------------------------------------
    */

    /**
     * Updates sort column/direction, clears the block cache, and triggers a fresh remote load.
     *
     * @override
     * @param {number} columnIndex
     * @param {boolean} [ascending=true]
     */
    sortByColumn(columnIndex, ascending = true) {
      if (!this.isColumnSortable(columnIndex)) return;
      const ascBool = Boolean(ascending);

      if (
        this.__sortColumnIndex !== columnIndex ||
        this.__sortAscending !== ascBool
      ) {
        this.__sortColumnIndex = columnIndex;
        this.__sortAscending = ascBool;

        this.clearCache();
        this.fireEvent("metaDataChanged");
        this.fireDataEvent("sorted", {
          columnIndex,
          ascending: ascBool
        });
        this.reloadData();
      }
    },

    /**
     * Clears active sorting and reloads the remote table model.
     */
    clearSorting() {
      if (this.__sortColumnIndex !== -1) {
        this.__sortColumnIndex = -1;
        this.__sortAscending = true;
        this.clearCache();
        this.fireEvent("metaDataChanged");
        this.reloadData();
      }
    },

    getSortColumnIndex() {
      return this.__sortColumnIndex;
    },

    isSortAscending() {
      return this.__sortAscending;
    }
  },

  destruct() {
    this._cancelCurrentRequest();
    this.__columnNameArr = null;
    this.__columnIdArr = null;
    this.__columnIndexMap = null;
    this.__editableColMap = null;
    this.__sortableColMap = null;
    this.__rowBlockCache = null;
    this.__loadRowCountFn = null;
    this.__loadRowDataFn = null;
  }
});
