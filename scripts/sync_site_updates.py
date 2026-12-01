#!/usr/bin/env python3
"""Copy the newest three published notices from the archive to the homepage."""

import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
START = "<!-- site-update-entries:start -->"
END = "<!-- site-update-entries:end -->"
ENTRY = re.compile(r'<a class="recent-tool-item site-update-item" href="([^"]+)">.*?</a>', re.S)


def bounds(html):
    if html.count(START) != 1 or html.count(END) != 1:
        raise ValueError("Expected one pair of site update markers.")
    start = html.index(START) + len(START)
    end = html.index(END, start)
    return start, end


def home_card(match):
    href = match[1]
    if not href.startswith("../"):
        raise ValueError(f"Archive update link must start with ../: {href}")
    target = href[3:]
    if not target.startswith("#"):
        target = "./" + target
    return (match[0].replace(f'href="{href}"', f'href="{target}"', 1)
            .replace("<h2>", "<h4>").replace("</h2>", "</h4>"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check without changing files.")
    args = parser.parse_args()
    archive = (ROOT / "site-updates/index.html").read_text(encoding="utf-8")
    begin, end = bounds(archive)
    entries = archive[begin:end]
    cards = list(ENTRY.finditer(entries))
    if not cards or ENTRY.sub("", entries).strip():
        raise ValueError("Archive update entries must follow the existing card format.")
    featured = "\n".join(home_card(card) for card in cards[:3])
    path = ROOT / "index.html"
    home = path.read_text(encoding="utf-8")
    begin, end = bounds(home)
    result = home[:begin] + "\n" + featured + "\n" + home[end:]
    if result == home:
        return
    if args.check:
        parser.exit(1, "Homepage notices out of date. Run python3 scripts/sync_site_updates.py.\n")
    path.write_bytes(result.encode("utf-8"))


if __name__ == "__main__":
    main()
