# GLW Element Index

**Source revision:** movian6, commit 08cbfc5fd

## Overview

This page summarizes selected GLW widget classes used in view files. For detailed information about each element, see the [Elements Reference](../ui/view-files/elements-reference.md).

## Quick Reference Table

| Element | Category | Purpose | Common Use Cases |
|---------|----------|---------|------------------|
| `container_x` | Container | Horizontal layout | Toolbars, button groups, horizontal menus |
| `container_y` | Container | Vertical layout | Lists, forms, vertical menus |
| `container_z` | Container | Z-axis stacking | Overlays, backgrounds, layered UI |
| `list_x` | List | Horizontal scrollable list | Carousels, horizontal galleries |
| `list_y` | List | Vertical scrollable list | Content lists, menus, feeds |
| `array` | Layout | Grid layout | Photo galleries, app grids, thumbnails |
| `deck` | Layout | Card stack (one visible) | Page navigation, wizards |
| `label` | Content | Text display | Titles, descriptions, captions |
| `text` | Content | Editable text | Text input fields, search boxes |
| `image` | Content | Image display | Icons, photos, thumbnails |
| `video` | Content | Video playback | Media player, video preview |
| `quad` | Content | Colored rectangle | Backgrounds, separators, highlights |
| `icon` | Content | Icon display | UI icons, status indicators |
| `bar` | Content | Progress/level bar | Progress indicators, volume levels |
| `loader` | Dynamic | Dynamic view loading | Conditional UI, page loading |
| `cloner()` | Function | Repeats a widget body for each source item | Data-driven lists, repeated items |
| `slider_x` | Interactive | Horizontal slider | Scrollbars, progress indicators |
| `slider_y` | Interactive | Vertical slider | Scrollbars, vertical controls |
| `backdrop` | Effect | Picture behind a child | Panel backgrounds |
| `mirror` | Effect | Reflection effect | Mirror images, reflections |
| `displacement` | Effect | Move/scale/rotate a child | Child offsets and small animations |
| `rotator` | Effect | Spins a child | Spinning elements, transitions |
| `expander_x` | Effect | Horizontal expansion | Collapsible sections |
| `expander_y` | Effect | Vertical expansion | Collapsible sections, accordions |
| `layer` | Special | Z-order management | Page layers, modal dialogs |
| `playfield` | Special | Page stack with transitions | Switching between pages |
| `underscan` | Special | Screen boundary management | TV-safe areas, overscan |
| `border` | Special | Border rendering | Decorative borders, frames |

Other source classes not listed above: `clip`, `clist`, `coverflow`, `cube`, `cursor`, `detachable`, `fader`, `flicker`, `freefloat`, `frontdrop`, `bloom`, `dummy`, `keyintercept`, `linebox`, `popup`, `repeatedimage`, `resizer`, `segway`, `slideshow`, `stencil`, `style`, `table`, `throbber`, `throbber3d`, `throbbertri`, `view`.

## Elements by Category

### Container Elements

**Purpose**: Layout and organize child widgets

Examples below use GLW view syntax, not XML.

| Element | Layout Direction | Scrollable | Best For |
|---------|-----------------|------------|----------|
| `container_x` | Horizontal | No | Fixed horizontal layouts |
| `container_y` | Vertical | No | Fixed vertical layouts |
| `container_z` | Z-axis (stacked) | No | Overlays and layers |
| `list_x` | Horizontal | Yes | Scrollable horizontal content |
| `list_y` | Vertical | Yes | Scrollable vertical content |
| `array` | Grid (2D) | Paged | Multi-column/row layouts |
| `deck` | Stacked (one visible) | No | Page navigation |

**Key Attributes**:

- `spacing` - Space between children
- `padding` - Internal padding
- `align` - Child alignment
- `homogenous` - Equal child sizing

**Example**:
```view
widget(container_y, {
  spacing: 10;
  padding: [20, 20, 20, 20];
  widget(label, { caption: "Title"; });
  widget(container_x, {
    spacing: 5;
    widget(image, { source: "skin://icons/ic_folder_48px.svg"; });
    widget(label, { caption: "Description"; });
  });
});
```

### Content Display Elements

**Purpose**: Display text, images, and media

| Element | Content Type | Supports | Best For |
|---------|--------------|----------|----------|
| `label` | Text | Rich text, styling | Static text display |
| `text` | Text | Editing, binding | Text input fields |
| `image` | Image | Scaling, effects | Photos, icons, thumbnails |
| `video` | Video | Playback, audio | Video content |
| `quad` | Color | Solid color | Backgrounds, separators |
| `icon` | Image | SVG, PNG | UI icons |
| `bar` | Visual | Fill level | Progress, volume |

