# Plugin manifest

Place `plugin.json` at the root of the plugin directory or installation
ZIP. Use JSON (double quotes, no comments). The `file` field names the
JavaScript entry point relative to the root; file-name case matters.

```json
{
  "type": "ecmascript",
  "id": "example-catalog",
  "file": "main.js",
  "apiversion": 2,
  "title": "Example Catalog",
  "version": "1.0.0",
  "category": "video"
}
```

- Keep the ID stable between releases. Derive the plugin-owned route
  prefix from `Plugin.id` when declaring routes. If you rename the ID,
  treat bookmarks and settings as a migration, not a normal update.
- `version` is the **plugin** version. `showtimeVersion`, when needed,
  expresses a minimum player version, not the API level. Establish that
  floor against the intended build and distribution channel.
- A plugin repository or update feed has additional metadata. Do not
  assume a GitHub source archive with a wrapping directory is an
  installable plugin ZIP. Validate the archive against the runtime.
- Add `glwviews`, `entitlements` or `control` only for functionality
  that actually uses them. Their behavior is runtime-specific.

Source: [C plugin loader](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/plugins.c),
[SDK authoring](https://github.com/Buksa/movian-plugin-sdk/tree/main/plugins/movian/skills/authoring),
[Go plugin manifest](https://github.com/czz/movian-go/blob/master/PLUGINS.md#pluginjson).
