"""Mark historical material without moving pages or changing their URLs."""

from posixpath import dirname, relpath

CURRENT_PAGES = frozenset(
    {
        "index.md",
        "installation/README.md",
        "architecture/overview.md",
        "plugins/README.md",
        "ui/README.md",
        "guides/current-devkit.md",
        "meta/current-status.md",
        "tests/README.md",
        "CONTRIBUTING.md",
    }
)


def on_page_markdown(markdown, *, page, config, files):
    source = page.file.src_uri
    if source in CURRENT_PAGES:
        return markdown
    status = relpath("meta/current-status.md", start=dirname(source) or ".")
    return (
        '!!! note "Historical reference"\n'
        "    This page is preserved for earlier versions. Its commands, examples\n"
        "    and compatibility claims have not been revalidated.\n"
        f"    Start with the [current documentation and evidence]({status}).\n\n"
        + markdown
    )