**Key Attributes**:

- `caption` - Text content (label, text)
- `source` - Content source (image, video, icon)
- `itemModel` - Required model input for the `video` widget
- `color` - Primary color
- `alpha` - Transparency
- `size` - Font size (text) or scale

**Example**:
```view
widget(container_x, {
  widget(image, {
    source: $self.metadata.icon;
    aspectConstraint: true;
    width: 100;
    height: 100;
  });
  widget(container_y, {
    widget(label, { caption: $self.metadata.title; size: 18; bold: true; });
    widget(label, { caption: $self.metadata.description; maxlines: 3; ellipsize: true; });
  });
});
```

### Dynamic Content Elements

**Purpose**: Load and generate content dynamically

| Element or Function | Purpose | Creates | Updates |
|---------------------|---------|---------|---------|
| `loader` | Load view files | Single view instance | On source change |
| `cloner()` | Replicate widgets | Multiple widget instances | On data change |

**Key Attributes**:

- **loader**: `source`, `args`, `time`, `effect`, `autohide`
- **cloner()**: arguments `source`, `class`, `body`

**Example**:
```view
widget(loader, {
  source: $view.contentView;
  args: $view.data;
  time: 0.3;
  effect: blend;
});

widget(list_y, {
  cloner($self.model.nodes, container_x, {
    focusable: true;
    onEvent(activate, navOpen($self.url));
    widget(image, { source: $self.metadata.icon; });
    widget(label, { caption: $self.metadata.title; });
  });
});
```

### Interactive Elements

**Purpose**: Handle user input and interaction

| Element | Input Type | Value Type | Best For |
|---------|------------|------------|----------|
| `slider_x` | Horizontal drag | Numeric | Horizontal sliders |
| `slider_y` | Vertical drag | Numeric | Vertical scrollbars |
| `text` | Keyboard | String | Text input |

**Key Attributes**:

- `bind()` - Binds the widget value
- `min`, `max`, `step` - Range and increment
- `focusable` - Can receive focus
- `onEvent` - Event handlers

**Example**:
```view
widget(slider_x, {
  bind($view.volume);
  min: 0;
  max: 100;
  step: 1;
  focusable: true;
});

widget(text, {
  bind($view.username);
  focusable: true;
});
```

### Effect Elements

**Purpose**: Apply visual effects to children

| Element | Effect Type | Parameters | Performance |
|---------|-------------|------------|-------------|
| `backdrop` | Picture behind a child | `source`, `alpha`, `color` | Profile on target device |
| `mirror` | Reflection | None | Profile on target device |
| `displacement` | Move/scale/rotate child | `translation`, `scaling`, `rotation`, `padding` | Profile on target device |
| `rotator` | Spins a child | None | Profile on target device |
| `expander_x`, `expander_y` | Expand/collapse | `expansion` | Profile on target device |

**Key Attributes**:

- `backdrop`: `source`, `alpha`, `color`
- `displacement`: `translation`, `scaling`, `rotation`, `padding`
- `expander_x`, `expander_y`: `expansion`
- `mirror` and `rotator` have no attributes of their own

**Example**:
```view
widget(rotator, {
  widget(image, { source: "skin://icons/ic_refresh_48px.svg"; });
});
```

### Layout Elements

**Purpose**: Specialized layout management

| Element | Layout Type | Features | Best For |
|---------|-------------|----------|----------|
| `array` | Grid | Multi-column/row | Galleries, app grids |
| `deck` | Stack | One visible | Page navigation |
| `layer` | Z-order | Layer management | Modal dialogs |
| `playfield` | Page stack | Transitions | Switching pages |
| `underscan` | Boundary | Safe area | TV interfaces |

**Key Attributes**:

- **array**: `childTilesX`, `childTilesY`, `Xspacing`, `Yspacing`
- **deck**: `effect`, `time`
- **layer**: Z-order management
- **underscan**: Screen boundary handling

**Example**:
```view
widget(array, {
  childTilesX: 4;
  childTilesY: 3;
  Xspacing: 15;
  Yspacing: 10;
  cloner($self.model.nodes, container_z, {
    widget(image, { source: $self.metadata.icon; });
    widget(label, { caption: $self.metadata.title; });
  });
});
```

