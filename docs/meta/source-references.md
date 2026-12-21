# Sources, revisions and evidence

These references were checked for this refresh on 2026-12-21. This is a
review baseline, not a promise that every project publishes the same API
or that the branches never move.

| Project | Baseline | Used for |
| --- | --- | --- |
| C Movian 6 | `08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50` | C API wrappers, generated metadata, GLW parser/registry/skin, model and media lifecycle. |
| Movian Go | `fac8b24fb552a6fa25ffa090c0ac9548d40229bb` | Go host modules and feature distinctions. The 8.4.6 release is a different commit. |
| Plugin SDK | `24352f4cd97c6a4c9cb4304ef3bb904ac3bbd33f` | API authoring patterns, plugin labs, SDK command shim and pinned native DevKit. |
| DevKit | `5a4e09ff3eba2231144c56defa26d52bf4e5a0c2` source; dev.22 for command checks | Native CLI behavior. The SDK's reviewed `lib/devkit.pin` selects dev.22, not an arbitrary later commit. |
| M7 | Device-specific public releases | Not inferred from the C repo. Cite recorded live report or test the named build. |

## How to use evidence

- **Source checked:** the named implementation contains the wrapper,
  field, class, handler or parser rule. Does not prove it runs on every build.
- **Offline tested:** a C analyzer accepted code or a Node fixture
  exercised the ES5 control flow. Does not prove UI rendering.
- **Observed live:** record runtime build, platform, commands, fixture
  and result. An M7 report is not a result on Go or a console.
- **Unverified/historical:** removed from the supported workflow or
  labeled where still valuable for earlier source archaeology.

For new claims cite source paths and a commit. Anchor a module reference
to a stable file when line numbers aren't essential. Use canonical local
handbook pages for worked instructions rather than sending a user to
raw Markdown just to complete the next step.

## Source references

[C core snapshot](https://github.com/Buksa/movian/tree/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50) ·
[Go snapshot](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb) ·
[SDK snapshot](https://github.com/Buksa/movian-plugin-sdk/tree/24352f4cd97c6a4c9cb4304ef3bb904ac3bbd33f) ·
[DevKit releases](https://github.com/Buksa/movian-devkit/releases) ·
[M7 downloads](https://apps.movian.eu/).
