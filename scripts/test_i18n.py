"""Validate language controls, translated pages and fallback in the built handbook."""
from html.parser import HTMLParser
from pathlib import Path
import json
import sys
from urllib.parse import urljoin, urlsplit

root = Path(sys.argv[1] if len(sys.argv) > 1 else "site")
docs = Path("docs")


class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.lang = None
        self.fallback = False
        self.canonical = None
        self.switch = {}
        self.links = []
        self.feed(file.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == "html":
            self.lang = attr.get("lang")
        if tag == "link" and attr.get("rel") == "canonical":
            self.canonical = attr.get("href")
        if tag == "a" and attr.get("href"):
            self.links.append(attr["href"])
        if tag == "a" and "md-select__link" in attr.get("class", "").split():
            self.switch[attr["hreflang"]] = attr["href"]
        if tag == "aside" and "data-translation-fallback" in attr:
            self.fallback = True


def output_path(src):
    path = src.relative_to(docs)
    stem = path.name.removesuffix(".md").removesuffix(".ru")
    return path.parent if stem in {"README", "index"} else path.parent / stem


translations = {output_path(p) for p in docs.rglob("*.ru.md")}
assert {Path("."), Path("guides/devkit"), Path("guides/plugin-lab"),
        Path("guides/ai-assisted-development"),
        Path("plugins/examples/settings-lab")} <= translations

en_home = Page(root / "index.html")
base = en_home.canonical
for locale, prefix in (("en", Path(".")), ("ru", Path("ru"))):
    for src in docs.rglob("*.md"):
        if src.name.endswith(".ru.md"):
            continue
        path = output_path(src)
        page = Page(root / prefix / path / "index.html")
        assert page.lang == locale, (src, locale, page.lang)
        assert page.fallback == (locale == "ru" and path not in translations), (src, locale)
        for alt, alt_prefix in (("en", Path(".")), ("ru", Path("ru"))):
            route = (alt_prefix / path).as_posix()
            expected = urljoin(base, f"{route}/" if route != "." else "")
            actual = urljoin(page.canonical, page.switch[alt])
            assert urlsplit(actual) == urlsplit(expected), (src, locale, alt, actual, expected)

search = json.loads((root / "search/search_index.json").read_text(encoding="utf-8"))
assert set(search["config"]["lang"]) == {"en", "ru"}
locations = {entry["location"] for entry in search["docs"]}
assert {"", "ru/", "guides/devkit/", "ru/guides/devkit/"} <= locations
for page_path, artifacts in {
    "guides/plugin-lab": ("lab/plugin.json", "lab/main.js", "lab/views/fixture.json"),
    "plugins/examples/settings-lab": ("settings-lab/plugin.json", "settings-lab/main.js"),
}.items():
    for prefix in (Path("."), Path("ru")):
        page = Page(root / prefix / page_path / "index.html")
        targets = {urljoin(page.canonical, href) for href in page.links}
        for artifact in artifacts:
            p = Path("plugins/examples") / artifact
            assert urljoin(base, p.as_posix()) in targets, (page_path, prefix, p)
            assert (root / p).read_bytes() == (docs / p).read_bytes(), p
print(f"Language switches, search, shared fixtures and {len(translations)} RU translations passed.")
