# Read a SQLite result

```js
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('shelf');
try {
    db.query('SELECT 1 AS sample');
    var row = db.step();
} finally {
    db.close();
}
```

`query` forwards arguments but does not return the rows. `step` returns the native result. This is a source example, not a database runtime test. For a single option prefer a settings group.

[Read `movian/sqlite`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/sqlite.js#L5)

[Worked example](../examples/settings-lab/README.md)
