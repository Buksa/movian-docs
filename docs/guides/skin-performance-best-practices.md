# Skin performance and maintainability

The fastest-looking static screenshot is not evidence of smooth input.
Compare the same poster set and viewport, rapid focus changes, scroll
through the page boundary, and Back/reopen. Measure with and without
diagnostic logging. Prefer small, focused changes that don't alter card
semantics or destroy focus.

Keep presentation paths separate from provider I/O, avoid binding a
hidden tree to a model it does not need, and confirm any clipping,
animation or preloading changes on each renderer. Do not prescribe
hidden/focus behavior from one release as an optimization for all.
[Measurement guide](performance-optimization.md) · [Grid](../ui/widgets/grid.md).
