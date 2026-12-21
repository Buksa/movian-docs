# Debugging GLW view files

A working view has three separate requirements: it **parses**, it
**receives the intended model**, and it **renders and navigates correctly**
on the target. Diagnose in that order. A GLW file is not XML, HTML or JS.

## 1. Isolate syntax and include paths

From the plugin root:

```sh
mdev check views --core /path/to/core
```

The C analyzer can report an included file rather than the entry view.
Fix the first parser/loader error before tweaking layout. Relative
includes resolve in the view/skin context; a path under `skin://` depends
on the active skin. Keep relative fixtures inside the owned plugin tree.
A check that cannot find a required C analyzer is not a parser failure.

## 2. Test model and scope with a fixture

Open the [offline lab](plugin-lab.md) and use its view and matching JSON.
The sample label is a small, visible test of binding:

```text
widget(label, {
  caption: $self.model.metadata.title;
});
```

The exact meaning of `$self` depends on the loader/cloner context. A
view inside a cloned item can read item data instead of page data. Look
at actual property values using [DevKit](devkit.md) rather than inventing
a property name. Test a model with the intended values and with a missing
or empty key. A parser accepts some expressions that evaluate to void.

## 3. Compare real pixels and input

Use `mdev preview --name NAME --fixture FIXTURE --shot --out PNG VIEW`
with a named session that has the preview helper loaded. The inputs must
be in the allowed plugin directories. Choose a fresh output filename.
Check both the screenshot and the render log; leave ACL checks enabled.
The [lab](plugin-lab.md) includes exact commands and in-scope paths.

| Observation | Try next |
| --- | --- |
| Everything blank | Minimal label with literal text, then bind the same label to a known property. |
| Relative asset missing | Compare a tiny in-tree image with the same view and fixture; check path and filesystem scope. |
| Wrong rows or title | Compare parent and cloned scope; pass a fixture with two distinguishable items. |
| Clipping or overlap | Add temporary quads behind containers with different colors; compare dimensions before tuning alpha or padding. |
| Wrong D-pad selection | Verify that the focused widget is actually focusable; test Up, Down, Left, Right, OK and Back from first/last row. |
| Cursor works, remote doesn't | Test pointer and D-pad separately; screenshot isn't a focus/navigation test. |
| Repeated growth or stale paint | Repeat open/Back/resize on the same build and fixture; compare real measurements rather than infer a leak from allocator totals. |

## What to include in a rendering report

- Exact runtime build, backend, display resolution and UI scale.
- View and fixture revision, model values that differ and action sequence.
- Before/after PNGs with the same viewport, plus a short sanitized log.
- Whether the analyzer, preview route and actual plugin route each passed.
- Whether the behavior was reproduced in another runtime; otherwise
  mark cross-runtime parity as untested.

[GLW syntax](../ui/view-files/syntax-reference.md) · [Performance](performance-optimization.md).
