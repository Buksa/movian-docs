# Movian documentation repository

Before submission run `make test`: strict MkDocs build, i18n check and
three offline plugin tests (`make test-plugins`).
Parallel tools or agents should edit separate topical areas.
Preserve page URLs and confirm relative links. Describe tested and
untested runtime behavior separately.

- Source-check exact API v2 functions against the relevant core and SDK.
- Keep ES5 in examples intended for C and Go. Node tests may use modern JS.
- Use actual GLW syntax, and distinguish parser results from live rendering.
- Keep worked guides on the site; link external source as evidence.
- Use an isolated DevKit session for live tests. Do not include real tokens,
  private logs or test profiles in documentation.
- Changes are reviewed in a branch. The public Pages deployment uses master.
