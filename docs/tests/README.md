# Documentation checks

The supported documentation gate is:

```sh
python -m pip install -r requirements.txt
python -m mkdocs build --strict
python scripts/check_docs.py site
```

The MkDocs build checks internal file links and anchors. The second check
ensures every Markdown page still has its expected HTML address, current
pages are not labeled historical, and archived pages carry their warning.
It does not validate remote endpoints, build any runtime or attest
plugin behavior. Test code and UI on each runtime separately using the
[SDK and DevKit workflow](../guides/current-devkit.md).

The older scripts, generated reports, installation matrices and Node
validators remain available for historical reproduction. Their earlier
results are not a CI guarantee for current Movian builds.
