# Debugging plugins

Start with a fresh, **named DevKit session**, not with your ordinary
watch history and credentials. Use the [offline lab](plugin-lab.md) as a
baseline when the failure might be in the runtime or tooling, not your
plugin.

## Read the first useful evidence

```sh
mdev run --name dev --core /path/to/core -p .
mdev probe --name dev
mdev open --name dev my-plugin:start
mdev log --name dev
mdev prop --name dev global/navigators/current/currentpage/model/metadata/title
mdev stop --name dev
```

Replace the example route with one your plugin declares. Most page
titles set through the API are under
`global/navigators/current/currentpage/model/metadata/title`; use that
path for a `page.metadata.title` check. Resolve the current page and
metadata first rather than probing arbitrary invented child names: on
some builds doing so can create missing properties. See the
[DevKit chapter](devkit.md) for precise attach and exit behavior.

## Common issues

| Symptom | Specific checks | Fix direction |
| --- | --- | --- |
| Tile missing | Manifest path and type; file case; exact plugin ID; first loader/require error; service registration. | Get an offline tile working first. |
| Tile opens a generic page | Look at the exact URI, route prefix and regex captures. Compare competing registrations. | Keep a unique prefix; add an anchored route to distinguish details from catalog. |
| Endless spinner | Record initial `loading`, response, row count and terminal state. Test zero results and error separately. | Initialize before I/O; clear on success/empty/error; make stale callbacks harmless. |
| JS edits not visible | Find a fresh per-plugin reload log line. A successful action send or page refresh isn't JS replacement. | Restart the disposable session on unsupported targets. |
| Wrong artwork | Check version, model values and URI path; compare missing/slow assets against a fixture. | Isolate data from renderer. |
| Goes blank after Back | Start a request, leave before it finishes and reopen from a fresh generation. | Don't let the old callback update the new page; release owned resources. |

## A reproducible issue report

Record runtime, version/build, plugin commit, platform and exact route.
List expected title/rows and what was observed. If a bug is a delay,
include the specific actions and elapsed times rather than "slow." For
network use a saved sanitized response or a permissioned local fixture.
Redact query secrets, cookies, account IDs and user data before sharing.

Check JS with the C analyzer, then verify routes with a real player.
Mocked callbacks are valuable for the state machine but do not prove
the runtime bridge. A rendering problem also needs
[view debugging](debugging-view-files.md); a playback problem needs a
[media pipeline check](../media/pipeline-architecture.md).
