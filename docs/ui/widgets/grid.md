# Grid Layouts

!!! warning "No grid widget in Movian 6"
    Movian 6 does not register a `grid` widget. Use `array` for automatic two-dimensional layout.

Grid layouts arrange widgets in a two-dimensional grid pattern with rows and columns. They can be built with nested containers or the registered `array` widget.

## Overview

Grid layouts in Movian can be created using:

- **Nested Containers** - container_y with container_x children
- **Array Widget** - Registered widget for two-dimensional layouts
- **Cloner with `array`** - Dynamic grid generation

**Source Reference:** `glw_array_layout`, `glw_array_set_int`, and the container layout functions

## Grid Patterns

### Nested Container Grid

One way to build a small grid is to nest containers:

```view
widget(container_y, {
  spacing: 10;
  widget(container_x, {
    spacing: 10;
    widget(quad, { width: 100; height: 100; });
    widget(quad, { width: 100; height: 100; });
    widget(quad, { width: 100; height: 100; });
  });
  widget(container_x, {
    spacing: 10;
    widget(quad, { width: 100; height: 100; });
    widget(quad, { width: 100; height: 100; });
    widget(quad, { width: 100; height: 100; });
  });
});
```

**Advantages:**
- Simple and explicit
- Full control over layout
- Easy to understand

**Disadvantages:**
- Verbose for large grids
- Manual row management
- Not dynamic

**Source:** `glw_container_x_layout` and `glw_container_y_layout`

### Array Widget

The array widget provides automatic grid layout:

```view
widget(array, {
  childTilesX: 4;
  childTilesY: 3;
  Xspacing: 10;
  Yspacing: 10;
  cloner($self.model.nodes, container_z, {
    widget(image, { source: $self.metadata.icon; });
  });
});
```

**Properties:**
- **childTilesX**: Number of columns
- **childTilesY**: Rows per visible page; used only together with `childTilesX`
- **Xspacing** / **Yspacing**: Horizontal and vertical gaps in pixels

Without tile counts, `array` uses 100 px cells; with only `childTilesX`, cells are square.

**Source:** `glw_array_layout`, `glw_array_set_int`

### Dynamic Grid with Cloner

For data-driven grids, use an `array` with a cloner:

```view
widget(array, {
  childTilesX: 4;
  Xspacing: 10;
  Yspacing: 10;
  cloner($self.model.nodes, container_z, {
    widget(image, { source: $self.metadata.thumbnail; });
  });
});
```

**Behavior:**
- Items are arranged into rows and columns
- Rows are created as needed
- The array is scrollable

## Grid Properties

### Column Count

Controls number of columns in grid:

```view
widget(array, {
  childTilesX: 5;
  cloner($self.model.nodes, container_z, {
    widget(label, { caption: $self.metadata.title; });
  });
});
```

**Type:** Integer  
**Default:** As many 100 px cells as fit<br>
**Effect:** Determines grid width

### Spacing

Gap between grid cells:

```view
widget(array, {
  childTilesX: 4;
  Xspacing: 15;
  Yspacing: 15;
});
```

**Type:** Integer (pixels)  
**Applies to:** Both horizontal and vertical gaps

### Cell Sizing

#### Fixed Size

All cells same size:

```view
widget(array, {
  childTilesX: 3;
  childTilesY: 2;
  Xspacing: 10;
  Yspacing: 10;
});
```

Cell width is the available width divided by `childTilesX`; when `childTilesY` is set, cell height is the available height divided by `childTilesY` (after spacing gaps).

#### Flexible Size

With no tile-count attributes, cells use default 100 px squares:

```view
widget(array, {
  widget(quad, { color: [1, 0, 0]; });
  widget(quad, { color: [0, 1, 0]; });
  widget(quad, { color: [0, 0, 1]; });
});
```

With only `childTilesX`, cells are square too.

#### Aspect Ratio

Array cell dimensions come from its tile counts and available area. An image's `aspect` attribute does not set the array cell size.

## Layout Algorithms

### Flow Layout

Items flow left-to-right, top-to-bottom:

```
[1] [2] [3] [4]
[5] [6] [7] [8]
[9] [10] ...
```

**Implementation:** Array widget or nested containers

### Justified Grid

Items stretch to fill available width:

```view
widget(container_x, {
  widget(label, { caption: "One"; weight: 1; });
  widget(label, { caption: "Two"; weight: 1; });
  widget(label, { caption: "Three"; weight: 1; });
});
```

