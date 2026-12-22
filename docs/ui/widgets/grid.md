# Arrange cards

Try four nodes. Check what happens to the last row. This fragment does not implement focus or pagination. Compare the [flat home grid](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/pages/home.view#L86-L146).

```text
widget(array, {
  childTilesX: 3;
  cloner($self.model.nodes, label, {
    caption: $self.metadata.title;
  });
});
```

Source example, not a rendered result. [Class registration](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw/glw_array.c#L750).

[Try a two-column grid and a partial last row](../examples/README.md)
