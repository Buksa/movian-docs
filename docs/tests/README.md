# Verification levels

| Check | What it establishes |
| --- | --- |
| `python -m mkdocs build --strict` | Documentation renders and local file and anchor references resolve. |
| `python scripts/check_docs.py site` | Every Markdown page has a disposition; moved topics still resolve to current guides and retain a link to their previous text. |
| `node scripts/test_offline_catalog.js` | The sample registers the expected service and routes and its handlers produce the expected title, child URI and loading state. |
| `mdev check js/views` | C syntax/parser and local view-include checks. It does not run a plugin, render a view, or validate Go compatibility. |
| Live runtime test | Open and interact on a named runtime/build. Separately record installation, playback, and hardware-dependent behavior. |

Run `make test` for the first three checks. See the
[DevKit guide](../guides/current-devkit.md) for the last two. Historical QA
reports and scripts are preserved in Git, not used as current test evidence.
