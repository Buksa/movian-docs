# Migrate an API v1 plugin

| Old responsibility | API v2 starting point |
| --- | --- |
| Service registration | `require('movian/service').create(...)` |
| URI registration | `new (require('movian/page').Route)(pattern, handler)` |
| Search | `new (require('movian/page').Searcher)(title, icon, handler)` |
| HTTP | `require('movian/http').request(url, options[, callback])` |
| Settings and storage | Review `movian/settings` and `movian/store` separately; do not reset persisted values by accident. |

Switch the manifest and entry point together. Keep the ID and existing
playback/bookmark URLs stable unless a migration is intentional. Recheck
route parameter decoding, callback results, response body parsing, settings
immediate callbacks and late HTTP responses after Back. Run an installed
previous version and a fresh profile as separate tests.

There is no mechanical one-for-one migration for every legacy method.
Use the [current module guide](../plugins/api/README.md) and [actual
built-in source](https://github.com/Buksa/movian/tree/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian).
