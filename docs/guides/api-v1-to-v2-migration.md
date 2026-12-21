# API v1 to API v2 migration guide

You are changing a host integration, not merely replacing ES syntax.
Read the original manifest, list registered services/routes/settings,
and save the visible behavior you intend to preserve. Keep the plugin ID,
route patterns and playback identity stable unless there is a deliberate
migration. Choose one C build and the exact Go build if you support both.

## Migration map

| Old responsibility | API v2 starting point | What to check |
| --- | --- | --- |
| `plugin.createService` | `require('movian/service').create(...)` | Old tile, title and route remain valid. |
| `plugin.addURI` | `new pages.Route(pattern, handler)` | Keep capture order and the route's effective regex precedence. |
| `plugin.addSearcher` | `new pages.Searcher(title, icon, handler)` | Query results and lifecycle use the new callback contract. |
| `showtime.httpReq` | `require('movian/http').request(url, options[, callback])` | Test status/body handling; the async callback uses the third argument. |
| User settings | The API v2 settings wrapper and `new settings.globalSettings(...)` where appropriate | Retain IDs and verify readback after a restart. |
| Persistent provider state | `movian/store` or `movian/sqlite`, chosen for the data | Reopen old state and test writes across process exit. |
| Legacy GLW templates or metadata | Build API v2 page data first, then point the runtime at a tested view | Preserve Back, focus and actual video identity. |

API v2 on C uses module imports and the host globals where supported.
Node's require modules, browser DOM and promises are not portable
substitutes. The [API versions guide](../plugins/api-versions.md) explains
manifest and runtime differences.

## Convert one route first

```js
var pages = require('movian/page');
var service = require('movian/service');
var start = Plugin.id + ':start';

service.create('Example', start, 'video', true);

new pages.Route(start + '$', function (page) {
    page.type = 'directory';
    page.metadata.title = 'Example';
    page.loading = false;
});
```

The example proves registration and one empty directory, not media
playback. Add the expected rows with `appendItem`, then test the same
URI on the old version and new version. Use real captures for dynamic
routes; regexp metacharacters in a literal ID must be escaped before
including it in a regex. Explicitly handle unexpected IDs and errors.

## Migrate provider and view separately

Convert the HTTP request layer using a recorded and sanitized success,
empty response, malformed body and rejected request. Avoid an unrelated
change to parsing or headers during the compatibility port. Set page
state before I/O. Reopen while an earlier request is pending and verify
that its late result is ignored. For a new GLW layout, test with the same
model fields before pairing it with the provider.

Do not replace a stable playable route with a direct temporary source
URL. [Playback identity](canonical_url_developer_guide.md) and resume need
separate tests, especially for HLS. Measure one fast and one late exit
if stored state is part of the migration.

## Release checklist

- A new install and an upgrade open the same existing bookmark URI.
- The same provider/query returns expected rows without a spinner.
- Settings root and IDs remain stable or have a migration, with restart evidence.
- Back, reopen, error, next page and reload are verified independently.
- Old and new playback cases list exactly which builds were run.
- The packaged ZIP, not only the working directory, installs correctly.

[Offline lab](plugin-lab.md) · [HTTP API](../plugins/api/http-api.md) ·
[Settings](../plugins/api/settings-api.md) · [DevKit](devkit.md).
