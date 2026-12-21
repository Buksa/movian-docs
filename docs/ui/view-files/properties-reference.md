# View File Properties Reference

A GLW expression can read a property from the model or set a widget
attribute. These are separate namespaces: `$self.model.metadata.title`
is a property; `caption` is an attribute that can read it. See the
[registered attributes](attributes-reference.md) for the other half of
the interface.

## Scope roots

| Root | Typical use |
| --- | --- |
| `$self` | Current page or current cloned item. |
| `$parent` | Parent binding, not an arbitrary global parent widget. |
| `$view`, `$parentview` | State for the current view file and its enclosing view scope. |
| `$args` | Arguments passed into a loaded view. |
| `$clone` | State local to one generated clone. |
| `$core`, `$nav`, `$ui`, `$global` | Host state exposed by the chosen runtime and context; verify exact paths. |

There is no general `$page` root in the reviewed C tree. Do not assume
that undocumented host state is readable, writable or stable.

## Page and item scopes

```view
widget(container_y, {
    widget(label, {
        caption: $self.model.metadata.title;
    });
    cloner($self.model.nodes, label, {
        caption: $self.metadata.title ?? "Untitled item";
    });
});
```

The page title and item title can have the same name but live on
different models. When a page uses a loader to pass an argument into
another view, check the receiving scope and whether the receiver needs
a property reference or a current value. A prop link and a scalar
assignment are not interchangeable.

## Property Expressions

Test the property path on a fixture with one item, then something that
does not define that path. A view can parse even when it receives void.
Inspect the actual model and logs before changing the renderer or
adding a global fallback.

Source: C `src/ui/glw/glw_scope.c` and `glw_view_eval.c`. For
application-side properties, see [plugin properties](../../plugins/api/prop-api.md);
for examples and checking, see [GLW syntax](syntax-reference.md) and
[view debugging](../../guides/debugging-view-files.md).
