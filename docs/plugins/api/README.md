# API map

Start with a public `movian/*` wrapper where one exists. Native modules
are runtime integrations, not interchangeable Node packages. The
[C declarations](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/generated/movian-api.d.ts) document the reviewed
C checkout; the [Go module list](https://github.com/czz/movian-go/blob/master/PLUGINS.md#native-modules-require)
and Go source are separate evidence. API v2 is the manifest's API level,
not a promise of identical implementation on both players.

| Concern | Guide |
| --- | --- |
| Routes, directories, item creation, search | [Pages](page-api.md) |
| Requests and response decoding | [HTTP](http-api.md) |
| HTML and XML | [HTML](html-modules-comparison.md), [XML](xml-api.md) |
| Properties, subscriptions and cleanup | [Properties](prop-api.md) |
| User settings, state and SQL | [Settings](settings-api.md), [Storage](storage-api.md), [SQLite](sqlite-api.md) |
| Playback, subtitles and hooks | [Playback](../../media/streaming.md), [Subtitles](subtitles-api.md), [Item hooks](itemhook-api.md), [Scrobbling](videoscrobbler-api.md) |
| Host globals and declaration checks | [Runtime surface](core-api.md) |

If a module is absent or a method behaves differently, choose an
explicit fallback or show an actionable unsupported state. Don't turn
syntax acceptance into an API compatibility claim.
