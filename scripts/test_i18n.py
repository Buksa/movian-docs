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


# The test tree also contains scripts and local results, not handbook pages.
assert {p.relative_to(root / "tests").as_posix()
        for p in (root / "tests").rglob("*") if p.is_file()} == {"index.html"}


def published(src):
    path = src.relative_to(docs)
    return path.parts[0] != "tests" or path in {Path("tests/README.md"), Path("tests/README.ru.md")}


translations = {output_path(p) for p in docs.rglob("*.ru.md") if published(p)}
assert {Path("."), Path("guides/devkit"), Path("guides/plugin-lab"),
        Path("guides/ai-assisted-development"),
        Path("installation"), Path("guides/building-first-plugin"),
        Path("guides/debugging-plugins"), Path("guides/plugin-workflow"),
        Path("examples-templates/project-templates/basic-plugin"),
        Path("examples-templates/project-templates/content-provider"),
        Path("ui/examples"), Path("ui/theming/examples/minimal-skin"),
        Path("plugins/examples/settings-lab")} <= translations

en_home = Page(root / "index.html")
base = en_home.canonical
for locale, prefix in (("en", Path(".")), ("ru", Path("ru"))):
    for src in docs.rglob("*.md"):
        if src.name.endswith(".ru.md") or not published(src):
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
    "plugins/examples/lab": ("plugin.json", "main.js", "views/fixture.json", "views/title.view"),
    "plugins/examples/settings-lab": ("plugin.json", "main.js"),
    "examples-templates/project-templates/basic-plugin": ("plugin.json", "main.js"),
    "examples-templates/project-templates/content-provider": ("plugin.json", "main.js"),
    "ui/examples": ("fixture.json", "basic-layout.view", "lists-and-grids.view",
                    "text-and-images.view", "interactive-elements.view"),
    "ui/theming/examples/minimal-skin": ("universe.view", "theme.view", "pages/home.view"),
}.items():
    for prefix in (Path("."), Path("ru")):
        article = "guides/plugin-lab" if page_path == "plugins/examples/lab" else page_path
        page = Page(root / prefix / article / "index.html")
        targets = {urljoin(page.canonical, href) for href in page.links}
        for artifact in artifacts:
            p = Path(page_path) / artifact
            assert urljoin(base, p.as_posix()) in targets, (page_path, prefix, p)
            assert (root / p).read_bytes() == (docs / p).read_bytes(), p
print(f"Language switches, search, shared fixtures and {len(translations)} RU translations passed.")
