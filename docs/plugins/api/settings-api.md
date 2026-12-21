# Settings

Use `movian/settings` for user-visible configuration. On the reviewed
C core, `settings.globalSettings(id, title, icon, description)` creates
a group; the group offers `createBool`, `createString`, `createInt`,
`createMultiOpt`, actions and display-only entries.

Choose stable IDs and keep normal defaults. A settings handler can be
called during initialization; first test a fresh profile, then change
one setting and restart. Define clearly whether changing a setting
affects a current page immediately or only after reopening.
Do not surface credentials in titles, prints or error dialogs.

Signatures and examples: [C wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/settings.js)
and [core settings example](https://github.com/Buksa/movian/tree/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/plugin_examples/settings).
Inspect the example's API version before reusing it verbatim.
