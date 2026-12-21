# Technical glossary

| Term | Meaning here |
| --- | --- |
| Player/runtime | A concrete build of C Movian, M7, Movian Go, or a console fork. |
| Plugin manifest | `plugin.json`: identity, API version and entry file. |
| API v2 | Current plugin interface style; not proof of identical modules across builds. |
| ES5.1 | Conservative JavaScript syntax floor for C/Duktape plugin source. |
| Service | Entry tile or provider registration pointing to a URL. |
| Route | Handler selected by a URL pattern; receives a Page and any captures. |
| Page / item | Runtime-managed view model and its individual content/actions. |
| GLW | Runtime view/widget system; not HTML or a browser DOM. |
| Cloner | Instantiates elements from property nodes; nested scope can change. |
| SDK | Plugin authoring guidance, templates and command shim. |
| DevKit | The Go host tool `mdev`, not the player; see [DevKit](../guides/devkit.md). |
| Named session | Isolated owned test profile and runtime selected by name. |
| Analyzer | C tool used by DevKit to parse JavaScript and GLW offline. |
| Fixture | Stable input used to reproduce behavior without a network source. |
| Canonical URL | Stable media identity, distinct from a temporary playback URL. |
| Witness | Configured or owned-session identity check before a control action; not an authentication service. |
| Cross-build | Artifact compiled for a different target. Does not establish target behavior. |
