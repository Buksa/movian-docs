# Supported documentation scripts

- `check_docs.py site`: verify rendered paths and maintained-topic links
  against `docs-inventory.json`. Run after the strict MkDocs build.
- `test_offline_catalog.js`: verify the offline example with a fake host
  using Node's standard library. No runtime or network is started.

Use `make test` to run the supported gate. The remaining release,
maintenance and report scripts are historical utilities; they are not
part of the build or deployment instructions.
