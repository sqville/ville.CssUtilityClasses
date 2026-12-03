/**
 * Range Search Results Container (`villeuiapp.components.search.RangeResultView`).
 *
 * Supports switching between the responsive `RangeCard` grid and a full-width
 * Stage 7B `ville.ui.table.Table`, applying W3C `CSS.highlights` across matches.
 */
qx.Class.define("villeuiapp.components.search.RangeResultView", {
  extend: ville.ui.layout.VStack,

  construct() {
    super("stretch");
    this.setGap("md");
    this.setStyles({
      flex: "1 1 0%",
      minHeight: "0"
    });

    this.__cardsGrid = new ville.ui.core.Box("div");
    this.__cardsGrid.addClass("wtx-ranges-grid");

    // Stage 7B Virtual Table View for all 30 West Texas Ranges
    this.__tableModel = new ville.ui.table.model.Simple();
    this.__tableModel.setColumns(
      [
        "Range Name",
        "Highest Peak",
        "Elevation (ft)",
        "Counties",
        "Nearest Towns",
        "Public Access",
        "Status"
      ],
      ["name", "peakName", "elevationFt", "counties", "towns", "access", "status"]
    );

    this.__stage7BTable = new ville.ui.table.Table(this.__tableModel);
    this.__stage7BTable.setViewportHeight("none");
    this.__stage7BTable.setStyles({
      flex: "1 1 0%",
      minHeight: "0",
      height: "100%"
    });
    this.__stage7BTable.setColumnWidth(0, 190);
    this.__stage7BTable.setColumnWidth(1, 175);
    this.__stage7BTable.setColumnWidth(2, 120);
    this.__stage7BTable.setColumnWidth(3, 150);
    this.__stage7BTable.setColumnWidth(4, 155);
    this.__stage7BTable.setColumnWidth(5, 220);
    this.__stage7BTable.setColumnWidth(6, 130);
    this.__stage7BTable.setColumnAlignment(2, "right");
    this.__stage7BTable.setColumnAlignment(6, "center");
    this.__stage7BTable.exclude();

    this.__stage7BTable.addListener("rowSelect", (e) => {
      const d = e.getData();
      if (d && d.rowData && this.__currentFiltered) {
        const match = this.__currentFiltered.find((r) => r.name === d.rowData.name);
        if (match) {
          this.fireDataEvent("openRangeDetails", match.id);
        }
      }
    });

    this.add(this.__cardsGrid, this.__stage7BTable);
  },

  events: {
    /** Fired when a range card or Stage 7B table row is clicked to open details. */
    openRangeDetails: "qx.event.type.Data"
  },

  members: {
    __cardsGrid: null,
    __tableModel: null,
    __stage7BTable: null,
    __currentFiltered: null,

    /**
     * Renders the filtered mountain ranges into either the Cards Grid or Stage 7B Table.
     *
     * @param {Array<Object>} filteredRanges
     * @param {{ query: string, onlyFavorites: boolean, onlyVisited: boolean, viewMode: string }} filterState
     */
    renderResults(filteredRanges, filterState) {
      this.__currentFiltered = filteredRanges;
      const store = villeuiapp.data.LocalData.getInstance();
      const isTable = filterState && filterState.viewMode === "table";

      if (isTable) {
        this.__cardsGrid.exclude();
        this.__stage7BTable.show();

        const rows = filteredRanges.map((r) => {
          const fav = store.isFavorite(r.id) ? "♥ Fav" : "";
          const vis = store.isVisited(r.id) ? "✓ Visited" : "";
          const status = [fav, vis].filter(Boolean).join(" · ") || "—";
          return [
            r.name,
            (r.highest_peak && r.highest_peak.name) || "—",
            (r.highest_peak && r.highest_peak.elevation_ft) || 0,
            (r.counties || []).join(", "),
            (r.nearest_towns || []).slice(0, 2).join(", "),
            r.public_access || "—",
            status
          ];
        });
        this.__tableModel.setData(rows);
        return;
      }

      this.__stage7BTable.exclude();
      this.__cardsGrid.show();
      this.__cardsGrid.removeAll();

      if (filteredRanges.length === 0) {
        const emptyCard = new ville.ui.core.Box("div");
        emptyCard.addClass("wtx-stat-card");
        emptyCard.add(
          new ville.ui.typography.Text(
            filterState && filterState.onlyFavorites
              ? "No favorite ranges match your filter yet. Click '♡ Favorite' on any range card or detail page to add it to Favorites!"
              : `No mountain ranges matched "${(filterState && filterState.query) || ""}".`
          )
        );
        this.__cardsGrid.add(emptyCard);
        return;
      }

      for (const range of filteredRanges) {
        const card = new villeuiapp.components.search.RangeCard(range);
        card.addListener("openRangeDetails", (e) => {
          this.fireDataEvent("openRangeDetails", e.getData());
        });
        this.__cardsGrid.add(card);
      }

      // Highlight matching search query across rendered cards via W3C CSS.highlights
      const q = (filterState && filterState.query) || "";
      queueMicrotask(() => {
        const domEl = this.__cardsGrid.getContentElement().getDomElement();
        if (domEl) {
          ville.ui.core.MDataView.applyCssHighlight(domEl, q);
        }
      });
    }
  }
});