Equal weights distribute the available width; `homogenous` instead gives fixed-width children the width of the largest child.

**Source:** `glw_container_x_layout`, `glw_container_x_constraints`

### Masonry Layout

Variable height items in columns:

```view
widget(container_x, {
  widget(container_y, {
    weight: 1;
    widget(quad, { height: 100; color: [1, 0, 0]; });
    widget(quad, { height: 150; color: [0, 1, 0]; });
  });
  widget(container_y, {
    weight: 1;
    widget(quad, { height: 120; color: [0, 0, 1]; });
    widget(quad, { height: 180; color: [1, 1, 0]; });
  });
});
```

This manually places items in columns; it does not balance a masonry layout automatically. The visual style was not tested.

## Scrollable Grids

### Vertical Scrolling Grid

```view
widget(list_y, {
  spacing: 10;
  widget(container_x, {
    spacing: 10;
    height: 150;
    widget(image, { source: "thumb1.jpg"; width: 200; });
    widget(image, { source: "thumb2.jpg"; width: 200; });
    widget(image, { source: "thumb3.jpg"; width: 200; });
  });
  widget(container_x, {
    spacing: 10;
    height: 150;
    widget(image, { source: "thumb4.jpg"; width: 200; });
    widget(image, { source: "thumb5.jpg"; width: 200; });
    widget(image, { source: "thumb6.jpg"; width: 200; });
  });
});
```

**Behavior:**
- Vertical scrolling
- Rows remain intact
- Rendering performance was not measured

### Horizontal Scrolling Grid

```view
widget(list_x, {
  spacing: 10;
  widget(container_y, {
    spacing: 10;
    width: 100;
    widget(quad, { height: 100; color: [1, 0, 0]; });
    widget(quad, { height: 100; color: [0, 1, 0]; });
    widget(quad, { height: 100; color: [0, 0, 1]; });
  });
  widget(container_y, {
    spacing: 10;
    width: 100;
    widget(quad, { height: 100; color: [1, 1, 0]; });
    widget(quad, { height: 100; color: [1, 0, 1]; });
    widget(quad, { height: 100; color: [0, 1, 1]; });
  });
});
```

**Behavior:**
- Horizontal scrolling
- Columns remain intact
- Suitable for carousels

## Navigation

### Grid Navigation

Navigation in grids requires proper focus handling:

```view
widget(container_y, {
  navWrap: true;
  widget(container_x, {
    navWrap: true;
    widget(label, { caption: "1"; focusable: true; });
    widget(label, { caption: "2"; focusable: true; });
  });
  widget(container_x, {
    navWrap: true;
    widget(label, { caption: "3"; focusable: true; });
    widget(label, { caption: "4"; focusable: true; });
  });
});
```

**Behavior:**
- Up/Down moves between rows
- Left/Right moves within row
- Focus wraps inside each container that has `navWrap: true`, when the global focus-wrap setting is on

### Focus Memory

The `id` attribute names a widget; it does not remember a column. `navPositional` is available for position-based navigation, but its behavior for this grid example has not been tested.

## Common Patterns

### Photo Grid

```view
widget(list_y, {
  spacing: 10;
  padding: [10, 10, 10, 10];
  widget(container_x, {
    spacing: 10;
    height: 150;
    widget(image, { source: "photo1.jpg"; width: 200; focusable: true; });
    widget(image, { source: "photo2.jpg"; width: 200; focusable: true; });
    widget(image, { source: "photo3.jpg"; width: 200; focusable: true; });
  });
  widget(container_x, {
    spacing: 10;
    height: 150;
    widget(image, { source: "photo4.jpg"; width: 200; focusable: true; });
    widget(image, { source: "photo5.jpg"; width: 200; focusable: true; });
    widget(image, { source: "photo6.jpg"; width: 200; focusable: true; });
  });
});
```

### Movie Poster Grid

```view
widget(list_y, {
  spacing: 15;
  widget(container_x, {
    spacing: 15;
    homogenous: true;
    widget(container_z, {
      focusable: true;
      widget(image, { source: "poster1.jpg"; });
      widget(container_y, {
        align: bottom;
        widget(label, { caption: "Movie Title"; });
      });
    });
    widget(container_z, {
      focusable: true;
      widget(image, { source: "poster2.jpg"; });
      widget(container_y, {
        align: bottom;
        widget(label, { caption: "Movie Title"; });
      });
    });
  });
});
```

### Icon Grid

