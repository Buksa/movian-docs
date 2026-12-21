# GLW architecture overview

GLW is the widget system rendering player views and reacting to the
navigation/property model. The overview below is rooted in the public
C Movian 6 source. Go reimplements the subsystem under its own GLW
packages; do not copy C memory and rendering assumptions into Go.

## System architecture

A navigator exposes the current page as properties; a skin selects the
view responsible for that page; the loader and evaluator instantiate
widgets and bindings; the platform frontend drives the layout and
render loop. A plugin normally contributes route data and optional
views, not the platform renderer.

| Layer | C source area | Symptom to investigate |
| --- | --- | --- |
| Navigator/model | `src/navigator.c`, `src/prop/` | Wrong page, absent title or stale items. |
| View loading and expressions | `src/ui/glw/glw_view_loader.c`, `glw_view_lexer.c`, `glw_view_parser.c`, `glw_view_eval.c` | Include failure, unknown token, missing dynamic dependency. |
| Widget class and layout | `src/ui/glw/glw.c`, widget-specific C files | Wrong focus, clipping or bounds with correct data. |
| Render backend | GLW renderer and platform frontend files | Correct layout logic with different pixels, textures or timing. |
| Theme | `glwskins/flat/` | A page works under the stock skin but not in a custom theme. |

## Root, widgets and class behavior

The root maintains UI state for a renderer, including the frame context
and navigation/focus. Each widget instance belongs to a class; class
methods implement behavior such as layout, render and event handling.
Do not infer supported attributes from a class's name. Inspect the
implementation or [element catalogue](view-files/elements-reference.md)
and test the actual view.

Within a view, property bindings can resolve or update as model state
changes. A cloner creates items for a property-backed collection, with
a new item context. A visible label in a preview does not show that
focus or action dispatch to nested widgets is correct.

## Widget lifecycle and events

Test four stages: load a simple view, attach a model, move focus and
activate an item, then navigate away and reopen. For hardware sprites
and text, timing and resource reuse may differ by backend. Claims about
fixed allocation sizes, widget references, or a third-party frontend
should be checked against the named implementation; none is an API
contract for a plugin view.

[Pipeline](rendering-pipeline.md) · [Debugging](../guides/debugging-view-files.md) ·
[Baseline](../meta/source-references.md).
