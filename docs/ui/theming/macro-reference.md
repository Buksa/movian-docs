# Define a reusable block

```text
#define ShelfTitle() {
  widget(label, { caption: "My shelf"; });
}
ShelfTitle();
```

Keep the braces around the macro body. Compare the real [ListItemBevel definition](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/theme.view#L2-L19). If a call fails, first try the widget directly, then check the definition is available before the call.

[Next exercise](../../guides/debugging-view-files.md)
