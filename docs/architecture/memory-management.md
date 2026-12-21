# Release what you own

A searcher or route has a `destroy()` method. Do not destroy a registration after its first use if the next opening still needs it. See [route and searcher cleanup](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js#L477-L526).

[Continue: page api](../plugins/api/page-api.md)
