"""check_shrink.py on a small repository of its own."""
from pathlib import Path
import os
import subprocess
import sys
import tempfile

script = Path(__file__).with_name("check_shrink.py").resolve()
# A git hook exports GIT_DIR, which would point these commands at the real repository.
env = {key: value for key, value in os.environ.items() if not key.startswith("GIT_")}
env.update(GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1")

with tempfile.TemporaryDirectory() as tmp:
    def git(*args):
        subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@example.com", *args],
                       cwd=tmp, env=env, check=True, capture_output=True)

    def commit(**pages):
        for name, lines in pages.items():
            page = Path(tmp, "docs", "sub", f"{name}.md")
            page.parent.mkdir(parents=True, exist_ok=True)
            page.write_text("line\n" * lines) if lines else page.unlink()
        git("add", "-A")
        git("commit", "-m", "x")

    def passes(body=""):
        return subprocess.run([sys.executable, script, "base"], cwd=tmp, env={**env, "PR_BODY": body},
                              capture_output=True).returncode == 0

    git("init", "-b", "base")
    commit(kept=10, stub=10, gone=10)
    git("checkout", "-b", "work")
    commit(kept=7)
    assert passes()
    commit(stub=6)
    assert not passes()
    assert not passes("Updated docs/sub/stub.md")
    assert not passes("Shrinks: docs/sub/stub.md:")
    assert passes("Text\r\n- Shrinks: `docs/sub/stub.md`: merged into kept\r\n")
    commit(gone=0)
    assert not passes("Shrinks: docs/sub/stub.md: merged")
    assert passes("Shrinks: docs/sub/stub.md: merged\nShrinks: docs/sub/gone.md: obsolete")
print("Shrink check passed")
