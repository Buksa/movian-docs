# A first GLW view

A view describes what to draw. The [catalog fixture](../plugins/examples/lab/views/fixture.json) gives it a title without a request. Save [title.view](../plugins/examples/lab/views/title.view) beside that file:

```text
widget(label, {
  caption: $self.model.metadata.title;
});
```

[Preview the pair](../guides/plugin-lab.md). Expect **Catalog Lab Preview**. Change only the JSON title and preview again. This tests the binding in preview, not a live route. For a row inside a cloner, first find out what `$self` refers to there. [Widget names](view-files/elements-reference.md) · [Attributes](view-files/attributes-reference.md).
