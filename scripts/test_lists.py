"""Fail when a list in docs/ would not be shown as a list on the built site."""
from pathlib import Path
import html
import re

bad = []
# Python-Markdown needs a blank line before a list, or it joins the items into one line.
for file in sorted(Path("site").rglob("*.html")):
    text = re.sub(r"<(pre|code|script|style)\b.*?</\1>", "", file.read_text(encoding="utf-8"), flags=re.S)
    for block in re.findall(r"<(?:p|li|dd|td)>([^<]*(?:<(?!/?(?:p|li|ul|ol|dd|td)\b)[^<]*)*)", text):
        glued = re.search(r"\n *(?:[-*+]|\d+\.) .*", block)
        if glued:
            bad.append(f"{file}: no blank line before the list: {html.unescape(glued[0].strip())[:80]}")

# It also needs nested items indented by 4 spaces, or it puts them on the parent's level.
for file in sorted(Path("docs").rglob("*.md")):
    fence = None
    for number, line in enumerate(file.read_text(encoding="utf-8").splitlines(), 1):
        mark = re.match(r" *(`{3,}|~{3,})", line)
        if fence:
            if mark and mark[1].startswith(fence) and line.strip() == mark[1]:
                fence = None
        elif mark:
            fence = mark[1]
        elif re.match(r" {1,3}(?:[-*+]|\d+\.) ", line):
            bad.append(f"{file}:{number}: indent nested items by 4 spaces")

assert not bad, "\n".join([f"{len(bad)} broken lists", *bad[:40]])
