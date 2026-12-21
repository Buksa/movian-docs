# Movian API reference index

The table describes API v2 wrapper names in the reviewed **public C**
source. Go is a distinct implementation and M7 release builds are not
exactly this checkout. Confirm signatures and behavior on the actual
target before using a module in shared code.

| Module | Verified entry point or concept | Local reference |
| --- | --- | --- |
| `movian/page` | `new Route(pattern, handler)`, `new Searcher(title, icon, handler)`; use Page/item methods on the callback object. | [Pages](../plugins/api/page-api.md) |
| `movian/service` | `create(title, url, type, enabled, icon)`; creates a service, not a route. | [Core API](../plugins/api/core-api.md), [lab](../guides/plugin-lab.md) |
| `movian/http` | `request(url, options[, callback])`; the options slot matters. | [HTTP](../plugins/api/http-api.md) |
| `movian/html` | `parse(html)`; not a browser DOM. | [HTML modules](../plugins/api/html-modules-comparison.md) |
| `movian/xml` | `parse(str)`, `htsmsg(x)`; verify traversal shape. | [XML](../plugins/api/xml-api.md) |
| `movian/prop` | `global`, `createRoot`, `makeProp`, `subscribeValue`. | [Properties](../plugins/api/prop-api.md) |
| `movian/settings` | `new globalSettings(id, title, icon, description)`, with settings-group methods. | [Settings](../plugins/api/settings-api.md) |
| `movian/store` | `create(name)`, delayed persistent writes in the reviewed C source. | [Storage](../plugins/api/storage-api.md) |
| `movian/sqlite` | `new DB(name)`, `query`, `step`, `upgradeSchema`; release when finished. | [SQLite](../plugins/api/sqlite-api.md) |
| `movian/itemhook` | `create(config)`; the callback gets the clicked item and scoped navigator helper. | [Item hooks](../plugins/api/itemhook-api.md) |
| `movian/subtitles` | `addProvider(fn)`, `getLanguages()` in the reviewed wrapper. | [Subtitles](../plugins/api/subtitles-api.md) |
| `movian/videoscrobbler` | `new VideoScrobbler()`, event callbacks, `destroy()`. | [Scrobbling](../plugins/api/videoscrobbler-api.md) |

## How to check a method before using it

1. Determine API level from the manifest and the runtime revision.
2. Check the matching `movian/*` wrapper or native registration, not a blog
   or an AI-generated identifier. Generated declarations add editor
   assistance, not proof of full coverage.
3. Check JavaScript syntax, then exercise the actual call on its intended
   runtime. For async requests, prove the callback ran and Back/reload
   behaves correctly.
4. Treat globals, wrapper functions, native modules and external host
   diagnostics as distinct APIs.

[API versions](../plugins/api-versions.md) · [Migration](../guides/api-v1-to-v2-migration.md) ·
[Reviewed revisions](../meta/source-references.md).
