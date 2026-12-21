# GLW rendering pipeline

This page describes the practical frame/debug sequence. It is not a
copy of C prototypes or a promise that C and Go schedule every update
the same way.

## Frame lifecycle

1. The platform frontend prepares a frame; GLW has current viewport
   bounds and model signals. A session can have a port or known route
   before it has a nonzero GLW frame width.
2. The layout path calculates child bounds, constraints and transforms.
   A nested image or label can have a valid size declaration yet be
   constrained by a parent or clipped by a container.
3. Render traversal paints widgets with the renderer's alpha, clip,
   transform and texture state. Draw order matters for overlays.
4. Input maps through the runtime's focus/action and hit testing paths.
   Keyboard, D-pad, mouse and touch need separate checks. A picture
   alone cannot establish that any action fired.

## Geometry and effects

A texture's source rectangle/aspect ratio and an image's allocated box are
different. Compare one high-contrast test image and a placeholder at
fixed dimensions. If using rounded corners or 9-slice edges, test on the
same renderer with the same bounds and alpha state; a visually rounded
backdrop does not imply foreground clipping. A container can change
stacking, focus or clipping together, so bisect layout with the smallest
replacement widget rather than changing all assets.

## Comparing C and Go

Use the same fixture, view, dimensions and input sequence. Verify the
first stable screenshot, start/end focus, row boundaries and Back
behavior. Report an actual difference rather than inferring a matching
optimization. A Go hidden-text optimization and a C scheduling artifact
need not have identical internal timing so long as the intended
observable behavior is correct.

Read [view debugging](../guides/debugging-view-files.md) for the complete
fixture workflow and [performance](../guides/performance-optimization.md)
for consistent measurements. C implementation pointers:
[GLW core](https://github.com/Buksa/movian/tree/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw).
