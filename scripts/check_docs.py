"""Verify the documentation inventory and the generated site's page URLs."""

import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
import posixpath
import subprocess
import sys


class Article(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.inside = False
        self.links = set()
        self.ids = set()
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "article":
            self.inside = True
        if self.inside and tag == "a" and attrs.get("href"):
            self.links.add(attrs["href"])
        if self.inside and attrs.get("id"):
            self.ids.add(attrs["id"])

    def handle_endtag(self, tag):
        if tag == "article":
            self.inside = False


def url_path(source):
    path = Path(source)
    if path.name in {"README.md", "index.md"}:
        return path.parent
    return path.with_suffix("")


def check(site):
    root = Path(__file__).resolve().parents[1]
    docs = root / "docs"
    inventory = json.loads((root / "scripts/docs-inventory.json").read_text(encoding="utf-8"))
    pages = {p.relative_to(docs).as_posix() for p in docs.rglob("*.md")}
    tracked = set(
        subprocess.check_output(
            ["git", "ls-files", "--", "*.md"], cwd=root, text=True
        ).splitlines()
    )
    repo_pages = {name for name in tracked if not name.startswith("docs/")}
    errors = [
        f"unclassified or missing site source: {name}"
        for name in sorted(pages ^ set(inventory["pages"]))
    ]
    errors.extend(
        f"unclassified or missing repository document: {name}"
        for name in sorted(repo_pages ^ set(inventory["repo_only"]))
    )
    outputs = {}
    current = moved = 0
    for source in sorted(pages & set(inventory["pages"])):
        folder = url_path(source)
        output = folder / "index.html"
        if output in outputs:
            errors.append(f"URL collision: {source} and {outputs[output]} → {output}")
            continue
        outputs[output] = source
        try:
            html = (site / output).read_text(encoding="utf-8")
        except OSError:
            errors.append(f"missing rendered page: {source} → {output}")
            continue
        article = Article(html)
        role = inventory["pages"][source]
        if role["kind"] == "current":
            current += 1
            if "This topic is now maintained in the" in html:
                errors.append(f"current page is only a route: {source}")
        elif role["kind"] == "moved":
            moved += 1
            target = role["to"]
            expected = posixpath.relpath(url_path(target), start=folder).rstrip("/") + "/"
            if expected == "./":
                expected = "./"
            if (inventory["pages"].get(target, {}).get("kind") != "current"
                    or expected not in article.links):
                errors.append(f"no valid current guide link: {source} → {target}")
            if ("This topic is now maintained in the" not in html
                    or not any("github.com/Buksa/movian-docs/blob/" in l for l in article.links)):
                errors.append(f"missing move notice or old source: {source}")
        else:
            errors.append(f"invalid disposition: {source}")
    for name, kind in inventory["repo_only"].items():
        if kind not in {"project", "historical"} or not (root / name).is_file():
            errors.append(f"invalid repository disposition: {name}")
    for error in errors:
        print(error, file=sys.stderr)
    if errors:
        return 1
    print(f"Checked {len(pages)} rendered pages ({current} current, {moved} moved) "
          f"and {len(repo_pages)} repository-only documents.")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", type=Path)
    sys.exit(check(parser.parse_args().site))
