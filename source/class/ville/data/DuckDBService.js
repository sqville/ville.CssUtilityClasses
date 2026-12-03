/**
 * DuckDB-WASM Off-Thread Analytical SQL Engine (`ville.data.DuckDBService` — `STRAT-CORE-12`).
 *
 * Wraps `@duckdb/duckdb-wasm` running inside a dedicated Web Worker thread so heavy
 * relational joins, Parquet reads (`read_parquet('tx_sixman_games.parquet')`),
 * `GROUP BY` aggregations, and binary `.parquet` file exports never block the main UI thread.
 *
 * Capabilities:
 *  1. **Local-First Asset Resolution (Option 1)**:
 *     Checks for locally bundled `@duckdb/duckdb-wasm` assets in
 *     `../resource/villeuiapp/js/{duckdb-browser.mjs,duckdb-eh.wasm,duckdb-browser-eh.worker.js}`
 *     first (zero external network dependency when bundled), and automatically falls
 *     back to jsDelivr ESM if local Wasm binaries are not yet present.
 *  2. **Virtual Parquet VFS**:
 *     Registers the 4 Texas 6-Man Football relational tables (`teams`, `team_aliases`,
 *     `games`, `rankings`), materializes virtual `.parquet` files (`tx_sixman_games.parquet`,
 *     `tx_sixman_rankings.parquet`, `teams.parquet`, `team_aliases.parquet`) in the
 *     DuckDB-WASM virtual file system, and creates the `clean_games` canonical join view.
 *  3. **Team & Matchup Drill-Down Analytics (Option 2)**:
 *     `getTeamProfileData(teamNameOrId)` executes DuckDB SQL queries to return a program's
 *     canonical metadata, 5-year W-L summary, mercy-rule stats, 2022–2026 power rating
 *     history, and complete 5-year game log.
 *  4. **In-Browser Binary `.parquet` & `.csv` Export (Option 3)**:
 *     `exportQueryToParquet(sql)` executes `COPY (<sql>) TO 'ville_export.parquet' (FORMAT PARQUET)`
 *     inside DuckDB-WASM and extracts the raw `Uint8Array` Parquet binary via
 *     `db.copyFileToBuffer('ville_export.parquet')` for immediate browser download.
 *
 * @ignore(Worker)
 * @ignore(Blob)
 * @ignore(URL)
 * @ignore(performance)
 * @ignore(fetch)
 */
