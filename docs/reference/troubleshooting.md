# Troubleshooting by layer

| Layer | Test | Common false positive |
| --- | --- | --- |
| Player installation | Launch exact artifact, inspect asset root and first startup error. | Wrapper process started but package resources are missing. |
| Plugin loader | Check manifest at ZIP/directory root and exact entry path. | Dev directory works; installable ZIP has a wrapping folder. |
| Route | Open the exact URI, assert title/loading/row values in a disposable session. | Expected title still appears from the prior page. |
| Network | Replay sanitized response, cover empty and bad data. | HTTP 200 body isn't the expected catalog. |
| GLW | Check parser, fixture and screenshot, then keyboard or remote. | C syntax passes, but a different layout or asset is rendered on target. |
| Playback | Play a known local sample, then real source and decoder path. | Title resolved, but video never started. |
| Persistence | Close and restart; verify expected setting/history, not only in-memory reads. | UI accepts a setting but the deferred write never persisted. |

Use [installation troubleshooting](../installation/troubleshooting.md),
[plugin debugging](../guides/debugging-plugins.md) or
[view debugging](../guides/debugging-view-files.md) for detailed reproductions.
Don't post credentials, internal network URLs or an entire user profile.