## Element Compatibility Matrix

### Parent-Child Compatibility

| Parent Element | Can Contain | Cannot Contain | Notes |
|----------------|-------------|----------------|-------|
| `container_*` | Any element | - | Universal containers |
| `list_*` | Any element | - | Scrollable containers |
| `array` | Any element | - | Grid layout |
| `deck` | Any element | - | Card stack |
| `loader` | Dynamic view | - | Loads a view file |
| `label` | - | - | Leaf text widget |
| `image` | One child | - | Backdrop can draw a child over its image |
| `video` | - | - | Playback surface |
| `quad` | - | - | Solid-color widget |
| `backdrop` | One child | - | Picture behind its child |
| `mirror` | One child | - | Effect wrapper |
| `rotator` | One child | - | Effect wrapper |
| `expander_x`, `expander_y` | One child | - | Effect wrappers |

`cloner(source, class, body)` is a function that builds repeated child widgets, not a parent widget.

### Nesting Recommendations

**✅ Good Patterns**:
```view
// Clear hierarchy
widget(container_y, {
  widget(label, { caption: "Title"; });
  widget(list_y, {
    cloner($self.model.nodes, container_x, {
      widget(image, { source: $self.metadata.icon; });
      widget(label, { caption: $self.metadata.title; });
    });
  });
});
```

**❌ Avoid**:
```view
// Unnecessary nesting
widget(container_y, {
  widget(container_y, {
    widget(container_y, {
      widget(label, { caption: "Over-nested"; });
    });
  });
});

// Conflicting layouts: nested scrollable lists
widget(list_y, {
  widget(list_y, {});
});
```

## Element Selection Guide

### By Use Case

**Navigation Menus**:

- Horizontal: `container_x` or `list_x`
- Vertical: `container_y` or `list_y`
- Grid: `array`

**Content Display**:

- Text: `label`
- Images: `image`
- Video: `video`
- Mixed: `container_*` with children

**Data-Driven Lists**:

- Fixed: `container_*` with `cloner()`
- Scrollable: `list_*` with `cloner()`
- Grid: `array` with `cloner()`

**User Input**:

- Text: `text`
- Numeric: `slider_x` or `slider_y`
- Selection: Focusable `container_*` with `onEvent`

**Page Navigation**:

- Single page: `loader`
- Multiple pages: `deck` or `layer`
- Conditional: `loader` with dynamic `source`

### By Performance

Cost depends on widget class, content, and target hardware. Profile the view instead of assigning universal low/medium/high rankings.

## Common Patterns

### List with Items

```view
widget(list_y, {
  spacing: 5;
  cloner($self.model.nodes, container_x, {
    focusable: true;
    onEvent(activate, navOpen($self.url));
    widget(image, { source: $self.metadata.icon; width: 80; height: 80; });
    widget(container_y, {
      widget(label, { caption: $self.metadata.title; bold: true; });
      widget(label, { caption: $self.metadata.description; maxlines: 2; });
    });
  });
});
```

### Grid Gallery

```view
widget(array, {
  childTilesX: 4;
  childTilesY: 3;
  Xspacing: 10;
  Yspacing: 10;
  cloner($self.model.nodes, container_z, {
    focusable: true;
    onEvent(activate, navOpen($self.url));
    widget(image, { source: $self.metadata.icon; aspectConstraint: true; });
    widget(container_y, {
      align: bottom;
      widget(quad, { color: "#000000"; alpha: 0.7; });
      widget(label, { caption: $self.metadata.title; padding: [5,5,5,5]; });
    });
  });
});
```

### Conditional Content

```view
widget(loader, {
  source: translate($self.model.type, "views/list.view",
                    "grid", "views/grid.view",
                    "detail", "views/detail.view");
  args: $self.model.data;
  time: 0.3;
  effect: blend;
});
```

### Overlay with Backdrop

```view
widget(container_z, {
  // Main content
  widget(container_y, {
    // ...
  });

  // Overlay
  widget(container_z, {
    hidden: !$view.showOverlay;
    widget(quad, { color: "#000000"; alpha: 0.5; });
    widget(container_y, {
      align: center;
      // Overlay content
    });
  });
});
```

### Expandable Section

```view
widget(container_y, {
  widget(container_x, {
    height: 2em;
    focusable: true;
    onEvent(activate, { toggle($view.expanded); });
    widget(label, { caption: "Section Title"; });
  });
  widget(expander_y, {
    expansion: iir($view.expanded, 4);
    widget(container_y, {
      widget(label, { caption: "Details"; });
    });
  });
});
```

