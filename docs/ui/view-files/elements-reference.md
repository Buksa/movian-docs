# GLW View Elements Reference


**Last Updated**: 2024-11-06  

## Overview

This document catalogs all GLW widget types (elements) available in view files. Each widget type is registered with the GLW system and provides specific functionality for building user interfaces.

## Widget Classification

### Container Widgets

Widgets that contain and layout other widgets.

#### container_x

**Purpose**: Horizontal container that layouts children left-to-right

**Layout Behavior**:

- Children arranged horizontally
- Respects child width constraints
- Distributes space based on weight

**Common Attributes**:

- `spacing` - Space between children
- `align` - Horizontal placement of children when they do not fill the width
- `padding` - Internal padding

**Example**:
```view
widget(container_x, { spacing: 10;
  widget(label, { caption: "Left"; });
  widget(label, { caption: "Center"; });
  widget(label, { caption: "Right"; });
});
```

#### container_y

**Purpose**: Vertical container that layouts children top-to-bottom

**Layout Behavior**:

- Children arranged vertically
- Respects child height constraints
- Distributes space based on weight

**Common Attributes**:

- `spacing` - Space between children
- `align` - Vertical placement of children when they do not fill the height
- `padding` - Internal padding

**Example**:
```view
widget(container_y, { spacing: 5;
  widget(label, { caption: "Top"; });
  widget(label, { caption: "Middle"; });
  widget(label, { caption: "Bottom"; });
});
```

#### container_z

**Purpose**: Z-axis container that stacks children in depth

**Layout Behavior**:

- Children stacked on Z-axis
- All children occupy same 2D space
- Useful for overlays and layers

**Common Attributes**:

- `alpha` - Transparency for blending (generic attribute)

**Example**:
```view
widget(container_z, {
  widget(image, { source: "skin://graphics/border-tiny.png"; });
  widget(label, { caption: "Overlay Text"; });
});
```

### List Widgets

Scrollable containers for dynamic content.

#### list_x

**Purpose**: Horizontal scrollable list

**Layout Behavior**:

- Children arranged horizontally
- Scrollable when content exceeds width
- Supports focus navigation

**Common Attributes**:

- `spacing` - Space between items
- `padding` - Internal padding
- `scrollThresholdTop` / `scrollThresholdBottom` - Scroll trigger distances

**Example**:
```view
widget(list_x, {
  spacing: 10;
  cloner($self.model.nodes, container_x, {
    widget(label, { caption: $self.metadata.title; });
  });
});
```

#### list_y

**Purpose**: Vertical scrollable list

**Layout Behavior**:

- Children arranged vertically
- Scrollable when content exceeds height
- Supports focus navigation

**Common Attributes**:

- `spacing` - Space between items
- `padding` - Internal padding
- `scrollThresholdTop` / `scrollThresholdBottom` - Scroll trigger distances

**Example**:
```view
widget(list_y, {
  spacing: 5;
  cloner($self.model.nodes, container_x, {
    widget(label, { caption: $self.metadata.title; });
  });
});
```

### Content Widgets

Widgets that display content.

#### label

**Purpose**: Display text content

**Features**:

- Text rendering with font support
- Multi-line text with wrapping
- Rich text support (single-quoted strings)
- Text styling (bold, italic, outline)

**Common Attributes**:

- `caption` - Text to display
- `font` - Font file path or URL
- `size` - Font size
- `color` - Text color
- `align` - Text alignment
- `maxlines` - Maximum number of lines
- `ellipsize` - Truncate with ellipsis
- `bold` - Bold text
- `italic` - Italic text
- `outline` - Text outline

**Example**:
```view
widget(label, {
  caption: "Hello World";
  size: 24;
  color: "#FFFFFF";
  bold: true;
});
```

#### image

**Purpose**: Display images

**Features**:

- Image loading from various sources
- Scaling and aspect ratio control
- Border effects
- Color tinting
- May contain a child widget

**Common Attributes**:

