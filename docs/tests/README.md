# Testing and evidence

Run this gate from the docs checkout with Python and Node:

```sh
python -m pip install -r requirements.txt
python -m mkdocs build --strict
node scripts/test_plugin_lab.js
```

| Check | What it establishes |
| --- | --- |
| Strict MkDocs | Pages render and checked local links and anchors resolve. |
| Node lab test | The offline plugin's ES5 route handlers, catalog paging and error flow work with a fake host. |
| `mdev check js/views` | C analyzer accepted the tested code and includes. |
| Named live player run | The exact chosen build opens the plugin and produces the expected UI and properties. |
| Device playback | The real decoder/remote, clock, seek and resume independently passed on the tested build. |

Run the last three through [DevKit](../guides/devkit.md) and the
[offline lab](../guides/plugin-lab.md). Legacy test files and historical
QA reports in this repository are retained, but are not today's build
gate or evidence of current compatibility.

`make test` also runs the settings lab's default/toggle/route fixture.
That test is not evidence that a particular player persisted the option.
