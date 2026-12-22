# Rows, columns and layers

Use `container_x` for a row, `container_y` for a column and `container_z` to layer children. Compare the same two labels in each; overlapping labels are not a readable list.

```text
widget(container_y, {
  widget(label, { caption: "First"; });
  widget(label, { caption: "Second"; });
});
```

Source example, not a rendered result. [Class registration](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw/glw_container.c#L995).

[Check a view](../../guides/debugging-view-files.md)
