# Service, address and screen

`var service = require('movian/service');` imports the module. `service.create('Shelf', 'shelf:start', 'video', true)` registers an enabled service. A fifth argument can specify an icon. Do not point at a nonexistent file.

That call does not implement `shelf:start`. Register a [route](page-api.md) for the same address. A direct open can succeed even if the service points elsewhere. Test both paths. The [flat home view](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/pages/home.view#L111) reads `$core.services.stable`.

[Read `movian/service`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/service.js#L35)

[Worked example](../../guides/building-first-plugin.md)
