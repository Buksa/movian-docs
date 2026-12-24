# What went wrong?

Use the name of **your** [DevKit session](devkit.md) instead of `shelf`.

| Symptom | Next check |
| --- | --- |
| `mdev` not found | Run `command -v mdev` in the agent's shell. Use the SDK installer’s bin directory. |
| No window | Expected on Xvfb. Check `mdev log --name shelf --tail 40` and `mdev shot --name shelf --out problem.png`. If startup is not ready, check the private display and player path first. |
| Invalid URI | Start with a letter; use letters and digits in the scheme before `:`. No underscores. Compare the service URL with the route. |
| Already open | Open the detail address first, then return. The same URL is not a new transition. |
| JS passed but nothing loaded | Compare `file` with the filename and case. Check the first import or syntax error in the log. |
| Spinner or blank page | Check `mdev props --name shelf global/navigators/current/currentpage/model`. Compare type, title and loading with the intended screen. Finish successful handlers with `p.loading = false`; use `p.error(message)` on failure. |
| Plugin does nothing, even on other pages | A dialog may be waiting. Take a screenshot, close the dialog, then see [why it blocks](../plugins/api/page-api.md#dialogs-stop-the-whole-plugin). |
| Old text | `mdev reload --name shelf --js` for JavaScript. Plain reload is for views. Compare a fresh screenshot. |

Stop with `mdev stop --name shelf`. Send the agent just the build, route, expected and actual result and first sanitized error. [View problems](../guides/debugging-view-files.md).
