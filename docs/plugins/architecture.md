# Shape a plugin

Use one entry point, a module for the provider, and a separate presentation
layer. Keep IDs, parsing, and public route patterns independent of a web
page's current markup. Start with stock directory and video rows; add
a GLW view only once the same data model works without one.

| Part | Responsibility |
| --- | --- |
| Manifest | Identity, version, and entry file. |
| Entry JS | Register service, routes and optional search or settings. |
| Provider module | Fetch, parse, validate and normalize data. |
| Routes | Turn the normalized model into properties and rows. |
| GLW | Render properties and focus; it is not a place for provider logic. |

See [manifest](manifest-reference.md), [first plugin](../guides/building-first-plugin.md)
and [SDK authoring patterns](https://github.com/Buksa/movian-plugin-sdk/tree/main/plugins/movian/skills/authoring).
