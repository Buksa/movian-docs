# Movian documentation repository

Run `make install` once (it creates `.venv`), and `make test` before
submission: snippet check, strict MkDocs build, i18n check, list check and
three offline plugin tests (`make test-plugins`).
Parallel tools or agents should edit separate topical areas.
Preserve page URLs and confirm relative links. Describe tested and
untested runtime behavior separately.

- Fix pages in place. Correct what is wrong and keep the rest; never swap the
  reference for a short rewrite. CI fails a page that lost more than 30 % of
  its lines unless the PR body has `Shrinks: docs/path/page.md: reason`.
- Snippet check: every `javascript` block parses as ES5. Tag GLW code `view`
  and manifests `json`; replace `...` with real code or a comment. A block that
  shows failing syntax on purpose has `<!-- not-es5: reason -->` right above it.
- List check: put a blank line before a list and indent nested items by 4
  spaces, or the site glues them together.
- Give a heading an explicit `{#id}` when EN and RU pages both link to it: the
  automatic id follows the heading's language.
- Source references: `make test-sources` checks that cited `src/...` paths and
  `movian --option` names exist in the pinned C player commit. Behaviour still
  needs a source reading or a live run.
- Source-check exact API v2 functions against the relevant core and SDK.
- Keep ES5 in examples intended for C and Go. Node tests may use modern JS.
- Use actual GLW syntax, and distinguish parser results from live rendering.
- Keep worked guides on the site; link external source as evidence.
- Use an isolated DevKit session for live tests; on the owner's machine
  `movian-isolated` runs the player without LAN access. Do not include real tokens,
  private logs or test profiles in documentation.
- Changes are reviewed in a branch. The public Pages deployment uses master.
