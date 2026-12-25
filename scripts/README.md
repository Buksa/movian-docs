# Handbook checks

Run `make test` from the repository root after `make install`.
`test_snippets.js` runs first: every `javascript` block in `docs/` must parse
as ES5. A block that shows failing syntax on purpose has the line
`<!-- not-es5: reason -->` right above it. Then the strict build runs. `test_i18n.py` reads the built site, verifies
language switches and checks that translated lessons link to the shared files.

`make test-plugins` runs the catalog, settings and project template fixtures
with Node's built-in modules. Use only trusted repository examples: `node:vm`
is not a security boundary. No player or external provider is contacted.

On a pull request CI also runs `check_shrink.py`: a page that lost more than
30 % of its lines fails unless the PR body has the line
`Shrinks: docs/path/page.md: reason`.

CI also runs `make test-sources`: every `src/...` path and every option in a
`movian --option` command in `docs/` must exist in the C player at the commit
pinned in `check_source_refs.py`. It checks names, not what the text says about
them. Offline, give it a local clone: `make test-sources CORE=../movian`.

Publishing is handled by the master-only Pages workflow, not the fixture scripts.
