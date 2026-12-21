# Movian documentation repository

Read [CONTRIBUTING.md](CONTRIBUTING.md) before editing. Build the site with
Python in a virtual environment:

```sh
python -m pip install -r requirements.txt
python -m mkdocs build --strict
python scripts/check_docs.py site
node scripts/test_offline_catalog.js
```

Keep the current routes in `mkdocs.yml` and the reviewed page dispositions
in `scripts/docs-inventory.json` in sync. Preserve the paths of historical
pages. Prefer source links tied to a revision. Differentiate original
Movian, C Movian 6, M7, and Movian Go; use ES5/API v2 for portable plugin
examples and state actual runtime test coverage. Never claim that a
documentation build or offline analyzer exercised a live player.

Historical Node tools and test reports are not the documentation gate.
Run player/API checks only against explicitly chosen runtimes. Prepare
changes on a review branch; the Pages workflow publishes from `master`.
