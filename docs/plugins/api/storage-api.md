# Small preferences

`var prefs = require('movian/store').create('shelf');` gives you a property-based store. Assign `prefs.sort = 'title';` and read `prefs.sort` on reopen. The setter schedules work; an immediate read is not a persistence test. Restart, then compare a fresh profile. Do not use a preferences file as a secret vault.

For structured queries see [SQLite](sqlite-api.md).

[Read `movian/store`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/store.js#L6)

[Worked example](../examples/settings-lab/README.md)
