import os
import re
import time
import requests
import pandas as pd
from bs4 import BeautifulSoup

SEASONS = [2022, 2023, 2024, 2025, 2026]
WEEKS = range(1, 18)
LEAGUES = ["uil", "tapps", "taiao", "tcaf", "independent"]
CACHE_DIR = "html_cache"
os.makedirs(CACHE_DIR, exist_ok=True)

HEADERS = {"User-Agent": "Mozilla/5.0 (DemoAppDataCollector/1.0)"}

def fetch_page(season: int, week: int, league: str) -> str | None:
    cache_path = os.path.join(CACHE_DIR, f"{league}_{season}_w{week}.html")
    if os.path.exists(cache_path):
        with open(cache_path, "r", encoding="utf-8") as f:
            return f.read()

    # Exact path pattern used by TX Six-Man Football
    url = f"https://txsixmanfootball.com/results/{season}/{week}/{league}"
    resp = requests.get(url, headers=HEADERS, timeout=15)
    if resp.status_code != 200:
        return None

    with open(cache_path, "w", encoding="utf-8") as f:
        f.write(resp.text)
    time.sleep(1.5)  # Polite crawl delay
    return resp.text

def parse_games(html: str, season: int, week: int, league: str) -> list[dict]:
    soup = BeautifulSoup(html, "html.parser")
    games = []
    text_lines = [line.strip() for line in soup.get_text("\n").splitlines() if line.strip()]

    # Matches lines like: "Richland Springs vs Jayton, 54 to 99."
    score_pattern = re.compile(r"^(.+?)\s+vs\s+(.+?),\s+(\d+)\s+to\s+(\d+)\.$")
    # Matches lines like: "Projected: Jayton by 14 · 72% chance to win · Final: Jayton by 45"
    proj_pattern = re.compile(r"Projected:\s+(.+?)\s+by\s+(\d+\+?)\s+·\s+([<>]?\d+)%\s+chance")

    for i, line in enumerate(text_lines):
        match = score_pattern.match(line)
        if not match:
            continue

        away_team, home_team, away_score, home_score = match.groups()
        away_score, home_score = int(away_score), int(home_score)

        # Look ahead a few lines for projection metadata
        proj_fav, proj_margin, win_prob = None, None, None
        for lookahead in text_lines[i + 1 : i + 6]:
            pmatch = proj_pattern.search(lookahead)
            if pmatch:
                proj_fav, proj_margin, win_prob = pmatch.groups()
                break

        games.append({
            "season": season,
            "week": week,
            "league": league.upper(),
            "away_team": away_team,
            "home_team": home_team,
            "away_score": away_score,
            "home_score": home_score,
            "margin": abs(home_score - away_score),
            "mercy_rule": abs(home_score - away_score) >= 45,
            "projected_favorite": proj_fav,
            "projected_margin": proj_margin,
            "favorite_win_prob": win_prob,
        })

    return games

if __name__ == "__main__":
    all_games = []
    for season in SEASONS:
        for week in WEEKS:
            for league in LEAGUES:
                html = fetch_page(season, week, league)
                if html:
                    parsed = parse_games(html, season, week, league)
                    all_games.extend(parsed)
                    print(f"Season {season} Week {week} ({league.upper()}): {len(parsed)} games")

    df = pd.DataFrame(all_games).drop_duplicates(
        subset=["season", "week", "away_team", "home_team"]
    )
    df.to_parquet("tx_sixman_games.parquet", index=False)
    print(f"Saved {len(df)} unique games to tx_sixman_games.parquet")
