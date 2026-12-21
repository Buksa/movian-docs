# Starting a GLW skin or plugin view

The old generator was an experiment, not a current compatibility promise.
For a plugin choose an in-project view and derive its model from your
route. For a full skin use the exact target's skin as a structural
reference and identify which globals and macros the view actually needs.

Use the [lab view and fixture](plugin-lab.md) to check the parser and
render pipeline. Read [skin structure](../ui/theming/skin-structure.md)
before copying whole-skin entry files. Test Back, menu overlays, focus
and missing assets on the real runtime.
