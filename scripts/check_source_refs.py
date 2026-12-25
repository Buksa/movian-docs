"""Check that source paths and player options named in docs/ exist in the C player.

  check_source_refs.py [CLONE]    CLONE: a local Buksa/movian clone; without it the commit is fetched
  check_source_refs.py --self-test

It proves only that a name exists, not that the sentence around it is true.
"""
from pathlib import Path
import re
import subprocess
import sys
import tempfile

REPO = "https://github.com/Buksa/movian.git"
COMMIT = "179507b929a3fe68d88753e8dc989f90acf93652"  # movian6; raise it when pages are checked against a newer core
PLACEHOLDERS = {"src/path/to/file.c"}

# src/x, movian/src/x, or a GitHub link into Buksa/movian
PATH = re.compile(r"(?:(?<![\w/.-])(?:movian/)?|github\.com/Buksa/movian/(?:blob|tree)/[^/\s]+/)((?:src|glwskins|support|ext|res|arch)/[\w./+-]+)(?![\w./+*<{-])")
COMMAND = re.compile(r"(?<![\w-])movian((?: +[^\s|;&`#]+)+)")
OPTION = re.compile(r"(?<= )--?[a-zA-Z][\w-]*")


def with_folders(files):
    return set(files) | {str(parent) for name in files for parent in Path(name).parents}


def problems(text, known, submodules, options):
    for number, line in enumerate(text.splitlines(), 1):
        for path in PATH.findall(line):
            path = path.rstrip("./")
            if path in PLACEHOLDERS or path in known or f"src/{path}" in known:
                continue
            if not any(path == s or path.startswith(s + "/") for s in submodules):
                yield number, f"no such path: {path}"
        for command in COMMAND.findall(line):
            for option in OPTION.findall(command):
                if option not in options:
                    yield number, f"no such player option: {option}"


def source(clone):
    def git(*args):
        return subprocess.run(["git", "-C", clone, *args], check=True, capture_output=True, text=True).stdout
    entries = [line.split(None, 3) for line in git("ls-tree", "-r", COMMIT).splitlines()]
    options = set(re.findall(r'strcmp\(argv\[0\], "(-[^"]+)"', git("show", f"{COMMIT}:src/main.c")))
    assert options, "no options found in src/main.c"
    return with_folders([e[3] for e in entries]), [e[3] for e in entries if e[1] == "commit"], options


def self_test():
    def check(text):
        return list(problems(text, with_folders(["src/main.c", "src/arch/arch.h", "ext/libav"]), ["ext/libav"], {"--skin", "-d"}))
    for good in ("`src/main.c:12`", "see src/arch/.", "movian/src/main.c", "https://github.com/x/plugin/blob/abc/src/gone.js", "arch/arch.h", "ext/libav/x.c", "src/ui/glw_*.c",
                 "movian -d --skin a | grep --color x", "./movian --skin x", "mdev run --name x", "movian-isolated up --out F"):
        assert not check(good), good
    for bad in ("`src/gone.c`", "movian/src/gone.c", "(https://github.com/Buksa/movian/blob/abc/src/gone.c)", "movian --version", "`./movian -d --gone`"):
        assert len(check(bad)) == 1, bad
    print("Source reference self-test passed")


def main(args):
    if args == ["--self-test"]:
        return self_test()
    with tempfile.TemporaryDirectory() as tmp:
        clone = args[0] if args else tmp
        if not args:
            for command in (["init", "-q"], ["remote", "add", "origin", REPO],
                            ["fetch", "-q", "--depth=1", "--filter=blob:none", "origin", COMMIT]):
                subprocess.run(["git", "-C", tmp, *command], check=True)
        known = source(clone)
    bad = 0
    for page in sorted(Path("docs").rglob("*.md")):
        for number, problem in problems(page.read_text(encoding="utf-8"), *known):
            print(f"{page}:{number}: {problem}")
            bad += 1
    print(f"Source references: {bad} problems")
    return bool(bad)


sys.exit(main(sys.argv[1:]))
