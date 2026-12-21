# Debug a plugin by observation

| Symptom | First check |
| --- | --- |
| No service | Verify the installed plugin ID, manifest, entry path, log and service registration. |
| Route does not open | Probe the session, open the exact URL, and inspect whether a differently ordered route matched. |
| Spinner or blank list | Check `type`, `loading`, error and item count; test an offline response. |
| Back freezes or creates duplicate rows | Repeat Back/reopen with an outstanding request and check late publication and cleanup. |
| Reload appeared to work | Require fresh per-plugin log evidence; a displayed old page or navigation refresh is not a JS reload. |
| A view parses but is blank | Confirm the target loaded the expected view and that its model and asset paths exist. |

Use `mdev run`, `probe`, `open`, `prop`, `log` and `shot` on the same
named session. Include runtime build, plugin revision, action sequence
and a short sanitized log. Redact account IDs, URLs with credentials,
and any tokens before sharing. See [DevKit](current-devkit.md) and the
[SDK verification skill](https://github.com/Buksa/movian-plugin-sdk/tree/main/plugins/movian/skills/verify).
