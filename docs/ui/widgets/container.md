# Container Widgets

Container widgets are fundamental layout components in Movian's GLW system that organize and position child widgets. They provide flexible layout mechanisms for building complex user interfaces.

## Overview

Movian provides three primary container types that differ in their layout direction:

- **container_x** (hbox) - Horizontal layout
- **container_y** (vbox) - Vertical layout  
- **container_z** (zbox) - Stacked/layered layout

**Source Reference:** `movian/src/ui/glw/glw_container.c`

## Container Types

### container_x (hbox)

Arranges child widgets horizontally from left to right.

**Properties:**
- **spacing**: Gap between child widgets (in pixels)
- **padding**: Internal padding [left, top, right, bottom]
- **align**: Horizontal child alignment (left, center, right)
- **homogenous**: When enabled, all children get equal width

**Layout Behavior:**
- Children with fixed width constraints maintain their size
- Remaining space is distributed among weighted children
- Supports aspect ratio constraints for children
- Can use table mode for column-based layouts

**Example:**
```view
widget(container_x, {
  spacing: 10;
  padding: [5, 10, 5, 10];
  widget(image, { source: "icon1.png"; });
  widget(label, { caption: "Item 1"; });
  widget(image, { source: "icon2.png"; });
});
```

**Source:** `glw_container_x_layout`, `glw_container_x_constraints`

### container_y (vbox)

Arranges child widgets vertically from top to bottom.

**Properties:**
- **spacing**: Gap between child widgets (in pixels)
- **padding**: Internal padding [left, top, right, bottom]
- **align**: Vertical child alignment (top, center, bottom)
- **autofade**: Fades out hidden or removed children

**Layout Behavior:**
- Children with fixed height constraints maintain their size
- Remaining space is distributed among weighted children
- Supports smooth transitions when children are added/removed when `autofade` is on
- Can anchor to top or bottom

**Example:**
```view
widget(container_y, {
  spacing: 15;
  align: top;
  widget(label, { caption: "Title"; });
  widget(label, { caption: "Subtitle"; });
  widget(container_x, {
    // Nested horizontal container
  });
});
```

**Source:** `glw_container_y_layout`

### container_z (zbox)

Stacks child widgets on top of each other (z-axis layering).

**Properties:**
- **align**: Controls how children are positioned within the container
- **zoffset**: Higher values render on top

**Layout Behavior:**
- All children occupy the same space
- Children are rendered in order (last child on top)
- Useful for overlays, backgrounds, and layered effects
- Copies constraints from the first visible child that has any

**Example:**
```view
widget(container_z, {
  widget(image, { source: "background.png"; });
  widget(container_y, {
    widget(label, { caption: "Overlay Text"; });
  });
});
```

**Source:** `glw_container_z_layout`

## Common Properties

### Spacing

Controls the gap between child widgets.

```view
widget(container_x, {
  spacing: 20;
  // 20 pixel gap between children
});
```

**Type:** Integer (pixels)  
**Default:** 0  
**Applies to:** container_x, container_y

### Padding

Internal padding around the container's content area.

```view
widget(container_y, {
  padding: [10, 20, 10, 20];
  // left:10, top:20, right:10, bottom:20
});
```

**Type:** Four integers [left, top, right, bottom]  
**Default:** [0, 0, 0, 0]  
**Applies to:** container_x, container_y

### Align

Controls how children are positioned when they don't fill the container.

**Values:**
- `left` / `top` - Align to start
- `center` - Center alignment
- `right` / `bottom` - Align to end

```view
widget(container_x, {
  align: center;
  // Children centered horizontally
});
```

**Source:** `set_align`

## Advanced Features

### Homogenous Mode

When enabled on container_x, all children receive equal width based on the largest child.

```view
widget(container_x, {
  homogenous: true;
  widget(label, { caption: "OK"; });
  widget(label, { caption: "Cancel"; });
  // Both children get the same width
});
```

**Source:** `glw_container_x_constraints`

### Weight System

Children without fixed constraints can specify a weight to control space distribution.

```view
widget(container_x, {
  widget(label, { caption: "One"; weight: 1; });  // Gets 1/3 of available space
  widget(label, { caption: "Two"; weight: 2; });  // Gets 2/3 of available space
});
```

**Source:** `glw_container_x_layout`

### Aspect Ratio Constraints

An image with `aspectConstraint: true` requests width in proportion to its picture.

```view
widget(container_x, {
  widget(image, { source: "dataroot://res/svg/Movie.svg"; aspectConstraint: true; });
});
```

**Source:** `glw_container_x_layout`

### Table Mode

Container_x supports table mode for column-aligned layouts.

```view
widget(table, {
  widget(container_x, {
    tableMode: true;
    widget(label, { caption: "Name:"; });
    widget(label, { caption: "John"; });
  });
  widget(container_x, {
    tableMode: true;
    widget(label, { caption: "Age:"; });
    widget(label, { caption: "30"; });
  });
});
```

**Source:** `table_recompute`

## Layout Algorithm

### Constraint Resolution

1. **Fixed Size Children**: Children with explicit width/height constraints are measured first
2. **Weighted Children**: Remaining space is distributed based on weights
3. **Aspect Ratio**: Children with aspect constraints are sized to maintain ratio
4. **Alignment**: Final positioning based on alignment settings

**Source:** `glw_container_x_constraints`, `glw_container_x_layout`, `glw_container_y_layout`

### Rendering Order

- **container_x/y**: Children rendered in document order
- **container_z**: Children rendered in document order
- Containers do not clip; wrap content in `clip`

**Source:** `glw_container_x_layout`, `glw_container_y_layout`, `glw_container_z_layout`

## Event Handling

Containers support navigation events:

- **container_x**: Handles left/right navigation
- **container_y**: Handles up/down navigation
- **container_z**: Has no navigation of its own

**Source:** `glw_container_x` and `glw_container_y` class registrations

## Performance Considerations

Performance impact of container counts, nesting, and `autofade` was not measured here.

## Common Patterns

### Centered Content

```view
widget(container_y, {
  align: center;
  widget(label, { caption: "Centered Text"; align: center; });
});
```

### Header/Content/Footer Layout

```view
widget(container_y, {
  widget(container_x, { height: 50; });  // Header
  widget(container_y, { weight: 1; });  // Content (fills remaining space)
  widget(container_x, { height: 40; }); // Footer
});
```

### Sidebar Layout

```view
widget(container_x, {
  widget(container_y, { width: 200; });  // Sidebar
  widget(container_y, { weight: 1; });   // Main content
});
```

## See Also

- [List Widgets](list.md) - For scrollable content
- [Grid Layouts](grid.md) - For grid-based layouts
- [View File Syntax](../view-files/syntax-reference.md) - Complete syntax reference
