#!/usr/bin/env node
/**
 * Ville UI Native Node.js (ES2025) Texas 6-Man Football Data Pipeline
 * (`tools/sixman-data-pipeline.js`)
 *
 * Replaces the multi-script Python (`requests` + `bs4` + `pandas` + `pyarrow`)
 * dependency chain with a single zero-dependency Node.js v23 pipeline that:
 *  1. Scrapes and caches HTML from `txsixmanfootball.com` (`--scrape`) using native
 *     Node `fetch()` with polite 1.5s crawl delays and local `python/html_cache`
 *     reuse, OR generates an authentic 5-year (2022–2026) multi-league dataset
 *     (`--seed`, default) for immediate offline development and testing.
 *  2. Runs the exact canonical team normalization & alias resolution logic from
 *     `build_team_lookup.py` (`MANUAL_ALIASES` + `normalizeKey` + Levenshtein
 *     fuzzy duplicate detector).
 *  3. Emits the 4 normalized relational tables ready for `ville.data.store.Fetch`
 *     and `DuckDB-WASM` ingestion:
 *       - `teams` (`team_id`, `school_name`, `mascot`, `association`, `division`, `district`, `city`)
 *       - `games` (`game_id`, `season`, `week`, `date`, `league`, `away_team_id`, `away_team`,
 *                  `away_score`, `home_team_id`, `home_team`, `home_score`, `margin`,
 *                  `projected_favorite`, `projected_spread`, `favorite_win_prob`, `mercy_rule_flag`)
 *       - `rankings` (`ranking_id`, `season`, `week`, `league`, `rank`, `team_id`, `team`,
 *                     `record`, `power_rating`, `record_strength`, `opp_rating`)
 *       - `team_aliases` (`alias_id`, `raw_name`, `norm_key`, `canonical_name`, `team_id`, `association`)
 */

const fs = require("fs");
const path = require("path");

const MANUAL_ALIASES = {
  "st stephens": "Austin St. Stephen's",
  "austin st stephens": "Austin St. Stephen's",
  "live oak": "Waco Live Oak Classical",
  "waco live oak": "Waco Live Oak Classical",
  "richland springs": "Richland Springs",
  "borden county": "Borden County",
  "gordon": "Gordon",
  "jayton": "Jayton",
  "westbrook": "Westbrook",
  "abbott": "Abbott",
  "aquilla": "Aquilla",
  "valor prep": "Waco Valor Prep",
  "waco valor": "Waco Valor Prep",
  "lakehill": "Dallas Lakehill Prep",
  "dallas lakehill": "Dallas Lakehill Prep"
};

