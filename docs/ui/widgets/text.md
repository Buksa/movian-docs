# Text

Use `label` for display. Compare a short title with a long one. Check clipping at the target width rather than assuming a font size will fit.

```text
widget(label, {
  caption: $self.model.metadata.title;
});
```

Source example, not a rendered result. [Class registration](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw/glw_text_bitmap.c#L1514).

[Check a view](../../guides/debugging-view-files.md)
