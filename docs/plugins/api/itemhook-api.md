# Item hooks

On the reviewed C core `movian/itemhook.create(config)` takes
`itemtype`, title, optional icon and handler. This registers an action
for matching item types; it is not permission to rewrite every item in
the process. The handler receives the selected item and a navigation
helper, whose `openURL` only acts when a navigator was provided.
Keep the returned handle if you need to destroy the hook explicitly.

Test a matching item, a nonmatching item, and repeated load/unload. The
[wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/itemhook.js) is the API v2 reference; the
[core example](https://github.com/Buksa/movian/tree/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/plugin_examples/itemhook) uses an older manifest.