- `source` - Image URL/path
- `color` - Tint color
- `saturation` - Washes the image toward white (0 = unchanged, 1 = white)
- `alpha` - Transparency
- `aspectConstraint` - Maintain aspect ratio
- `fixedSize` - Don't scale image
- `bevelLeft/Right/Top/Bottom` - Accepted, but have no visible effect in Movian 6

**Example**:
```view
widget(image, {
  source: "skin://graphics/border-tiny.png";
  aspectConstraint: true;
  alpha: 0.8;
});
```

#### quad

**Purpose**: Render colored rectangle

**Features**:

- Simple colored quad
- Useful for backgrounds and separators

**Common Attributes**:

- `color` - Fill color
- `alpha` - Transparency

**Example**:
```view
widget(quad, {
  color: "#FF0000";
  alpha: 0.5;
});
```

`color1`, `color2`, and `fill` belong to the `bar` widget.

#### bar

**Purpose**: Gradient bar.

**Attributes**:

- `color1` - Start color
- `color2` - End color
- `fill` - Filled fraction

**Example**:
```view
widget(bar, {
  color1: [1, 0, 0];
  color2: [0, 0, 1];
  fill: 0.5;
});
```

#### video

**Purpose**: Video playback widget

**Features**:

- Video rendering
- Audio control
- Playback state management

**Common Attributes**:

- `source` - Video URL
- `primary` - Primary video flag
- `noAudio` - Disable audio
- `audioVolume` - Volume level

**Example**:
```view
widget(video, {
  source: $self.source;
  itemModel: $self.previous.itemModel;  // Without it, playing a file crashes Movian
  parentModel: $self.previous.parentModel;
  primary: true;
});
```

### Dynamic Widgets

Widgets for dynamic content loading and generation.

#### loader

**Purpose**: Dynamically load view files at runtime

**Features**:

- Load a view from a source URL or property
- Pass `args` into the loaded view as `$args`
- Use `alt` as a fallback source

**Common Attributes**:

- `source` - View file URL to load
- `alt` - Alternative/fallback URL
- `args` - Arguments passed as `$args`
- `time` - Transition duration
- `effect` - Transition effect type
- `autohide` - Hide when no content

**Example**:
```view
widget(loader, {
  source: $self.model.viewUrl;
  args: $self.model.data;
  time: 0.3;
  effect: blend;
});
```

**Source Reference**: `src/ui/glw/glw_view_loader.c`

#### cloner

`cloner(...)` must stand inside a parent widget such as `list_y`. At the top level of a view file it crashes the player.

**Purpose**: Clone widgets for each item in a collection.

The second argument names the widget class to clone; the third argument is the cloned template block.

**Features**:

- Dynamic widget generation
- Data binding with `$self`
- Pagination support
- Clone entries follow changes to the source collection

**Common Attributes**: none; `cloner()` is a function, not a widget.

The source must be a collection property, the second argument a widget class, and the third a block cloned for each item. Valid parents are `array`, `clist`, `container_x`, `container_y`, `container_z`, `coverflow`, `deck`, `freefloat`, `layer`, `list_x`, `list_y`, `playfield`, and `slideshow`; other parents cause the core to abort.

**Example**:
```view
widget(list_y, {
  cloner($self.model.nodes, container_x, {
    widget(image, { source: $self.metadata.icon; });
    widget(label, { caption: $self.metadata.title; });
  });
});
```

**Context Variables**:

- `$self` - Current item
- `$clone` - Scratch properties private to the clone; use `cloneIndex()` to read its zero-based index.

### Interactive Widgets

Widgets that handle user input.

#### slider_x / slider_y

**Purpose**: Horizontal and vertical slider controls.

The range is `0` to `1` by default; `min`, `max`, and `step` can set it explicitly. Bind the slider to a property with `bind()`, and put the handle widget first in the slider's children.

**Example**:
```view
widget(slider_x, {
  bind($core.audio.mastervolume);
  min: -75;
  max: 12;
  step: 1;
  widget(quad, { color: [1, 1, 1]; });
});
```

#### button

!!! warning "Not in movian6"

    There is no `button` widget. Use a focusable container with an `onEvent()` statement:

