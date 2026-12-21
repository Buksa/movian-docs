# Application Lifecycle and Startup Flow

## Startup Sequence

The following spine comes from the reviewed C `main_init()`, not from a
promise that every platform starts identical services. Conditional
features and init groups matter.

1. Properties and global state, callouts and early networking establish
   shared facilities.
2. Tracing and settings are initialized; cache and persistent directories
   are prepared before their consumers. The optional media dependencies
   depend on the build.
3. Graphics settings, media, services, backends, navigation and audio
   precede `plugins_init(gconf.devplugins)` in the reviewed source.
4. Startup of the renderer and the first usable page are later observable
   conditions. A plugin loading successfully proves neither one on its own.

## Runtime Operation

| Transition | Evidence to collect |
| --- | --- |
| Process started | Named session receipt and process/runtime log |
| Ready for UI checks | `ready_verified`, matching route, and rendered output when required |
| Page opened | Expected URI and item/metadata state, not only return from sending Open |
| Page closed | Back reached expected page; old callbacks cannot append |
| JS reload | Fresh per-plugin log evidence; test a visible changed behavior |
| Process shutdown | The owned process exited and its resources were released |

## Shutdown Sequence

In reviewed C, `app_shutdown()` and `shutdown_eject()` in `src/main.c`
are useful starting points. Cancellation of one page is not app shutdown.
Do not apply synthetic `main_fini()`/plugin unload recipes to each target:
read actual registrations and observe the runtime. An intentional stop
or startup-only collector trace is not evidence of natural shutdown parity.

For host-side commands see [DevKit](../guides/devkit.md); for JavaScript
ownership see [the plugin lifecycle](../plugins/lifecycle.md).
[C startup/shutdown source](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/main.c) · [Go app](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/app).
