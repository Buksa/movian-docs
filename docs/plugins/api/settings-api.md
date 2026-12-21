# Add a switch

```js
var settings = require('movian/settings');
var id = JSON.parse(Plugin.manifest).id;
var group = new settings.globalSettings(id, 'Shelf', '', 'Choose rows');
var bonus = false;
group.createBool('bonus', 'Show bonus', false, function (value) {
    bonus = !!value;
}, true);
```

Read `bonus` each time the route opens. [createBool](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/settings.js#L71) takes the key, label, default, callback and persistence argument. The global group uses a store keyed by group ID; do not assume that the last flag disables global storage. The separate `kvstoreSettings(nodes, url, domain)` checks that flag. Keep keys stable and verify a restart with the same test profile.

[Read `movian/settings`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/settings.js#L272)

[Worked example](../examples/settings-lab/README.md)
