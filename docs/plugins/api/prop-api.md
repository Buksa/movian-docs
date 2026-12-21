# Properties and subscriptions

Movian uses a reactive tree for pages, items and global state. Prefer the
page interface for ordinary catalogs. Use `movian/prop` when connecting
shared state, implementing a custom view contract or observing events.

The C wrapper exposes `global`, `createRoot`, `makeProp` and
`subscribeValue`. Document the subtree your plugin owns and the types
it writes. Publish a small stable model for the view rather than making
the view depend on all provider fields. Close subscriptions and private
roots when their owner disappears; test Back and reload for duplicates.
Never mutate unrelated global data just to find out whether a property
exists. Some C/Go property lookup paths can create absent nodes.

Use [DevKit named sessions](../../guides/current-devkit.md) to inspect
properties in a disposable instance. See the
[C wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/prop.js)
and [SDK prop debugging](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/verify/references/prop-debugging.md).
