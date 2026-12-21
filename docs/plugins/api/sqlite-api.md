# SQLite plugin data

The reviewed C wrapper exposes `new sqlite.DB(name)`, `query`,
`step`, `upgradeSchema(path)` and `close`. This is not Node's
SQLite API. Bind user input as parameters; do not construct SQL from
provider data. Keep schema migrations versioned and test upgrade,
failed query and reopen against temporary data before shipping. Prefer
[store](storage-api.md) if you only need small keyed settings or a cache.

[C SQLite wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/sqlite.js) · [Go native modules](https://github.com/czz/movian-go/blob/master/PLUGINS.md#native-modules-require).