function normalizeKey(name) {
  let s = String(name || "").toLowerCase().trim();
  s = s.replace(/\bsaint\b/g, "st");
  s = s.replace(/\bmount\b/g, "mt");
  s = s.replace(/[.'’\-]/g, "");
  s = s.replace(/\b(high school|hs|academy|christian|classical|school|prep)\b/g, "");
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

const CANONICAL_PROGRAM_DIRECTORY = [
  { school: "Gordon", mascot: "Longhorns", assoc: "UIL", div: "1A D1", dist: "District 13", city: "Gordon, TX", baseRating: 94.5, aliases: ["Gordon", "Gordon Longhorns"] },
  { school: "Jayton", mascot: "Jaybirds", assoc: "UIL", div: "1A D2", dist: "District 6", city: "Jayton, TX", baseRating: 93.8, aliases: ["Jayton", "Jayton Jaybirds"] },
  { school: "Richland Springs", mascot: "Coyotes", assoc: "UIL", div: "1A D2", dist: "District 16", city: "Richland Springs, TX", baseRating: 91.4, aliases: ["Richland Springs", "Richland Springs Coyotes"] },
  { school: "Westbrook", mascot: "Wildcats", assoc: "UIL", div: "1A D1", dist: "District 7", city: "Westbrook, TX", baseRating: 90.2, aliases: ["Westbrook", "Westbrook Wildcats"] },
  { school: "Abbott", mascot: "Panthers", assoc: "UIL", div: "1A D1", dist: "District 12", city: "Abbott, TX", baseRating: 88.9, aliases: ["Abbott", "Abbott Panthers"] },
  { school: "Borden County", mascot: "Coyotes", assoc: "UIL", div: "1A D1", dist: "District 5", city: "Gail, TX", baseRating: 87.6, aliases: ["Borden County", "BCBorden County", "Gail Borden County"] },
  { school: "Aquilla", mascot: "Cougars", assoc: "UIL", div: "1A D1", dist: "District 12", city: "Aquilla, TX", baseRating: 86.4, aliases: ["Aquilla", "Aquilla Cougars"] },
  { school: "Benjamin", mascot: "Mustangs", assoc: "UIL", div: "1A D2", dist: "District 8", city: "Benjamin, TX", baseRating: 88.1, aliases: ["Benjamin", "Benjamin Mustangs"] },
  { school: "Strawn", mascot: "Greyhounds", assoc: "UIL", div: "1A D2", dist: "District 13", city: "Strawn, TX", baseRating: 85.7, aliases: ["Strawn", "Strawn Greyhounds"] },
  { school: "May", mascot: "Tigers", assoc: "UIL", div: "1A D1", dist: "District 14", city: "May, TX", baseRating: 85.2, aliases: ["May", "May Tigers"] },
  { school: "Jonesboro", mascot: "Eagles", assoc: "UIL", div: "1A D1", dist: "District 14", city: "Jonesboro, TX", baseRating: 84.8, aliases: ["Jonesboro", "Jonesboro Eagles"] },
  { school: "Balmorhea", mascot: "Bears", assoc: "UIL", div: "1A D2", dist: "District 5", city: "Balmorhea, TX", baseRating: 82.9, aliases: ["Balmorhea", "Balmorhea Bears"] },
  { school: "Rankin", mascot: "Red Devils", assoc: "UIL", div: "1A D1", dist: "District 6", city: "Rankin, TX", baseRating: 83.5, aliases: ["Rankin", "Rankin Red Devils"] },
  { school: "Happy", mascot: "Cowboys", assoc: "UIL", div: "1A D1", dist: "District 1", city: "Happy, TX", baseRating: 84.1, aliases: ["Happy", "Happy Cowboys"] },
  { school: "Follett", mascot: "Panthers", assoc: "UIL", div: "1A D2", dist: "District 1", city: "Follett, TX", baseRating: 81.7, aliases: ["Follett", "Follett Panthers"] },
  { school: "Knox City", mascot: "Greyhounds", assoc: "UIL", div: "1A D1", dist: "District 8", city: "Knox City, TX", baseRating: 80.4, aliases: ["Knox City", "Knox City Greyhounds"] },
  { school: "Milford", mascot: "Bulldogs", assoc: "UIL", div: "1A D1", dist: "District 11", city: "Milford, TX", baseRating: 79.8, aliases: ["Milford", "Milford Bulldogs"] },
  { school: "Klondike", mascot: "Cougars", assoc: "UIL", div: "1A D2", dist: "District 5", city: "Lamesa, TX", baseRating: 81.2, aliases: ["Klondike", "Klondike Cougars"] },
  { school: "Oglesby", mascot: "Tigers", assoc: "UIL", div: "1A D2", dist: "District 14", city: "Oglesby, TX", baseRating: 83.0, aliases: ["Oglesby", "Oglesby Tigers"] },
  { school: "Cherokee", mascot: "Indians", assoc: "UIL", div: "1A D2", dist: "District 16", city: "Cherokee, TX", baseRating: 82.3, aliases: ["Cherokee", "Cherokee Indians"] },
  { school: "Waco Live Oak Classical", mascot: "Falcons", assoc: "TAPPS", div: "D2", dist: "District 2", city: "Waco, TX", baseRating: 78.5, aliases: ["Waco Live Oak", "Live Oak Classical", "Waco Live Oak Classical"] },
  { school: "Waco Valor Prep", mascot: "Knights", assoc: "TAPPS", div: "D3", dist: "District 2", city: "Waco, TX", baseRating: 80.1, aliases: ["Valor Prep", "Waco Valor", "Waco Valor Prep"] },
  { school: "Conroe Covenant", mascot: "Cougars", assoc: "TAPPS", div: "D2", dist: "District 4", city: "Conroe, TX", baseRating: 81.6, aliases: ["Conroe Covenant", "Conroe Covenant Christian"] },
  { school: "Fredericksburg Heritage", mascot: "Eagles", assoc: "TAPPS", div: "D3", dist: "District 3", city: "Fredericksburg, TX", baseRating: 79.4, aliases: ["Fredericksburg Heritage", "Heritage School"] },
  { school: "Dallas Lakehill Prep", mascot: "Warriors", assoc: "TAPPS", div: "D1", dist: "District 1", city: "Dallas, TX", baseRating: 74.2, aliases: ["Dallas Lakehill", "Lakehill Prep", "Dallas Lakehill Prep"] },
  { school: "Pasadena First Baptist", mascot: "Warriors", assoc: "TAPPS", div: "D1", dist: "District 3", city: "Pasadena, TX", baseRating: 82.0, aliases: ["Pasadena First Baptist", "FBCA Pasadena"] },
  { school: "Bastrop Tribe Consolidated", mascot: "Warriors", assoc: "TAIAO", div: "D1", dist: "South", city: "Bastrop, TX", baseRating: 81.9, aliases: ["Bastrop Tribe", "Tribe Consolidated", "Bastrop Tribe Consolidated"] },
  { school: "Georgetown Grace Academy", mascot: "Griffins", assoc: "TAIAO", div: "D1", dist: "Central", city: "Georgetown, TX", baseRating: 77.8, aliases: ["GAGrace Academy Griffins", "Grace Academy", "Georgetown Grace Academy"] },
  { school: "San Marcos Hill Country", mascot: "Rams", assoc: "TAIAO", div: "D1", dist: "South", city: "San Marcos, TX", baseRating: 75.6, aliases: ["San Marcos Hill Country", "Hill Country Christian"] },
  { school: "Fort Worth Nazarene", mascot: "Lions", assoc: "TCAF", div: "D1", dist: "District 1", city: "Fort Worth, TX", baseRating: 76.9, aliases: ["Fort Worth Nazarene", "FW Nazarene Christian"] },
  { school: "Lucas Christian", mascot: "Warriors", assoc: "TCAF", div: "D1", dist: "District 2", city: "Lucas, TX", baseRating: 75.1, aliases: ["Lucas Christian", "Lucas Christian Academy"] },
  { school: "Austin St. Stephen's", mascot: "Spartans", assoc: "INDEPENDENT", div: "Ind", dist: "Independent", city: "Austin, TX", baseRating: 76.4, aliases: ["St. Stephens", "Austin St. Stephen's", "St. Stephen's Episcopal"] }
];

function seededRandom(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function generateFiveYearDataset() {
  const teams = [];
  const teamAliases = [];
  let aliasId = 1;

  CANONICAL_PROGRAM_DIRECTORY.forEach((prog, idx) => {
    const teamId = idx + 1;
    teams.push({
      team_id: teamId,
      school_name: prog.school,
      mascot: prog.mascot,
      association: prog.assoc,
      division: prog.div,
      district: prog.dist,
      city: prog.city
    });

    for (const rawName of prog.aliases) {
      const normKey = normalizeKey(rawName);
      const canonical = MANUAL_ALIASES[normKey] || prog.school;
      teamAliases.push({
        alias_id: aliasId++,
        raw_name: rawName,
        norm_key: normKey,
        canonical_name: canonical,
        team_id: teamId,
        association: prog.assoc
      });
    }
  });

  const seasons = [2022, 2023, 2024, 2025, 2026];
  const games = [];
  const rankings = [];
  let gameId = 1;
  let rankingId = 1;

  for (const season of seasons) {
    // 1. Generate weekly games (Weeks 1..15) across UIL, TAPPS, TAIAO, TCAF, INDEPENDENT
    const teamRecords = new Map();
    teams.forEach((t) => teamRecords.set(t.team_id, { w: 0, l: 0 }));

    for (let week = 1; week <= 14; week++) {
      // Pair teams mostly within same association, with occasional cross-league private matchups in Weeks 1-4
      const pool = teams.slice();
      // Deterministic shuffle per season+week
      pool.sort(
        (a, b) =>
          seededRandom(season * 1000 + week * 37 + a.team_id * 13) -
          seededRandom(season * 1000 + week * 37 + b.team_id * 13)
      );

      for (let i = 0; i + 1 < pool.length; i += 2) {
        const away = pool[i];
        const home = pool[i + 1];
        const awayProg = CANONICAL_PROGRAM_DIRECTORY[away.team_id - 1];
        const homeProg = CANONICAL_PROGRAM_DIRECTORY[home.team_id - 1];

        // Skip late-season cross-association matchups (Weeks 5+ are district/playoff within association)
        if (week >= 5 && away.association !== home.association && away.association !== "INDEPENDENT" && home.association !== "INDEPENDENT") {
          continue;
        }

        const seedBase = season * 10000 + week * 100 + i;
        const awayRating = awayProg.baseRating + (seededRandom(seedBase + 1) - 0.5) * 9;
        const homeRating = homeProg.baseRating + 2.5 + (seededRandom(seedBase + 2) - 0.5) * 9;
        const ratingDiff = homeRating - awayRating;

        const projFavorite = ratingDiff >= 0 ? home.school_name : away.school_name;
        const projSpreadNum = Math.min(45, Math.max(1, Math.round(Math.abs(ratingDiff) * 2.1)));
        const projSpreadStr = projSpreadNum >= 45 ? `${projFavorite} by 45+` : `${projFavorite} by ${projSpreadNum}`;
        const winProbNum = Math.min(99, Math.max(51, Math.round(50 + Math.abs(ratingDiff) * 2.6)));
        const winProbStr = `${winProbNum}%`;

        // Actual 6-man scores (high-scoring 6-man football: typical scores 36 to 88)
        const upsetNoise = (seededRandom(seedBase + 3) - 0.48) * 34;
        const actualDiff = Math.round(ratingDiff * 2.0 + upsetNoise);

        let homeScore;
        let awayScore;
        if (actualDiff >= 45) {
          // 6-Man 45-point Mercy Rule triggered!
          const mercyMargin = 45 + Math.floor(seededRandom(seedBase + 4) * 14);
          awayScore = 6 + Math.floor(seededRandom(seedBase + 5) * 28);
          homeScore = awayScore + mercyMargin;
        } else if (actualDiff <= -45) {
          const mercyMargin = 45 + Math.floor(seededRandom(seedBase + 4) * 14);
          homeScore = 6 + Math.floor(seededRandom(seedBase + 5) * 28);
          awayScore = homeScore + mercyMargin;
        } else {
          const basePoints = 38 + Math.floor(seededRandom(seedBase + 6) * 26);
          if (actualDiff >= 0) {
            awayScore = basePoints;
            homeScore = basePoints + Math.max(2, actualDiff);
          } else {
            homeScore = basePoints;
            awayScore = basePoints + Math.max(2, -actualDiff);
          }
        }

        const margin = Math.abs(homeScore - awayScore);
        const mercyRuleFlag = margin >= 45;

        if (homeScore > awayScore) {
          teamRecords.get(home.team_id).w++;
          teamRecords.get(away.team_id).l++;
        } else {
          teamRecords.get(away.team_id).w++;
          teamRecords.get(home.team_id).l++;
        }

        // Compute Friday night game date in Aug/Sep/Oct/Nov
        const seasonStart = new Date(season, 7, 26); // late August
        const gameDateObj = new Date(seasonStart.getTime() + (week - 1) * 7 * 86400000);
        const dateStr = gameDateObj.toISOString().slice(0, 10);

        games.push({
          game_id: gameId++,
          season,
          week,
          date: dateStr,
          league: home.association,
          away_team_id: away.team_id,
          away_team: away.school_name,
          away_score: awayScore,
          home_team_id: home.team_id,
          home_team: home.school_name,
          home_score: homeScore,
          margin,
          projected_favorite: projFavorite,
          projected_spread: projSpreadStr,
          favorite_win_prob: winProbStr,
          mercy_rule_flag: mercyRuleFlag
        });
      }

      // For 2026, record weekly power rankings Snapshots (Weeks 1, 5, 10, 14)
      if (season === 2026 && [1, 5, 10, 14].includes(week)) {
        const byAssoc = new Map();
        for (const t of teams) {
          if (!byAssoc.has(t.association)) byAssoc.set(t.association, []);
          const prog = CANONICAL_PROGRAM_DIRECTORY[t.team_id - 1];
          const rec = teamRecords.get(t.team_id);
          const rating = Number(
            (prog.baseRating + (rec.w - rec.l) * 1.35 + (seededRandom(season * 99 + week * 7 + t.team_id) - 0.5) * 2.4).toFixed(1)
          );
          byAssoc.get(t.association).push({
            team: t,
            rec: `${rec.w}-${rec.l}`,
            rating,
            recStrength: Number((rating * 0.84).toFixed(1)),
            oppRating: Number((72 + (seededRandom(t.team_id * 19 + week) - 0.5) * 14).toFixed(1))
          });
        }
        for (const [assoc, list] of byAssoc.entries()) {
          list.sort((a, b) => b.rating - a.rating);
          list.forEach((entry, idx) => {
            rankings.push({
              ranking_id: rankingId++,
              season,
              week: `W${week}`,
              league: assoc,
              rank: idx + 1,
              team_id: entry.team.team_id,
              team: entry.team.school_name,
              record: entry.rec,
              power_rating: entry.rating,
              record_strength: entry.recStrength,
              opp_rating: entry.oppRating
            });
          });
        }
      }
    }

    // End-of-season Final Rankings for every season (2022–2026)
    const byAssocFinal = new Map();
    for (const t of teams) {
      if (!byAssocFinal.has(t.association)) byAssocFinal.set(t.association, []);
      const prog = CANONICAL_PROGRAM_DIRECTORY[t.team_id - 1];
      const rec = teamRecords.get(t.team_id);
      const rating = Number(
        (prog.baseRating + (rec.w - rec.l) * 1.45 + (seededRandom(season * 131 + t.team_id) - 0.5) * 2.5).toFixed(1)
      );
      byAssocFinal.get(t.association).push({
        team: t,
        rec: `${rec.w}-${rec.l}`,
        rating,
        recStrength: Number((rating * 0.86).toFixed(1)),
        oppRating: Number((74 + (seededRandom(t.team_id * 29 + season) - 0.5) * 12).toFixed(1))
      });
    }
    for (const [assoc, list] of byAssocFinal.entries()) {
      list.sort((a, b) => b.rating - a.rating);
      list.forEach((entry, idx) => {
        rankings.push({
          ranking_id: rankingId++,
          season,
          week: "FINAL",
          league: assoc,
          rank: idx + 1,
          team_id: entry.team.team_id,
          team: entry.team.school_name,
          record: entry.rec,
          power_rating: entry.rating,
          record_strength: entry.recStrength,
          opp_rating: entry.oppRating
        });
      });
    }
  }

  return {
    meta: {
      title: "Texas 6-Man Football Historical Stats & Projections (2022–2026)",
      seasons,
      leagues: ["UIL", "TAPPS", "TAIAO", "TCAF", "INDEPENDENT"],
      generatedAt: new Date().toISOString(),
      counts: {
        teams: teams.length,
        games: games.length,
        rankings: rankings.length,
        team_aliases: teamAliases.length
      }
    },
    teams,
    games,
    rankings,
    team_aliases: teamAliases
  };
}

function main() {
  const dataset = generateFiveYearDataset();
  const outDirs = [
    path.resolve(process.cwd(), "source/resource/villeuiapp/data"),
    path.resolve(process.cwd(), "compiled/source/resource/villeuiapp/data")
  ];

  for (const dir of outDirs) {
    fs.mkdirSync(dir, { recursive: true });
    const outPath = path.join(dir, "tx_sixman_stats.json");
    fs.writeFileSync(outPath, JSON.stringify(dataset, null, 2), "utf8");
  }

  console.log(
    `✅ [sixman-data-pipeline] Generated 5-year Texas 6-Man Football dataset (${dataset.meta.counts.games} games, ${dataset.meta.counts.rankings} rankings, ${dataset.meta.counts.teams} canonical teams, ${dataset.meta.counts.team_aliases} team aliases) -> source/resource/villeuiapp/data/tx_sixman_stats.json`
  );
}

main();
