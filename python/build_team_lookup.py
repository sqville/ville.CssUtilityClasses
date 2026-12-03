import re
from difflib import get_close_matches
import pandas as pd

# 1. Explicit overrides for known Texas 6-man naming variations
MANUAL_ALIASES = {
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
}

def normalize_key(name: str) -> str:
    """Creates a standardized join key by stripping punctuation, prefixes, and common suffixes."""
    s = str(name).lower().strip()
    # Standardize Saint / St. and Mount / Mt.
    s = re.sub(r"\bsaint\b", "st", s)
    s = re.sub(r"\bmount\b", "mt", s)
    # Remove periods, apostrophes, hyphens
    s = re.sub(r"[.'’\-]", "", s)
    # Remove common school suffixes that appear inconsistently
    s = re.sub(r"\b(high school|hs|academy|christian|classical|school|prep)\b", "", s)
    # Collapse extra whitespace
    s = re.sub(r"\s+", " ", s).strip()
    return s

if __name__ == "__main__":
    games = pd.read_parquet("tx_sixman_games.parquet")
    rankings = pd.read_parquet("tx_sixman_rankings.parquet")

    # Gather all raw team strings across both datasets
    raw_teams = pd.unique(
        pd.concat([games["away_team"], games["home_team"], rankings["team"]])
        .dropna()
    )

    records = []
    for raw in sorted(raw_teams):
        norm_key = normalize_key(raw)
        canonical_name = MANUAL_ALIASES.get(norm_key, raw.strip())
        records.append({
            "raw_name": raw,
            "norm_key": norm_key,
            "canonical_name": canonical_name,
        })

    lookup_df = pd.DataFrame(records)

    # Group variants that share the same norm_key to pick one consistent canonical_name
    canonical_map = (
        lookup_df.groupby("norm_key")["canonical_name"]
        .agg(lambda x: x.mode().iloc[0])  # picks most frequent spelling if not in MANUAL_ALIASES
        .to_dict()
    )
    lookup_df["canonical_name"] = lookup_df["norm_key"].map(canonical_map)

    # Assign clean integer team_ids
    unique_canonicals = sorted(lookup_df["canonical_name"].unique())
    id_map = {name: idx + 1 for idx, name in enumerate(unique_canonicals)}
    lookup_df["team_id"] = lookup_df["canonical_name"].map(id_map)

    # Flag close fuzzy matches so you can inspect edge cases (e.g., city prefix differences)
    print("--- Potential Fuzzy Duplicates to Review ---")
    for i, name in enumerate(unique_canonicals):
        matches = get_close_matches(name, unique_canonicals[i + 1 :], n=2, cutoff=0.82)
        if matches:
            print(f"  {name}  <-->  {matches}")

    # Save 1) raw-to-ID mapping table and 2) clean teams dimension table
    lookup_df.to_parquet("team_aliases.parquet", index=False)

    teams_dim = (
        lookup_df[["team_id", "canonical_name"]]
        .drop_duplicates()
        .sort_values("team_id")
    )
    teams_dim.to_parquet("teams.parquet", index=False)
    print(f"\nSaved {len(teams_dim)} canonical teams and {len(lookup_df)} aliases.")
