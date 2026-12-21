# Read and write a GLW view

GLW views are property-driven scene definitions, not HTML, CSS or
JavaScript. A typical view contains `widget(class, { ... });`
forms, references such as `$self.model.metadata.title`, and semicolon
terminated attributes. Keep scope in mind when entering a cloner:
the cloned item can become the new `$self`.

```text
widget(label, {
  caption: $self.model.metadata.title;
});
```

Use the [SDK language reference](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/view/references/glw-view-language.md)
for expressions, includes and macros; confirm exact behavior against
the target skin. A successful `mdev check views` uses the C parser and
does not check the value of every runtime expression or the picture
on screen. See [previewing a view](../../guides/debugging-view-files.md).