```view
widget(container_z, {
  focusable: true;
  onEvent(activate, navOpen($self.url));
  widget(label, { caption: "Click Me"; });
});
```

### Layout Widgets

#### grid

!!! warning "Not in movian6"

    There is no `grid` widget. Use `array`, which lays out children in a grid. Its `childTilesX`/`childTilesY`, `Xspacing`, and `Yspacing` attributes control layout; generic `spacing` is not handled by `array`.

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

#### array

`array` arranges child widgets in rows and columns. Set `childTilesX`, optionally with `childTilesY` (ignored on its own), and use `Xspacing` / `Yspacing` for grid spacing.

#### deck

**Purpose**: Select one child view at a time.

**Features**:

- Children can be selected through navigation
- Optional transitions when switching children
- `effect` selects the transition type
- `time` sets the transition duration

**Common Attributes**:

- `effect` - Transition effect
- `time` - Transition duration

**Example**:
```view
widget(deck, {
  effect: slideHorizontal;
  time: 0.3;
  widget(container_y, { id: "page1"; });
  widget(container_y, { id: "page2"; });
});
```

### Effect Widgets

Widgets that apply visual effects.

#### backdrop

An image drawn behind its child. The backdrop accepts `source`, `border`, `color`, and `alphaSelf` attributes.

```view
widget(backdrop, {
  source: "skin://graphics/border-tiny.png";
  border: [0, 0, 0, 0];
  color: [1, 1, 1];
  alphaSelf: 1;
  widget(label, { caption: "Overlay"; });
});
```

#### mirror

Mirror reflects its child downwards; it defines no widget-specific attributes.

```view
widget(mirror, {
  widget(image, {
    source: "skin://graphics/sadpanda.png";
  });
});
```

#### text_input

!!! warning "Not in movian6"

    Only `text` is editable; `label` does not handle typing. Make it focusable and `bind()` it to a property; `password: true` hides the text.

```view
widget(text, {
  focusable: true;
  password: true;
  bind($self.value);
});
```

### Special Widgets

Specialized widgets for specific purposes.

#### displacement

Displacement moves, scales, and rotates its child. It accepts `translation`, `scaling`, `rotation`, and `padding`.

```view
widget(displacement, {
  rotation: [45, 0, 0, 1];
  widget(image, {
    source: "skin://graphics/sadpanda.png";
  });
});
```

#### rotator

Rotator scales its child to 80% and spins it in the screen plane; it defines no widget-specific attributes.

```view
widget(rotator, {
  widget(image, {
    source: "skin://graphics/sadpanda.png";
  });
});
```

#### expander_x / expander_y

Expanders use `expansion`; `time` is not a widget attribute.

```view
$view.expanded = 0;
widget(expander_y, {
  expansion: iir($view.expanded, 4.0);
  widget(container_y, {
    widget(label, { caption: "Expandable content"; });
  });
});
```

### Widget-Specific Attributes

Attribute names are parsed globally, but each widget class decides which setters handle them. A recognized attribute name is not proof that a widget supports it; for example, `color1` and `color2` are handled by `bar`, not `quad`.

## Widget Hierarchy Rules

### Parent-Child Compatibility

Containers can contain nested widgets. `image` and `backdrop` can also contain a child widget.

**Dynamic Widgets** (loader, cloner):

- Manage child lifecycle
- Create/destroy children dynamically

### Nesting Guidelines

Keep the hierarchy as shallow as the layout requires:

```view
widget(container_y, {
  widget(label, { caption: "Title"; });
  widget(container_x, {
    widget(image, { source: "skin://graphics/border-tiny.png"; });
    widget(label, { caption: "Description"; });
  });
});
```

## Common Attributes by Widget Type

### All Widgets

These attributes are available on all widget types:

- `id` - Widget identifier
- `alpha` - Transparency (0.0 to 1.0)
- `hidden` - Hide widget
- `debug` - Enable debug output
- `focusable` - Can receive focus
- `weight` - Layout weight
- `width` - Width constraint
- `height` - Height constraint

### Container Widgets

