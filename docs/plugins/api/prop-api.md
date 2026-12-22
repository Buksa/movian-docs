# Inspect the page model

`p.metadata.title` writes the page title. `p.appendItem(url, type, {title: name})` sets a **row** title instead. If the wrong one changes, inspect `global/navigators/current/currentpage/model` with `mdev props` before editing the view.

`movian/prop` exposes `global`, `createRoot(name)` and `subscribeValue(prop, callback, options)`. The latter filters `destroyed` notifications. Do not treat a native property as a plain JSON object. Keep one path for a scalar and another for its siblings.

[Read `movian/prop`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/prop.js#L89)

[Worked example](../../guides/debugging-plugins.md)
