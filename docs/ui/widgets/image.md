# Images, backdrops and rounded corners

Use test assets that include a transparent PNG, a missing poster, a
large poster and different aspect ratios. Choose whether to crop or
letterbox rather than letting loading or fallback change card geometry.

For round corners, first check [native GLW attributes](../view-files/attributes-reference.md).
A rounded SVG background doesn't prove the poster is clipped. Verify the
edge on a contrasting background and separately for focused and
unfocused cards. Run the same test on both targets before relying on
9-slice, alpha edges or clipping behavior.

[List and grid](grid.md) · [View screenshot](../../guides/debugging-view-files.md).
