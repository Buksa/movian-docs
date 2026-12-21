"""Check rendered page coverage and historical labeling after MkDocs builds."""

import argparse
import sys
from html.parser import HTMLParser
from pathlib import Path

from docs_status import CURRENT_PAGES


class ArchiveLabel(HTMLParser):
    """Read the generated admonition title, not a sidebar label."""

    def __init__(self):
        super().__init__()
        self.in_title = False
        self.historical = False

    def handle_starttag(self, tag, attrs):
        self.in_title = tag == "p" and "admonition-title" in dict(attrs).get(
            "class", ""
        ).split()

    def handle_data(self, data):
        if self.in_title and data.strip() == "Historical reference":
            self.historical = True

    def handle_endtag(self, tag):
        if tag == "p":
            self.in_title = False


def check(site):
    docs = Path(__file__).resolve().parents[1] / "docs"
    pages = {p.relative_to(docs).as_posix() for p in docs.rglob("*.md")}
    errors = [f"missing current source: {name}" for name in sorted(CURRENT_PAGES - pages)]
    outputs = {}
    for source in sorted(pages):
        path = Path(source)
        output = (
            path.parent / "index.html"
            if path.name in {"README.md", "index.md"}
            else path.with_suffix("") / "index.html"
        )
        if output in outputs:
            errors.append(f"URL collision: {source} and {outputs[output]} → {output}")
            continue
        outputs[output] = source
        try:
            html = (site / output).read_text(encoding="utf-8")
        except OSError:
            errors.append(f"missing rendered page: {source} → {output}")
            continue
        label = ArchiveLabel()
        label.feed(html)
        if label.historical != (source not in CURRENT_PAGES):
            errors.append(f"incorrect historical label: {source}")
    for error in errors:
        print(error, file=sys.stderr)
    if errors:
        return 1
    print(f"Checked {len(pages)} rendered pages ({len(CURRENT_PAGES)} current).")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", type=Path)
    sys.exit(check(parser.parse_args().site))
