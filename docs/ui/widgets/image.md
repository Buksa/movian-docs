# Show a picture

Supply your own `cover.png` beside the view. Test once with the file and once without. A successful parse does not prove the file was decoded.

```text
widget(image, {
  source: "cover.png";
});
```

Source example, not a rendered result. [Class registration](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw/glw_image.c#L1508).

[Check a view](../../guides/debugging-view-files.md)
