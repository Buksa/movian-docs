# GLW attributes

Start with the attributes used by the same widget in the target's skin:
geometry and padding, data input (`source` or `caption`), focus, and
rendering. A parser accepting an attribute does not mean every widget or
renderer implements it; type, inheritance and unit choices matter.

The reviewed C attribute table contains `cornerRadius`. Before baking
rounded corners into a background graphic, test the actual intended
image/backdrop widget and available renderer. Similar-looking Go and C
layouts can differ in clipping, alpha edges and focus.

[C attribute table](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw/glw_view_attrib.c) ·
[SDK widget catalog](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/view/references/glw-widget-catalog.md).
