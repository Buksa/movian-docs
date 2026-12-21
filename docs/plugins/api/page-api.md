# Routes, pages and items

On the reviewed C core, `new page.Route(pattern, handler)` registers a
regex; the core anchors its beginning. Use a unique prefix, anchor exact
routes, and avoid a generic route that can swallow a more specific one.
The handler receives the page, then captures. Keep parameters URL-safe;
test encoding and decoding at the actual route boundary.

| API | When to use it |
| --- | --- |
| `page.type = 'directory'` | Start a browsable catalog. |
| `page.metadata.title` | Publish the page title before making a network request. |
| `page.loading` | Set while an async operation is pending and clear on terminal states. |
| `page.appendItem(url, type, metadata)` | A navigable row. A video row can bind play metadata. |
| `page.appendPassiveItem(type, data, metadata)` | A non-navigable item with data, e.g. a cloned horizontal section. |
| `page.appendAction(title, handler, subtype)` | A row with an activation callback on the reviewed C core. |
| `page.error(message)` | Show a handled open error; do not expose secrets in the message. |

Test 0, 1 and many entries; after Back, a delayed callback must not add
rows to a stale page. Searchers have a separate lifecycle from a
plugin-owned filtered route. See the [offline example](../../guides/building-first-plugin.md)
and [C wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js).
