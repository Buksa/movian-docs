# Search without breaking navigation

The reviewed C API v2 exposes `new page.Searcher(title, icon, handler)`
with a page and query. For search limited to your service, a dedicated
plugin route can be a better fit. Test both separately: the global
search UI owns the former, while your plugin owns the latter.

Normalize queries for cache keys but show the user's original text
where useful. For repeated requests, only the latest response should
update the relevant results. Test empty input, whitespace, non-ASCII,
rapid query changes, Back mid-request and an error. Avoid inventing
a page property to make a route searchable; verify the supported
registration mechanism in the target.

[Page wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js)
and [SDK authoring](https://github.com/Buksa/movian-plugin-sdk/tree/main/plugins/movian/skills/authoring).
