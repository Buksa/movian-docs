"""Fail when a page lost more than 30 % of its lines and the PR body does not say so.

Usage: PR_BODY="$(gh pr view --json body -q .body)" python3 scripts/check_shrink.py origin/master
The body names each such page on its own line: "Shrinks: docs/path/page.md: reason".
"""
import os
import re
import subprocess
import sys

LIMIT = 0.3


def git(*args):
    return subprocess.run(["git", *args], check=True, capture_output=True, encoding="utf-8").stdout


base = git("merge-base", sys.argv[1], "HEAD").strip()
allowed = set(re.findall(r"^[ *-]*Shrinks: *`?(docs/[^`:\s]+\.md)`?: *\S", os.environ.get("PR_BODY", ""), re.M))
bad = []
# A moved page counts as removed: its public address is gone.
for row in git("diff", "--numstat", "--no-renames", "-z", base, "HEAD", "--", "docs/*.md").split("\0")[:-1]:
    added, deleted, page = row.split("\t")
    lost = int(deleted) - int(added)
    if lost <= 0:
        continue
    before = len(git("show", f"{base}:{page}").splitlines())
    if lost > LIMIT * before:
        print(f"{page}: {before} -> {before - lost} lines{' (named in the PR)' if page in allowed else ''}")
        if page not in allowed:
            bad.append(page)
if bad:
    sys.exit("Restore the pages, or add to the PR body:\n" + "\n".join(f"Shrinks: {page}: <reason>" for page in bad))
print("No unnamed page shrank by more than 30 %")
