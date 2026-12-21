# GLW and theming

GLW renders views from property data. Use the
[SDK GLW skill](https://github.com/Buksa/movian-plugin-sdk/tree/main/plugins/movian/skills/view)
for current authoring guidance and the checked-out skin and runtime
sources for the widget or expression you are changing.

- **Check:** run `mdev check views --core /path/to/core` from the plugin
  directory. This uses the C analyzer; it does not render the view.
- **Preview:** start a named session with `-p .`. Preview a view inside
  that plugin directory, optionally with a fixture and screenshot. See
  the [workflow](../guides/current-devkit.md) for the exact command.
- **Verify:** check rendering and focus navigation on the target. Use
  relative includes and images in your fixture if the change relies on
  path resolution. Matching syntax does not prove matching layout,
  navigation, widget timing or rendering across C and Go.

The [view syntax notes](view-files/syntax-reference.md) and
[widget inventory](view-files/elements-reference.md) are historical
reference pages. Confirm widget names, attributes and effects against
current source and a visible render.