```view
widget(container_y, {
  spacing: 20;
  align: center;
  widget(container_x, {
    spacing: 20;
    align: center;
    widget(container_y, {
      focusable: true;
      widget(icon, { source: "app1.png"; size: 96; });
      widget(label, { caption: "App 1"; align: center; });
    });
    widget(container_y, {
      focusable: true;
      widget(icon, { source: "app2.png"; size: 96; });
      widget(label, { caption: "App 2"; align: center; });
    });
  });
  widget(container_x, {
    spacing: 20;
    align: center;
    widget(container_y, {
      focusable: true;
      widget(icon, { source: "app3.png"; size: 96; });
      widget(label, { caption: "App 3"; align: center; });
    });
    widget(container_y, {
      focusable: true;
      widget(icon, { source: "app4.png"; size: 96; });
      widget(label, { caption: "App 4"; align: center; });
    });
  });
});
```

### Responsive Grid

```view
widget(array, {
  childTilesX: $ui.width > 1920 ? 6 : 4;
  cloner($self.model.nodes, container_z, {
    widget(image, { source: $self.metadata.icon; });
  });
});
```

### Data-Driven Grid

```view
widget(array, {
  childTilesX: 4;
  Xspacing: 10;
  Yspacing: 10;
  cloner($self.model.nodes, container_z, {
    widget(image, { source: $self.metadata.thumbnail; focusable: true; });
  });
});
```

## Advanced Techniques

### Variable Column Count

Adjust columns based on screen size:

```view
widget(array, {
  childTilesX: $ui.width > 1920 ? 6 : 4;
  cloner($self.model.nodes, container_z, {
    widget(image, { source: $self.metadata.icon; });
  });
});
```

### Lazy Loading

Load grid items on demand:

`array`, `list_x`, and `list_y` ask the model for more items when you scroll near the end (pagination). Every delivered item gets a widget; this behavior is not a performance benchmark.

### Staggered Grid

Offset rows for visual interest:

```view
widget(container_y, {
  widget(container_x, {
    padding: [0, 0, 0, 0];
    widget(quad, { width: 100; height: 100; color: [1, 0, 0]; });
    widget(quad, { width: 100; height: 100; color: [0, 1, 0]; });
  });
  widget(container_x, {
    padding: [50, 0, 0, 0];
    widget(quad, { width: 100; height: 100; color: [0, 0, 1]; });
    widget(quad, { width: 100; height: 100; color: [1, 1, 0]; });
  });
});
```

**Effect:** Zigzag or offset pattern

## Performance Optimization

### Limit Visible Items

Only render visible grid cells:

```view
widget(list_y, {
  widget(container_x, {
    height: 150;
    widget(image, { source: "thumb1.jpg"; width: 200; });
    widget(image, { source: "thumb2.jpg"; width: 200; });
  });
});
```

`list_y` does not draw off-screen rows, but the widgets for delivered items are still created.

### Fixed Sizes

Use fixed sizes when possible:

```view
widget(array, {
  childTilesX: 4;
  childTilesY: 3;
  Xspacing: 10;
  Yspacing: 10;
});
```

Performance impact of setting tile counts was not measured.

### Avoid Deep Nesting

Keep grid structure shallow:

```view
// Shallower nesting
widget(list_y, {
  widget(container_x, {
    widget(quad, { width: 100; height: 100; });
  });
});

// Deeper nesting
widget(list_y, {
  widget(container_z, {
    widget(container_y, {
      widget(container_x, {
        widget(quad, { width: 100; height: 100; });
      });
    });
  });
});
```

The shallower example is easier to read; runtime performance was not measured.

## Troubleshooting

### Uneven Spacing

- Check spacing values on all containers
- Verify padding settings
- Ensure consistent cell sizes
- Test with different content

### Navigation Issues

- Verify focusable attributes
- Check navigation event handlers
- Test focus order
- Ensure proper container hierarchy

### Layout Breaks

- Check container constraints
- Verify weight values
- Test with different screen sizes
- Validate cell dimensions

### Performance Problems

- Check the layout and property data first
- Profile before making performance changes; the examples here are not benchmarks

## See Also

- [Container Widgets](container.md) - Layout containers
- [List Widgets](list.md) - Scrollable lists
- [Array Widget](../view-files/elements-reference.md#array) - Registered two-dimensional layout widget
- [Cloner Widget](../view-files/elements-reference.md#cloner) - Dynamic content
- [View File Syntax](../view-files/syntax-reference.md) - Complete syntax reference
