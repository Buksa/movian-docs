# Observe video events

Construct `new scrobblers.VideoScrobbler()` after importing `var scrobblers = require('movian/videoscrobbler');`. Assign `onstart`, `onpause`, `onresume` and `onstop` callbacks on that instance. They receive `(data, prop, origin)`. The wrapper derives pause changes from `playstatus`. A stop event alone cannot tell you the viewer reached the end. Check actual position separately. Use `destroy()` to release the hook.

[Read `movian/videoscrobbler`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/videoscrobbler.js#L4)

[Worked example](../../guides/canonical_url_developer_guide.md)
