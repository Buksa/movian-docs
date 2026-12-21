# Repeat rows vertically

Use a preview fixture with `nodes`, each with its own `metadata.title`. The outer expression selects the collection, the inner one the row. This fragment supplies labels, not activation behavior. Compare `list_x` for horizontal layout.

```text
widget(list_y, {
  cloner($self.model.nodes, label, {
    caption: $self.metadata.title;
  });
});
```

Source example, not a rendered result. [Class registration](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw/glw_list.c#L723).

[Compare a list and a grid with the same data](../examples/README.md)
