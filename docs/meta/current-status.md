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

## Reading archived material

A historical banner means the page has **not** been revalidated as a
current runtime contract. Historical C source line numbers, install
commands, release advice, generated indices, examples and old QA claims
are retained, not endorsed. Historical page paths remain available. For the exact pre-refresh
text of revised pages, see the
[previous site source](https://github.com/Buksa/movian-docs/tree/38b625f3b2c187d68f3f1f6e8526681ae6e39aa1).
Start with the
[current workflow](../guides/current-devkit.md) and link to the exact
project source when promoting a claim out of the archive.

When updating a current page, separate source inspection, offline
checks, runtime confirmation and hardware confirmation. Identify the
tested runtime and case; never promote a fixture or cross-build to a
live pass.

## Checks for this refresh

- MkDocs strict build covered the full site. The rendered-page check
  verified the URL and historical label for all 163 Markdown pages.
- Public runtime, SDK and DevKit source was reviewed at the refs above.
  The SDK shim generated its local pagination demo. DevKit dev.22's
  offline syntax checks passed for the two JavaScript and seven GLW files
  with a local C analyzer and the Movian 6 skin checkout.
- No Movian process, console, streaming provider or hosted Pages deployment
  was tested for this documentation refresh. Historical runtime and build
  claims have not been individually revalidated.
