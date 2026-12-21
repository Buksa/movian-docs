# Lists and horizontal rows

Start with a single `list_y` for sections. Each section can carry its
own data using `appendPassiveItem('list', data, metadata)` and clone
that data into a separate `list_x`. Put related controls such as a
scrollbar inside the cloned section so they bind locally.

Check left/right movement, vertical Back behavior, an empty row, and
the last card of multiple rows. Test pointer and D-pad separately:
one doesn't prove the other works.

[C runnable horizontal-row example](https://github.com/Buksa/movian/tree/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/plugin_examples/listx_cloner) ·
[SDK patterns](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/view/references/glw-patterns.md).
