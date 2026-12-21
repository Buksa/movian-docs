# Choose GLW elements

| Goal | Starting point |
| --- | --- |
| Stack or overlay children | `container_x`, `container_y` or `container_z` |
| Display text or artwork | `label` and `image` |
| Scroll items | `list_x`, `list_y`, or `grid`; test focus and demand. |
| Show data-driven children | `cloner` with an explicit child scope |
| Cover-style row | The reviewed C tree includes the native `coverflow` widget; verify on the exact target instead of assuming all renderers implement it. |

The [SDK widget catalog](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/view/references/glw-widget-catalog.md)
is the maintained inventory. Check the
[C widget implementations](https://github.com/Buksa/movian/tree/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw) for exact behavior.
