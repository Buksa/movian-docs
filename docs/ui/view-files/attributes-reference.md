# Choose an attribute

Start with one visible change. The [attribute table](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw/glw_view_attrib.c#L1372-L1490) describes recognized names, not a guarantee that every class uses every attribute.

| Goal | Try | Verify |
| --- | --- | --- |
| Label text | `caption: "Forest";` | Correct language and truncation |
| Image file | `source: "cover.png";` | File present and visible |
| Layout | `width: 200;` or `height: 80;` | Parent leaves enough room |
| Grid | `childTilesX: 3;` | Count actual columns |
| Diagnostics | `debug: true;` | Inspect the log; remove before shipping |

[Try a label](../README.md)
