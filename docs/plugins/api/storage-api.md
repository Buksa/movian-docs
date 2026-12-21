# Storage and cache

Use `movian/store.create(name)` for small plugin state such as favorites
or cache metadata. On the reviewed C core, writes are deferred by five
seconds. A setter returning does not prove the update survived a rapid
exit. Measure save/restart when data loss matters; avoid turning an
ordinary favorites test into an account-token migration.

Separate stored user data from rebuildable cache. Index cached pages by
the account/profile, query and page cursor as appropriate. Bound size and
lifetime. Never ship another user's profile or credentials in a plugin
ZIP. Try missing, old and malformed state in a disposable profile.

For larger local indexed data, see [SQLite](sqlite-api.md).
Source: [C store wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/store.js)
and [SDK compatibility notes](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/api/references/plugin-gotchas.md).
