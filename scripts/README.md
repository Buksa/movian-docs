# Handbook checks

Run `make test` from the repository root after installing `requirements.txt`.
The strict build runs first. `test_i18n.py` reads the built site, verifies
language switches and checks that translated lessons link to the shared files.

`make test-plugins` runs the catalog, settings and project template fixtures
with Node's built-in modules. Use only trusted repository examples: `node:vm`
is not a security boundary. No player or external provider is contacted.

The release helpers and glossary tool are not part of validation. Publishing
is handled by the master-only Pages workflow, not the fixture scripts.
