# Source and verification scope

Source snapshot reviewed on 2026-12-21. Versions below identify the
baseline of this refresh, not an auto-updating release list.

| Project | Reviewed source or release | Interpretation |
| --- | --- | --- |
| Movian 6 | [`08cbfc5`](https://github.com/Buksa/movian/tree/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50) | Current C fork; frozen Python tools were retired, analyzer and lifecycle assets remain. |
| Movian Go | [`fac8b24`](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb), [release 8.4.6](https://github.com/czz/movian-go/releases/tag/8.4.6) | Source and release differ. The [HLS clock fix](https://github.com/czz/movian-go/commit/23f2440) was committed after the release commit. |
| Plugin SDK | [`24352f4`](https://github.com/Buksa/movian-plugin-sdk/tree/24352f4cd97c6a4c9cb4304ef3bb904ac3bbd33f) | SDK pins DevKit dev.22; see the pin for supported installer artifacts. |
| DevKit | [`5a4e09f`](https://github.com/Buksa/movian-devkit/tree/5a4e09ff3eba2231144c56defa26d52bf4e5a0c2), [dev.22 release](https://github.com/Buksa/movian-devkit/releases/tag/v0.2.0-dev.22) | dev.23 source adds S3 startup diagnostics; that is not a confirmed live S3 fix or an SDK pin update. |
| M7 | [Platform downloads](https://apps.movian.eu/) and the DevKit [port ledger](https://github.com/Buksa/movian-devkit/blob/main/docs/PYTHON-PORT.md) | The ledger identifies runtimes and distinguishes reported live results from fixtures. A headless Linux M7 result does not imply the same result on Android or PS3. |

## Full-site review

The prior branch had 163 site pages. This handbook has **164**: **53
maintained pages** and **111 moved topics**. Moved pages retain their old
addresses, include a link to the appropriate current topic and preserve
old heading anchors where available. Historical text remains in the
[previous committed snapshot](https://github.com/Buksa/movian-docs/tree/fe00ba16fb61d57b6daa02ab3759599e7424d8c9),
not in the active guide or its search results. The
[per-document inventory](https://github.com/Buksa/movian-docs/blob/master/scripts/docs-inventory.json)
also records **79 repository-only Markdown files**, such as maintenance
notes and historical completion reports. Reports are historical evidence,
not current installation instructions.

## Verification in this refresh

- MkDocs strict build, including internal file/anchor links, rendered all
  site pages. The inventory check requires each moved page to link to
  a maintained page and its old Git source.
- The offline example's JS and standalone GLW fixture passed the C
  analyzer through DevKit dev.22. A Node fake host checked both API v2
  route callbacks, linked rows and final loading state. This checks
  authored code without requiring a network provider.
- Public C and Go sources and the SDK guidance above were checked for
  the claims in the handbook. No live player, console hardware,
  external provider, or deployment was exercised. Runtime observations
  from other projects are cited, not repeated as new test results.

When updating a page, separate source inspection, offline checks,
runtime confirmation and hardware confirmation. Identify the tested
build and action; never present a fixture or cross-build as a live pass.