qx.Class.define("ville.data.DuckDBService", {
  type: "singleton",
  extend: qx.core.Object,

  construct() {
    super();
    this.__initPromise = null;
    this.__dataset = null;
  },

  events: {
    /** Fired when DuckDB-WASM finishes initializing or updates its status. */
    changeStatus: "qx.event.type.Data",
    /** Fired after every SQL query execution with `{ sql, durationMs, rowCount, engine }`. */
    queryExecuted: "qx.event.type.Data"
  },

  properties: {
    /** Active analytical engine (`"initializing"`, `"duckdb-wasm"`, `"fallback-js"`). */
    engine: {
      check: ["initializing", "duckdb-wasm", "fallback-js"],
      init: "initializing",
      event: "changeEngine"
    },

    /** Human-readable DuckDB version string (e.g. `"DuckDB v1.29.0-wasm (Local eh.wasm Worker)"`). */
    versionLabel: {
      check: "String",
      init: "DuckDB-WASM: Initializing...",
      event: "changeVersionLabel"
    },

    /** Duration in milliseconds of the most recent SQL query. */
    lastQueryMs: {
      check: "Number",
      init: 0,
      event: "changeLastQueryMs"
    }
  },

  members: {
    __db: null,
    __conn: null,
    __worker: null,
    __initPromise: null,
    __dataset: null,

    /**
     * Initializes DuckDB-WASM in a dedicated Web Worker and seeds the 4 tables
     * (`teams`, `team_aliases`, `games`, `rankings`), virtual `.parquet` files,
     * and the `clean_games` canonical view.
     *
     * @param {Object} dataset Raw `tx_sixman_stats.json` object.
     * @returns {Promise<{ engine: string, versionLabel: string }>}
     */
    async initialize(dataset) {
      this.__dataset = dataset;
      if (this.__initPromise) {
        return this.__initPromise;
      }

      this.__initPromise = this._bootDuckDBWasm(dataset);
      return this.__initPromise;
    },

    /**
     * Resolves the base resource URI (`../resource` or absolute `qx.$$libraries.villeui.resourceUri`).
     *
     * @returns {string}
     * @protected
     */
    _getResourceBaseUri() {
      if (
        typeof window !== "undefined" &&
        window.qx &&
        window.qx.$$libraries &&
        window.qx.$$libraries.villeui &&
        window.qx.$$libraries.villeui.resourceUri
      ) {
        return window.qx.$$libraries.villeui.resourceUri;
      }
      return "../resource";
    },

    async _bootDuckDBWasm(dataset) {
      const hasWasm = Boolean(ville.core.Environment.get("webapi.wasm"));
      const hasWorker = Boolean(ville.core.Environment.get("webapi.worker"));

      if (!hasWasm || !hasWorker || typeof window === "undefined") {
        return this._activateFallback("JS Engine (Wasm/Worker unavailable)");
      }

      try {
        const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
        const resBase = this._getResourceBaseUri();
        const localMjsUrl = new URL(
          `${resBase}/villeuiapp/js/duckdb-browser.mjs`,
          window.location.href
        ).href;

        let duckdb = null;
        let bundle = null;
        let sourceTag = "Local";

        // 1. Check if local @duckdb/duckdb-wasm bundle exists in resource/villeuiapp/js/
        let hasLocalBundle = false;
        try {
          const probe = await fetch(localMjsUrl, { method: "HEAD" });
          hasLocalBundle = Boolean(
            probe &&
              probe.ok &&
              !(probe.headers.get("content-type") || "").includes("text/html")
          );
        } catch (_) {
          hasLocalBundle = false;
        }

        if (hasLocalBundle) {
          duckdb = await Function("u", "return import(u)")(localMjsUrl);
          const localEhWasm = new URL(
            `${resBase}/villeuiapp/js/duckdb-eh.wasm`,
            window.location.href
          ).href;
          const localEhWorker = new URL(
            `${resBase}/villeuiapp/js/duckdb-browser-eh.worker.js`,
            window.location.href
          ).href;
          const localMvpWasm = new URL(
            `${resBase}/villeuiapp/js/duckdb-mvp.wasm`,
            window.location.href
          ).href;
          const localMvpWorker = new URL(
            `${resBase}/villeuiapp/js/duckdb-browser-mvp.worker.js`,
            window.location.href
          ).href;

          bundle = await duckdb.selectBundle({
            mvp: {
              mainModule: localMvpWasm,
              mainWorker: localMvpWorker
            },
            eh: {
              mainModule: localEhWasm,
              mainWorker: localEhWorker
            }
          });
          sourceTag = "Local";
        } else {
          const cdnUrl = "https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.29.0/+esm";
          duckdb = await Function("u", "return import(u)")(cdnUrl);
          const JSDELIVR_BUNDLES = duckdb.getJsDelivrBundles();
          bundle = await duckdb.selectBundle(JSDELIVR_BUNDLES);
          sourceTag = "CDN";
        }

        let worker;
        if (sourceTag === "Local") {
          worker = new Worker(bundle.mainWorker);
        } else {
          const workerBlobUrl = URL.createObjectURL(
            new Blob([`importScripts("${bundle.mainWorker}");`], {
              type: "text/javascript"
            })
          );
          worker = new Worker(workerBlobUrl);
          URL.revokeObjectURL(workerBlobUrl);
        }

        const logger = new duckdb.VoidLogger();
        const db = new duckdb.AsyncDuckDB(logger, worker);
        await db.instantiate(bundle.mainModule, bundle.pthreadWorker);

        const conn = await db.connect();

        // Register JSON buffers in DuckDB-WASM virtual file system
        await db.registerFileText("teams.json", JSON.stringify(dataset.teams || []));
        await db.registerFileText(
          "team_aliases.json",
          JSON.stringify(dataset.team_aliases || [])
        );
        await db.registerFileText("games.json", JSON.stringify(dataset.games || []));
        await db.registerFileText(
          "rankings.json",
          JSON.stringify(dataset.rankings || [])
        );

        // Create base relational tables
        await conn.query(`
          CREATE TABLE teams AS SELECT * FROM read_json_auto('teams.json');
          CREATE TABLE team_aliases AS SELECT * FROM read_json_auto('team_aliases.json');
          CREATE TABLE games AS SELECT * FROM read_json_auto('games.json');
          CREATE TABLE rankings AS SELECT * FROM read_json_auto('rankings.json');
        `);

        // Export virtual Parquet files inside DuckDB VFS
        await conn.query(`
          COPY games TO 'tx_sixman_games.parquet' (FORMAT PARQUET);
          COPY rankings TO 'tx_sixman_rankings.parquet' (FORMAT PARQUET);
          COPY teams TO 'teams.parquet' (FORMAT PARQUET);
          COPY team_aliases TO 'team_aliases.parquet' (FORMAT PARQUET);
        `);

        // Create canonical `clean_games` view
        await conn.query(`
          CREATE VIEW clean_games AS
          SELECT 
            g.game_id,
            g.season,
            g.week,
            g.date,
            g.league,
            a_away.team_id AS away_team_id,
            t_away.school_name AS away_team,
            g.away_score,
            a_home.team_id AS home_team_id,
            t_home.school_name AS home_team,
            g.home_score,
            g.margin,
            g.mercy_rule_flag AS mercy_rule,
            g.projected_spread AS projected_margin,
            g.favorite_win_prob
          FROM read_parquet('tx_sixman_games.parquet') g
          JOIN team_aliases a_away ON g.away_team = a_away.raw_name
          JOIN teams t_away ON a_away.team_id = t_away.team_id
          JOIN team_aliases a_home ON g.home_team = a_home.raw_name
          JOIN teams t_home ON a_home.team_id = t_home.team_id;
        `);

        const verRes = await conn.query("SELECT version() AS ver;");
        const verRows = verRes.toArray();
        const rawVer =
          verRows && verRows[0] && verRows[0].ver ? String(verRows[0].ver) : "v1.29.0";
        const wasmKind =
          bundle.mainModule && String(bundle.mainModule).includes("-eh")
            ? "eh.wasm"
            : "mvp.wasm";
        const bootMs = Math.round(
          (typeof performance !== "undefined" ? performance.now() : Date.now()) - t0
        );

        this.__db = db;
        this.__conn = conn;
        this.__worker = worker;

        this.setEngine("duckdb-wasm");
        const label = `DuckDB-WASM ${rawVer} (${sourceTag} ${wasmKind} Worker · ${bootMs} ms)`;
        this.setVersionLabel(label);
        this.fireDataEvent("changeStatus", {
          engine: "duckdb-wasm",
          versionLabel: label,
          bootMs
        });

        return { engine: "duckdb-wasm", versionLabel: label };
      } catch (err) {
        return this._activateFallback(
          `Fallback SQL Engine (Offline: ${err && err.message ? err.message : "Wasm unavailable"})`
        );
      }
    },

    _activateFallback(reasonLabel) {
      this.setEngine("fallback-js");
      this.setVersionLabel(reasonLabel);
      this.fireDataEvent("changeStatus", {
        engine: "fallback-js",
        versionLabel: reasonLabel
      });
      return { engine: "fallback-js", versionLabel: reasonLabel };
    },

    /**
     * Executes a SQL query against DuckDB-WASM (or the offline fallback engine)
     * and returns normalized `{ columns, rows, objects, durationMs, engine }`.
     *
     * @param {string} sql SQL statement to execute.
     * @returns {Promise<{ columns: string[], rows: Array<Array<*>>, objects: Array<Object>, durationMs: number, engine: string }>}
     */
    async query(sql) {
      const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();

      if (this.getEngine() === "duckdb-wasm" && this.__conn) {
        const arrowTable = await this.__conn.query(sql);
        const columns = arrowTable.schema.fields.map((f) => f.name);
        const arrowRows = arrowTable.toArray();
        const objects = [];
        const rows = [];

        for (let i = 0; i < arrowRows.length; i++) {
          const item = arrowRows[i];
          const obj = {};
          const rowArr = [];
          for (let c = 0; c < columns.length; c++) {
            const colName = columns[c];
            let val = item[colName];
            if (typeof val === "bigint") {
              val = Number(val);
            }
            if (val instanceof Date) {
              val = val.toISOString().slice(0, 10);
            } else if (
              typeof val === "number" &&
              (colName === "date" || colName.endsWith("_date")) &&
              val > 100000000000
            ) {
              val = new Date(val).toISOString().slice(0, 10);
            }
            obj[colName] = val;
            rowArr.push(val);
          }
          objects.push(obj);
          rows.push(rowArr);
        }

        const durationMs = Number(
          (
            (typeof performance !== "undefined" ? performance.now() : Date.now()) -
            t0
          ).toFixed(2)
        );
        this.setLastQueryMs(durationMs);
        this.fireDataEvent("queryExecuted", {
          sql,
          durationMs,
          rowCount: rows.length,
          engine: "duckdb-wasm"
        });

        return {
          columns,
          rows,
          objects,
          durationMs,
          engine: "duckdb-wasm"
        };
      }

      const fallbackResult = this._executeOfflineFallbackSql(sql);
      const durationMs = Number(
        (
          (typeof performance !== "undefined" ? performance.now() : Date.now()) - t0
        ).toFixed(2)
      );
      this.setLastQueryMs(durationMs);
      this.fireDataEvent("queryExecuted", {
        sql,
        durationMs,
        rowCount: fallbackResult.rows.length,
        engine: "fallback-js"
      });
      return Object.assign(fallbackResult, {
        durationMs,
        engine: "fallback-js"
      });
    },

    /**
     * Option 3: Exports the result of `sql` to a real binary Apache Parquet file buffer
     * (`Uint8Array`) using DuckDB-WASM's `COPY (...) TO 'ville_export.parquet' (FORMAT PARQUET)`
     * and `db.copyFileToBuffer()`.
     *
     * @param {string} sql SQL query to export as Parquet.
     * @returns {Promise<Uint8Array|null>}
     */
    async exportQueryToParquetBuffer(sql) {
      const cleanSql = String(sql || "")
        .trim()
        .replace(/;+$/, "");
      if (!cleanSql) return null;

      if (this.getEngine() === "duckdb-wasm" && this.__conn && this.__db) {
        const exportFileName = "ville_query_export.parquet";
        await this.__conn.query(
          `COPY (${cleanSql}) TO '${exportFileName}' (FORMAT PARQUET);`
        );
        const buffer = await this.__db.copyFileToBuffer(exportFileName);
        return buffer;
      }
      return null;
    },

    /**
     * Option 3: Converts `{ columns, rows }` into an RFC-4180 CSV string.
     *
     * @param {string[]} columns
     * @param {Array<Array<*>>} rows
     * @returns {string}
     */
    formatRowsAsCsv(columns, rows) {
      const escapeCsvCell = (val) => {
        if (val === null || val === undefined) return "";
        const str = String(val);
        if (/[",\n\r]/.test(str)) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const lines = [columns.map(escapeCsvCell).join(",")];
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i] || [];
        lines.push(row.map(escapeCsvCell).join(","));
      }
      return "\uFEFF" + lines.join("\r\n");
    },

    /**
     * Option 2: Retrieves complete 5-year team profile, W-L record, scoring averages,
     * mercy-rule breakdown, 2022–2026 ranking trajectory, and full game log for a program
     * identified by `teamNameOrId` (via DuckDB-WASM SQL when active, or dataset lookup).
     *
     * @param {string|number} teamNameOrId Canonical school name, raw alias, or numeric `team_id`.
     * @returns {Promise<Object|null>}
     */
    async getTeamProfileData(teamNameOrId) {
      const ds = this.__dataset || {};
      const teams = ds.teams || [];
      const aliases = ds.team_aliases || [];

      let teamObj = null;
      if (typeof teamNameOrId === "number" || /^\d+$/.test(String(teamNameOrId))) {
        const numId = Number(teamNameOrId);
        teamObj = teams.find((t) => t.team_id === numId) || null;
      }
      if (!teamObj && teamNameOrId) {
        const q = String(teamNameOrId).trim().toLowerCase();
        teamObj =
          teams.find((t) => t.school_name.toLowerCase() === q) ||
          null;
        if (!teamObj) {
          const aliasMatch = aliases.find(
            (a) =>
              a.raw_name.toLowerCase() === q ||
              a.canonical_name.toLowerCase() === q
          );
          if (aliasMatch) {
            teamObj = teams.find((t) => t.team_id === aliasMatch.team_id) || null;
          }
        }
      }
      if (!teamObj) {
        return null;
      }

      const schoolEsc = teamObj.school_name.replace(/'/g, "''");

      let teamGames = [];
      let teamRankings = [];

      if (this.getEngine() === "duckdb-wasm" && this.__conn) {
        const gamesSql = `
          SELECT game_id, season, week, date, league, away_team, away_score, home_team, home_score, margin, projected_favorite, projected_spread, favorite_win_prob, mercy_rule_flag
          FROM games
          WHERE away_team = '${schoolEsc}' OR home_team = '${schoolEsc}'
          ORDER BY season DESC, week DESC;
        `;
        const rankSql = `
          SELECT season, week, league, rank, record, power_rating, record_strength, opp_rating
          FROM rankings
          WHERE team = '${schoolEsc}' AND week = 'FINAL'
          ORDER BY season ASC;
        `;
        const [gRes, rRes] = await Promise.all([
          this.query(gamesSql),
          this.query(rankSql)
        ]);
        teamGames = gRes.objects || [];
        teamRankings = rRes.objects || [];
      } else {
        teamGames = (ds.games || [])
          .filter(
            (g) =>
              g.away_team === teamObj.school_name ||
              g.home_team === teamObj.school_name
          )
          .slice()
          .sort((a, b) => b.season - a.season || b.week - a.week);
        teamRankings = (ds.rankings || [])
          .filter(
            (r) => r.team === teamObj.school_name && r.week === "FINAL"
          )
          .slice()
          .sort((a, b) => a.season - b.season);
      }

      let wins = 0;
      let losses = 0;
      let ptsFor = 0;
      let ptsAgainst = 0;
      let mercyWins = 0;
      let mercyLosses = 0;
      const bySeasonMap = new Map();

      for (const g of teamGames) {
        const isHome = g.home_team === teamObj.school_name;
        const myScore = isHome ? g.home_score : g.away_score;
        const oppScore = isHome ? g.away_score : g.home_score;
        const won = myScore > oppScore;

        if (won) {
          wins++;
          if (g.mercy_rule_flag) mercyWins++;
        } else {
          losses++;
          if (g.mercy_rule_flag) mercyLosses++;
        }
        ptsFor += myScore;
        ptsAgainst += oppScore;

        if (!bySeasonMap.has(g.season)) {
          bySeasonMap.set(g.season, { w: 0, l: 0, pf: 0, pa: 0 });
        }
        const sb = bySeasonMap.get(g.season);
        if (won) sb.w++;
        else sb.l++;
        sb.pf += myScore;
        sb.pa += oppScore;
      }

      const totalGames = wins + losses;
      const winPct =
        totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : "0.0";
      const avgPf = totalGames > 0 ? (ptsFor / totalGames).toFixed(1) : "0.0";
      const avgPa =
        totalGames > 0 ? (ptsAgainst / totalGames).toFixed(1) : "0.0";
      const peakRating =
        teamRankings.length > 0
          ? Math.max(...teamRankings.map((r) => Number(r.power_rating || 0))).toFixed(1)
          : "—";
      const bestRank =
        teamRankings.length > 0
          ? Math.min(...teamRankings.map((r) => Number(r.rank || 99)))
          : "—";

      const teamAliases = aliases.filter((a) => a.team_id === teamObj.team_id);

      return {
        team: teamObj,
        aliases: teamAliases,
        summary: {
          totalGames,
          wins,
          losses,
          winPct,
          avgPf,
          avgPa,
          mercyWins,
          mercyLosses,
          peakRating,
          bestRank
        },
        rankings: teamRankings,
        games: teamGames
      };
    },

    _executeOfflineFallbackSql(sql) {
      const ds = this.__dataset || {};
      const games = ds.games || [];
      const teams = ds.teams || [];
      const rankings = ds.rankings || [];
      const aliases = ds.team_aliases || [];
      const normSql = String(sql || "").toLowerCase();

      if (normSql.includes("group by season") && normSql.includes("mercy_rule")) {
        const bySeason = new Map();
        for (const g of games) {
          if (!bySeason.has(g.season)) {
            bySeason.set(g.season, { total: 0, mercy: 0, sumPts: 0, sumMargin: 0 });
          }
          const b = bySeason.get(g.season);
          b.total++;
          if (g.mercy_rule_flag) b.mercy++;
          b.sumPts += g.away_score + g.home_score;
          b.sumMargin += g.margin;
        }
        const objects = Array.from(bySeason.entries())
          .sort((a, b) => a[0] - b[0])
          .map(([season, b]) => ({
            season,
            total_games: b.total,
            mercy_games: b.mercy,
            mercy_rule_pct: Number(((b.mercy / b.total) * 100).toFixed(1)),
            avg_combined_pts: Number((b.sumPts / b.total).toFixed(1)),
            avg_margin: Number((b.sumMargin / b.total).toFixed(1))
          }));
        const columns = [
          "season",
          "total_games",
          "mercy_games",
          "mercy_rule_pct",
          "avg_combined_pts",
          "avg_margin"
        ];
        return {
          columns,
          objects,
          rows: objects.map((o) => columns.map((c) => o[c]))
        };
      }

      if (normSql.includes("group by league") || normSql.includes("group by association")) {
        const byLeague = new Map();
        for (const g of games) {
          if (!byLeague.has(g.league)) {
            byLeague.set(g.league, { total: 0, mercy: 0, sumPts: 0, sumMargin: 0 });
          }
          const b = byLeague.get(g.league);
          b.total++;
          if (g.mercy_rule_flag) b.mercy++;
          b.sumPts += g.away_score + g.home_score;
          b.sumMargin += g.margin;
        }
        const objects = Array.from(byLeague.entries()).map(([league, b]) => ({
          league,
          total_games: b.total,
          mercy_rule_pct: Number(((b.mercy / b.total) * 100).toFixed(1)),
          avg_combined_pts: Number((b.sumPts / b.total).toFixed(1)),
          avg_margin: Number((b.sumMargin / b.total).toFixed(1))
        }));
        const columns = [
          "league",
          "total_games",
          "mercy_rule_pct",
          "avg_combined_pts",
          "avg_margin"
        ];
        return {
          columns,
          objects,
          rows: objects.map((o) => columns.map((c) => o[c]))
        };
      }

      let sourceArr = games;
      if (normSql.includes("from teams") || normSql.includes("teams.parquet")) {
        sourceArr = teams;
      } else if (
        normSql.includes("from rankings") ||
        normSql.includes("tx_sixman_rankings.parquet")
      ) {
        sourceArr = rankings;
      } else if (
        normSql.includes("from team_aliases") ||
        normSql.includes("team_aliases.parquet")
      ) {
        sourceArr = aliases;
      }

      const columns = sourceArr.length > 0 ? Object.keys(sourceArr[0]) : [];
      return {
        columns,
        objects: sourceArr,
        rows: sourceArr.map((o) => columns.map((c) => o[c]))
      };
    }
  },

  destruct() {
    if (this.__worker) {
      this.__worker.terminate();
      this.__worker = null;
    }
    this.__conn = null;
    this.__db = null;
  }
});
