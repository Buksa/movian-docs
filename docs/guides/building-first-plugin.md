# Build your first plugin

Start with the [offline catalog example](https://github.com/Buksa/movian-docs/tree/master/examples/offline-catalog).
It registers one service and two API v2 routes, with no web service or
account to set up. If working from a review branch, use that branch's
copy of `examples/offline-catalog`.

| File | Purpose |
| --- | --- |
| `plugin.json` | Defines the plugin ID, API version and relative entry file. |
| `main.js` | Registers the tile and the start/details route handlers. |

From that directory, point DevKit at your built C checkout:

```sh
mdev check js --core /absolute/path/to/movian
mdev run --name tutorial --core /absolute/path/to/movian -p .
mdev open --name tutorial docs-offline-catalog:start
mdev probe --name tutorial
mdev stop --name tutorial
```

The start page should show **Docs Offline Catalog** and one directory row,
**Open details**. Opening it should show **Docs Catalog Details** with a
row back to the original route. Repeat with the [Go launch syntax](current-devkit.md#run-go-separately)
against the actual Go release you target. If `ready_verified` is false,
inspect the session log and display before debugging your plugin.

Next add one provider and test empty results, failed requests and Back
during loading. Don't mix that change with a custom grid until the stock
directory works. See [routes and pages](../plugins/api/page-api.md) and
[packaging](plugin-workflow.md).

**Evidence:** the sample is compiled by the C analyzer and its two route
callbacks are exercised by a Node fixture. The fixture is not a live
Movian session.