`spacing`, `align`, `padding`, and `homogenous` apply to the relevant container classes; `container_z` does not handle `padding`. `Xspacing` and `Yspacing` are for `array`, not the container classes.

### Content Widgets

Attribute support is widget-specific: `source` is handled by image/backdrop/video, `caption` by label/text, and `saturation` by image widgets. `blur` is generic and works on any widget.

### Interactive Widgets

Additional attributes for interaction:

- `focusable` - Can receive focus
- `enabled` - Generic flag, on by default; nothing in movian6 reads it to disable a widget
- `focusOnClick` - Focus on click

`onEvent()` is an event-handler statement, not an attribute.

## Widget Registration

Widgets are registered with the GLW system using:

```c
static glw_class_t glw_widget_name = {
  .gc_name = "widget_name",
  .gc_instance_size = sizeof(glw_widget_t),
  // ... callbacks
};

GLW_REGISTER_CLASS(glw_widget_name);
```

**Source Reference**: Each widget implementation in `src/ui/glw/glw_*.c`

## Widget Lifecycle

### Creation

1. Parser encounters widget definition
2. Widget class looked up by name
3. Constructor called (`gc_ctor`)
4. Attributes set via setters
5. Children created recursively
6. Widget added to parent

### Updates

1. Property change triggers subscription
2. Expression re-evaluated
3. Attribute setter called
4. Widget marks itself for refresh
5. Layout recalculated if needed
6. Rendering updated

### Destruction

1. Widget marked for removal
2. Property subscriptions cancelled
3. Children destroyed recursively
4. Destructor called (`gc_dtor`)
5. Memory released

## Custom Widget Development

Widgets are compiled into the Movian core in C. Plugins and skins cannot add widget types; implementing one requires changing and rebuilding the core.

### Widget Class Structure

The following excerpt is abbreviated:

```c
typedef struct glw_class {
  const char *gc_name;
  size_t gc_instance_size;
  size_t gc_parent_data_size;

  void (*gc_ctor)(struct glw *w);
  void (*gc_dtor)(struct glw *w);
  int (*gc_set_int)(struct glw *w, glw_attribute_t a, int value,
                    glw_style_t *gs);
  int (*gc_set_float)(struct glw *w, glw_attribute_t a, float value,
                      glw_style_t *gs);
  int (*gc_set_rstr)(struct glw *w, glw_attribute_t a, rstr_t *value,
                     glw_style_t *gs);
  void (*gc_layout)(struct glw *w, const glw_rctx_t *rc);
  void (*gc_render)(struct glw *w, const glw_rctx_t *rc);
  glw_callback_t *gc_signal_handler;
} glw_class_t;
```

### Implementing a Widget

Typical steps, selecting only the callbacks the widget needs:

1. Define a widget structure containing `glw_t`
2. Implement constructor/destructor as needed
3. Implement attribute setters
4. Implement layout and/or render callbacks
5. Register the widget class

**Example Skeleton**:
```c
typedef struct glw_mywidget {
  glw_t w;
  // Widget-specific fields
} glw_mywidget_t;

static void glw_mywidget_ctor(glw_t *w) {
  // Initialize widget
}

static void glw_mywidget_dtor(glw_t *w) {
  // Cleanup widget
}

static void glw_mywidget_layout(glw_t *w, const glw_rctx_t *rc) {
  // Layout children
}

static void glw_mywidget_render(glw_t *w, const glw_rctx_t *rc) {
  // Render widget
}

static glw_class_t glw_mywidget = {
  .gc_name = "mywidget",
  .gc_instance_size = sizeof(glw_mywidget_t),
  .gc_ctor = glw_mywidget_ctor,
  .gc_dtor = glw_mywidget_dtor,
  .gc_layout = glw_mywidget_layout,
  .gc_render = glw_mywidget_render,
};

GLW_REGISTER_CLASS(glw_mywidget);
```

## Widget Discovery

### Finding Available Widgets

Widget names are declared in core C source, typically in `src/ui/glw/glw_*.c`, and registered with `GLW_REGISTER_CLASS()`. The table below lists specialized names alongside the common classes and aliases.

**Runtime**:

