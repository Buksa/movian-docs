# The plugin.json identity card

```json
{
  "type": "ecmascript",
  "id": "myshelf",
  "apiversion": 2,
  "file": "main.js",
  "title": "My shelf",
  "version": "1.0.0",
  "category": "video"
}
```

| Field | What to check |
| --- | --- |
| `type`, `id` | The [loader](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/plugins.c#L632-L645) checks both. Choose a unique, stable ID. If it doubles as a route prefix, start with a letter and use lowercase letters and digits. |
| `file` | Required for [ECMAScript](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/plugins.c#L702-L715). Name the shipped entry relative to the plugin root. |
| `apiversion` | Always set numeric `2`. Omission defaults to **1**, not 2. |
| `title`, `version`, `category` | Use a readable title, a release string and a catalog category. They do not register a service. |
| `glwviews` | Optional [view registrations](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/plugins.c#L751-L774). Each needs `class`, `title` and `file`; `uitype` defaults to `standard`. Not needed for a stock directory. |

Use `JSON.parse(Plugin.manifest).id` for the route prefix. The [C loader](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/plugins.c#L237-L247) qualifies the ID with its origin. [The JS host](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ecmascript/ecmascript.c#L894-L917) exposes that value as `Plugin.id`, for example `myshelf@dev`. That is not the URI scheme `myshelf`. Create [settings](api/settings-api.md) in JS.

[Next exercise](../guides/building-first-plugin.md)
