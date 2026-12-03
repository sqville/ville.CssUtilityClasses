import os
import re
import time
from io import StringIO
import requests
import pandas as pd

SEASONS = [2022, 2023, 2024, 2025]
CURRENT_SEASON = 2026
CURRENT_WEEKS = range(1, 16)
LEAGUES = ["uil", "tapps", "taiao", "tcaf", "independent"]
CACHE_DIR = "rankings_cache"
os.makedirs(CACHE_DIR, exist_ok=True)

HEADERS = {"User-Agent": "Mozilla/5.0 (DemoAppDataCollector/1.0)"}

def fetch_rankings_html(url: str, cache_name: str) -> str | None:
    cache_path = os.path.join(CACHE_DIR, cache_name)
    if os.path.exists(cache_path):
        with open(cache_path, "r", encoding="utf-8") as f:
            return f.read()

    resp = requests.get(url, headers=HEADERS, timeout=15)
    if resp.status_code != 200:
        return None

    with open(cache_path, "w", encoding="utf-8") as f:
        f.write(resp.text)
    time.sleep(1.5)
    return resp.text

def parse_rankings_table(html: str, season: int, week: int | str, league: str) -> pd.DataFrame | None:
    try:
        tables = pd.read_html(StringIO(html))
    except ValueError:
        return None

    if not tables:
        return None

    df = tables[0].copy()

    # Extract leading integer rank from strings like "1–steady since last week" or "3▲1up"
    df["rank"] = df["#"].astype(str).str.extract(r"^(\d+)").astype(int)

    # Clean team name (strips trailing metadata like "Rank range #1..." if concatenated)
    df["team"] = (
        df["Team"]
        .astype(str)
        .str.split("Rank range")
        .str[0]
        .str.replace(r"^[A-Z]{2}(?=[A-Z][a-z])", "", regex=True)  # strips 2-letter badge prefix
        .str.strip()
    )

    # Extract numeric rating from strings like "+78.2±8give or take"
    df["rating"] = (
        df["Rating"]
        .astype(str)
        .str.replace("−", "-")
        .str.extract(r"([+-]?\d+\.?\d*)")
        .astype(float)
    )

    df["season"] = season
    df["week"] = str(week)
    df["league"] = league.upper()
    df["record"] = df["W-L"].astype(str).str.strip()

    return df[["season", "week", "league", "rank", "team", "record", "rating"]]

if __name__ == "__main__":
    frames = []

    # 1. Historical final season rankings (2022-2025)
    for season in SEASONS:
        for league in LEAGUES:
            url = f"https://txsixmanfootball.com/rankings/season/{season}/{league}"
            html = fetch_rankings_html(url, f"season_{season}_{league}.html")
            if html:
                parsed = parse_rankings_table(html, season, "final", league)
                if parsed is not None:
                    frames.append(parsed)
                    print(f"Final {season} {league.upper()}: {len(parsed)} teams")

    # 2. Current season weekly rankings (2026)
    for week in CURRENT_WEEKS:
        for league in LEAGUES:
            url = f"https://txsixmanfootball.com/rankings/week/{week}/{league}"
            html = fetch_rankings_html(url, f"week_{CURRENT_SEASON}_w{week}_{league}.html")
            if html:
                parsed = parse_rankings_table(html, CURRENT_SEASON, week, league)
                if parsed is not None:
                    frames.append(parsed)
                    print(f"{CURRENT_SEASON} Week {week} {league.upper()}: {len(parsed)} teams")

    final_df = pd.concat(frames, ignore_index=True)
    final_df.to_parquet("tx_sixman_rankings.parquet", index=False)
    print(f"Saved {len(final_df)} ranking rows to tx_sixman_rankings.parquet")