- Widgets registered at startup
- Available in all view files
- No explicit import needed

### Additional Widget Class Names

Examples include `container_x`, `container_y`, `container_z`, `list_x`, `list_y`, `label`, `text`, `image`, `video`, `quad`, `bar`, `loader`, `slider_x`, `slider_y`, and `deck`. The table below lists the specialized registered classes omitted from the common-widget sections.

| Widget class name in source | Notes |
|---|---|
| `array` | Grid layout |
| `backdrop` | Image rendered behind its child |
| `bloom` | Specialized effect |
| `border` | Quad border |
| `clip` | Clipping container |
| `clist` | List variant |
| `coverflow` | Specialized list |
| `cube` | 3D widget |
| `cursor` | Cursor display |
| `detachable` | Specialized container |
| `dummy` | Invisible placeholder; stores a render matrix when focusable or clickable |
| `expander_x`, `expander_y` | Expanders |
| `fader` | Conditional on `NUM_FADERS`; disabled in Movian 6 (`NUM_FADERS` is 0) |
| `flicker` | Specialized effect |
| `freefloat` | Free-position layout |
| `frontdrop` | Image rendered in front of its child |
| `icon` | Image-derived |
| `keyintercept` | Key-event widget |
| `layer` | Layer |
| `linebox` | Debug outline |
| `mirror` | Reflection |
| `playfield` | Shows the selected child and animates the switch; the flat skin stacks pages in it |
| `popup` | Popup container |
| `repeatedimage` | Repeated image |
| `resizer` | Resize control |
| `rotator` | Rotating child |
| `segway` | Specialized transition |
| `slideshow` | Slide-show widget |
| `stencil` | Conditional on `NUM_STENCILERS`; disabled in Movian 6 (`NUM_STENCILERS` is 0) |
| `table` | Table layout |
| `throbber`, `throbber3d`, `throbbertri` | Loading indicators |
| `underscan` | Underscan widget |
| `hbox`, `vbox`, `zbox` | Aliases for `container_x`, `container_y`, `container_z` |

The source also defines internal `style` and `view` classes; neither is a widget name available to `widget()`.
## Best Practices

### Widget Selection

Choose the container that matches the layout:

```view
widget(container_x, { widget(label, { caption: "Horizontal"; }); });
widget(container_y, { widget(label, { caption: "Vertical"; }); });
widget(container_z, { widget(label, { caption: "Overlay"; }); });
widget(list_y, { widget(label, { caption: "Scrollable"; }); });
```

A `layer` selects the last child that is neither hidden nor retired for focus (`glw_layer.c:35-43`). Use it for an overlay that must take focus above earlier children.

```view
widget(layer, {
  widget(container_z, {
    focusable: true;
    widget(label, { caption: "Page"; });
  });
  widget(container_z, {
    hidden: !$view.showOverlay;
    focusable: true;
    widget(label, { caption: "Overlay"; });
  });
});
```

### Performance Considerations

Prefer a clear hierarchy and avoid containers that do not contribute to layout. This guidance is qualitative; no performance measurement is implied.

**Use Cloner for Dynamic Content**:

```view
widget(list_y, {
  cloner($self.model.nodes, container_x, {
    widget(label, {
      caption: $self.metadata.title;
    });
  });
});
```

### Accessibility

**Provide Focusable Elements**:

```view
widget(container_x, {
  focusable: true;
  onEvent(activate, navOpen($self.url));
  widget(label, {
    caption: $self.metadata.title;
  });
});
```

**Use Semantic Structure**:

```view
widget(container_y, {
  widget(label, {
    caption: "Section Title";
  });
  widget(container_y, {
    widget(label, {
      caption: "Section content";
    });
  });
});
```

### Source notes

The class table distinguishes core names from aliases. The `fader` source definition is disabled in this build.

## See Also

- [Syntax Reference](syntax-reference.md) - View file syntax
- [Attributes Reference](attributes-reference.md) - Widget attributes
- [Expressions Guide](expressions.md) - Expression system
- [GLW Architecture](../glw-architecture.md) - Widget system design