## Element Lifecycle

### Creation Order

1. **Resolve**: The view element name resolves to its registered GLW class.
2. **Allocate**: GLW allocates common and class-specific widget state.
3. **Attach**: When a parent exists, the widget is linked to it.
4. **Construct**: The class's `gc_ctor` callback runs.
5. **Configure**: View evaluation sets attributes and creates child widgets.
6. **Layout and render**: The class's layout and render callbacks run as needed.

### Update Triggers

Elements update when:

- **Property Change**: Bound property changes
- **Attribute Change**: Attribute value changes
- **Parent Layout**: Parent recalculates layout
- **Focus Change**: Element gains/loses focus
- **User Input**: User interacts with element

### Destruction Order

1. **Mark**: `glw_destroy()` marks the widget as destroying.
2. **Unsubscribe**: Property subscriptions and event mappings are removed.
3. **Children**: `glw_destroy()` recursively destroys child widgets.
4. **Detach**: The widget is removed from its parent and queued for reaping.
5. **Destruct**: `glw_reap()` invokes the class's `gc_dtor` callback.
6. **Release**: The widget reference is released after cleanup.

## Performance Considerations

### Element Count

**Impact**: Each element has memory and CPU overhead

**Guidelines**:

- Minimize nesting depth (< 10 levels)
- Use `cloner` efficiently (paginate large lists)
- Avoid creating elements for hidden content
- Set the loader source to an empty value to unload its view.

### Layout Complexity

**Impact**: Complex layouts require more CPU for calculation

**Guidelines**:

- Prefer simple container hierarchies
- `filterConstraintX/Y` make a widget ignore its children's size constraints; they are not a general optimization switch.
- Avoid circular dependencies in sizing
- Use fixed sizes where possible

### Rendering Overhead

Rendering cost depends on the widget, content, scene, and target hardware. Profile actual views on the target device; do not infer a universal ranking from the element name.

## Debugging Elements

### Debug Attribute

Use `debug` to enable GLW debug output for the widget:

```view
widget(container_y, { debug: true; });
```

### Element Identification

Use `id` attribute for identification:

```view
widget(container_y, {
  id: "mainContent";
  widget(label, { id: "titleLabel"; caption: "Title"; });
  widget(image, { id: "thumbnailImage"; source: $self.metadata.icon; });
});
```

### Visual Debugging

Add a `border` child to visualize layout:

```view
widget(container_z, {
  widget(label, { caption: "Debug this"; });
  widget(border, { border: [1,1,1,1]; color: "#FF0000"; });
});
```

## Cross-References

### Related Documentation

- **[Elements Reference](../ui/view-files/elements-reference.md)** - Detailed element documentation
- **[Attributes Reference](attribute-index.md)** - Complete attribute catalog
- **[Syntax Reference](../ui/view-files/syntax-reference.md)** - View file syntax
- **[Widget Documentation](../ui/widgets/container.md)** - Widget-specific guides
- **[GLW Architecture](../ui/glw-architecture.md)** - System architecture

### By Topic

**Layout**:

- [Container Widgets](../ui/widgets/container.md)
- [List Widgets](../ui/widgets/list.md)
- [Grid Widgets](../ui/widgets/grid.md)

**Content**:

- [Text Widgets](../ui/widgets/text.md)
- [Image Widgets](../ui/widgets/image.md)

**Examples**:

- [Basic Examples](../ui/examples/README.md)
- [Skin Examples](../ui/theming/examples/minimal-skin/README.md)

## Element Definitions

Each registered GLW class declares its view name in `gc_name`.
The extra names above are class names, not attributes or expression functions.
Widget-specific behavior comes from each class's layout and attribute handlers.

- `container_x` and `container_y` arrange children horizontally and vertically.
- `array` arranges children in rows and columns; `deck` stacks children.
- `loader` creates a view from its source and can replace that view when the source changes.
- `backdrop` draws its image behind its child; `rotator` transforms its child.
- `expander_x` and `expander_y` control a child's horizontal or vertical expansion.
- `cloner()` is an expression function, not a `gc_name` registered class.

## See Also

- [Attribute Index](attribute-index.md) - Quick attribute reference
- [API Index](api-index.md) - JavaScript API reference
- [Glossary](glossary.md) - Technical terms
- [Troubleshooting](troubleshooting.md) - Common issues
