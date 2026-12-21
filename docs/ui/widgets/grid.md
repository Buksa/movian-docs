# Grid Layouts

## Overview

The reviewed C skin's grid is an `array` widget. The filename
`pages/grid.view` is not the widget name. Use a fixed row for static
content, a `list_x` for one scrolling strip, and an `array` plus
`cloner` for a model of cards. If you want a perspective cover strip,
start with the native `coverflow` class rather than modeling it as an
array. C and Go both register a `coverflow` class in the reviewed
sources; that does not prove visual parity on your builds.

## Grid Patterns

### Array Widget

This shows the primitive layout independently of any theme macros.
Give the view fixture nodes with metadata titles before trying this
in the player:

```view
widget(array, {
    childTilesX: 4;
    childTilesY: 3;
    Xspacing: 0.5em;
    Yspacing: 0.5em;
    cloner($self.model.nodes, label, {
        caption: $self.metadata.title;
        focusable: true;
    });
});
```

The array reads track counts, not a CSS string and not the
fictional XML attributes `columns`, `rows`, or `childWidth` used in
some older guides. `$self` is the page outside the cloner and a card
inside it. The stock C view adds its scrollbar, clipping, skin-specific
item loader and a responsive column expression.

### Nested Container Grid

Use a parent `container_y` and manually authored `container_x` rows when
the number and arrangement of cells are known in advance. It does not
automatically page data or turn a flat collection into rows.

## Focus and pagination

1. Test the first and last card with a D-pad or keyboard.
2. Try zero items, a partial last row, missing artwork and long labels.
3. If the view itself requests further pages, check that it actually
   reissues demand after a short append. Guard against duplicate
   in-flight requests and stale callbacks after Back.
4. Compare the same fixture and viewport on C and Go if shipping to
   both. A parser pass is not evidence a card became focusable.

See [pagination](../../guides/pagination-and-caching.md) and the
[DevKit workflow](../../guides/devkit.md). Sources: C
`glwskins/flat/pages/grid.view`, `src/ui/glw/glw_array.c`, and
`src/ui/glw/glw_coverflow.c`; Go `internal/ui/glw/glw_coverflow.go`.
