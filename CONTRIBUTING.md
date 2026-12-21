# Contributing to Movian documentation

Work in a branch from `master` and open a pull request. Do not deploy
Pages from a review branch.

- Identify the runtime: original C Movian, Movian 6, M7, Movian Go, or
  a specific console fork. Cite a commit, tag, or exact package for claims
  about behavior. Mark source review, offline test and physical-device
  results separately.
- Prefer links to the SDK, DevKit and runtime documentation over copying
  their API tables or build commands. Keep portable examples API v2 and
  ES5 unless they explicitly teach a runtime-specific feature.
- Preserve older page URLs. Update `scripts/docs-inventory.json` when
  adding, rewriting or consolidating pages. Keep current guides in the
  navigation. A moved topic links directly to a current guide and to
  its previous text in Git.
- Run `make test` (MkDocs, inventory validation and the Node route test).
  If changing a runtime example, test it against the named build and
  include the result and remaining gaps in the pull request.
