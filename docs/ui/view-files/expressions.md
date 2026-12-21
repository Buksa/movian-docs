# GLW expressions and property scope

Use expression input that is present in the actual view context.
The URL loader, page scope, each cloned item and nested view can have
different roots; a valid property expression can be void at runtime.
Write a fixture for each intended context and test missing values
and changes after initialization.

Keep a dynamic title or opacity reactive; don't copy an assignment
example from an old skin without checking the current property-link
rules. For syntax, helpers and include rules follow the [SDK GLW language
reference](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/view/references/glw-view-language.md).
[Preview and debug](../../guides/debugging-view-files.md).
