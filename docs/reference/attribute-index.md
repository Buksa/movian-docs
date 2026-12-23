# GLW Attribute Index

**Source revision:** movian6, commit 08cbfc5fd

## Overview

This page summarizes selected GLW widget attributes used in view files. For detailed information about each attribute, see the [Attributes Reference](../ui/view-files/attributes-reference.md).

**Source Reference**: `movian/src/ui/glw/glw_view_attrib.c`

## Quick Reference Table

### Layout & Positioning

| Attribute | Type | Range/Values | Purpose | Example |
|-----------|------|--------------|---------|---------|
| `width` | int/em | 0+ | Widget width | `width: 100;` |
| `height` | int/em | 0+ | Widget height | `height: 50;` |
| `weight` | float | 0.0+ | Layout weight | `weight: 1.0;` |
| `align` | enum | center/left/right/top/bottom/topLeft/topRight/bottomLeft/bottomRight/justified | Alignment | `align: center;` |
| `padding` | int[4] | [left,top,right,bottom] | Internal spacing | `padding: [10,10,10,10];` |
| `margin` | int[4] | [left,top,right,bottom] | External spacing | `margin: [5,5,5,5];` |
| `spacing` | float | 0+ | Child spacing | `spacing: 10;` |
| `Xspacing` | float | 0+ | Horizontal spacing | `Xspacing: 15;` |
| `Yspacing` | float | 0+ | Vertical spacing | `Yspacing: 10;` |
| `translation` | float[3] | [x,y,z] | 3D translation | `translation: [10,20,0];` |
| `scaling` | float[3] | [x,y,z] | 3D scaling | `scaling: [1.5,1.5,1.0];` |
| `rotation` | float[4] | [angle,x,y,z] | 3D rotation | `rotation: [45,0,0,1];` |
| `zoffset` | int | any | Z-axis offset | `zoffset: 10;` |

### Visual Properties

| Attribute | Type | Range/Values | Purpose | Example |
|-----------|------|--------------|---------|---------|
| `alpha` | float | 0.0-1.0 | Transparency | `alpha: 0.8;` |
| `alphaSelf` | float | 0.0-1.0 | Self transparency | `alphaSelf: 0.5;` |
| `bgalpha` | float | 0.0-1.0 | Background alpha | `bgalpha: 0.3;` |
| `color` | float[3]/hex | RGB or #RRGGBB | Primary color | `color: "#FF0000";` |
| `color1` | float[3]/hex | RGB | Start color of the `bar` gradient | `color1: "#FF0000";` |
| `color2` | float[3]/hex | RGB | End color of the `bar` gradient | `color2: "#0000FF";` |
| `bgcolor` | float[3]/hex | RGB or #RRGGBB | Background color | `bgcolor: "#000000";` |
| `blur` | float | 0.0+ | Blur amount | `blur: 5.0;` |
| `saturation` | float | 0.0-1.0 | Wash toward white (0 unchanged, 1 white) | `saturation: 0.5;` |
| `cornerRadius` | float | 0.0+ | Corner rounding | `cornerRadius: 10;` |

### Content & Media

| Attribute | Type | Range/Values | Purpose | Example |
|-----------|------|--------------|---------|---------|
| `source` | string | URL/path | Content source | `source: "icon.png";` |
| `alt` | string | URL/path | Fallback source | `alt: "fallback.png";` |
| `caption` | string | any | Text content | `caption: "Hello";` |
| `font` | string | font URL or skin font name | Font family | — |
| `size` | float | 0+ | Font/element size | `size: 24;` |
| `audioVolume` | float | 0.0-1.0 | Audio volume | `audioVolume: 0.8;` |

### Animation & Transitions

| Attribute | Type | Range/Values | Purpose | Example |
|-----------|------|--------------|---------|---------|
| `time` | float | 0.0+ (seconds) | Animation duration | `time: 0.3;` |
| `transitionTime` | float | 0.0+ (seconds) | Transition duration | `transitionTime: 0.5;` |
| `effect` | enum | blend/flipHorizontal/flipVertical/slideHorizontal/slideVertical | Transition effect | `effect: blend;` |
| `angle` | float | 0-360 (degrees) | Rotation angle | `angle: 45;` |
| `expansion` | float | 0.0-1.0 | Expansion state | `expansion: 1.0;` |

### Interactive Properties

| Attribute | Type | Range/Values | Purpose | Example |
|-----------|------|--------------|---------|---------|
| `value` | float | any | Current value | `value: $view.volume;` |
| `min` | float | any | Minimum value | `min: 0;` |
| `max` | float | any | Maximum value | `max: 100;` |
| `step` | float | any | Increment step | `step: 1;` |
| `fill` | float | 0.0-1.0 | Fill amount | `fill: $view.progress;` |
| `priority` | float | any | Widget priority | `priority: 10;` |

### Boolean Flags

| Attribute | Type | Default | Purpose | Example |
|-----------|------|---------|---------|---------|
| `hidden` | bool | false | Hide widget | `hidden: !$view.visible;` |
| `focusable` | bool | false | Can receive focus | `focusable: true;` |
| `enabled` | bool | true | Widget enabled | `enabled: $view.canInteract;` |
| `debug` | bool | false | Debug output | `debug: true;` |
| `homogenous` | bool | false | Equal child sizing | `homogenous: true;` |
| `navFocusable` | bool | false | Nav focusable | `navFocusable: true;` |
| `focusOnClick` | bool | false | Focus on click | `focusOnClick: true;` |
| `autoRefocusable` | bool | false | Auto refocus | `autoRefocusable: true;` |
| `filterConstraintX` | bool | false | Ignore X constraints | `filterConstraintX: true;` |
| `filterConstraintY` | bool | false | Ignore Y constraints | `filterConstraintY: true;` |

### Image-Specific Flags

| Attribute | Type | Default | Purpose | Example |
|-----------|------|---------|---------|---------|
| `fixedSize` | bool | false | Don't scale image | `fixedSize: true;` |
| `aspectConstraint` | bool | false | Maintain aspect | `aspectConstraint: true;` |
| `additive` | bool | false | Additive blending | `additive: true;` |
| `borderOnly` | bool | false | Render border only | `borderOnly: true;` |
| `bevelLeft` | bool | false | Bevel left edge | `bevelLeft: true;` |
| `bevelTop` | bool | false | Bevel top edge | `bevelTop: true;` |
| `bevelRight` | bool | false | Bevel right edge | `bevelRight: true;` |
| `bevelBottom` | bool | false | Bevel bottom edge | `bevelBottom: true;` |

### Text-Specific Flags

| Attribute | Type | Default | Purpose | Example |
|-----------|------|---------|---------|---------|
| `bold` | bool | false | Bold text | `bold: true;` |
| `italic` | bool | false | Italic text | `italic: true;` |
| `outline` | bool | false | Text outline | `outline: true;` |
| `ellipsize` | bool | false | Truncate with ... | `ellipsize: true;` |
| `password` | bool | false | Hide text | `password: true;` |
| `maxlines` | int | unlimited | Max text lines | `maxlines: 3;` |

### Video-Specific Flags

| Attribute | Type | Default | Purpose | Example |
|-----------|------|---------|---------|---------|
| `primary` | bool | false | Primary video | `primary: true;` |
| `noAudio` | bool | false | Disable audio | `noAudio: true;` |

### Property References

| Attribute | Type | Purpose | Example |
|-----------|------|---------|---------|
| `args` | propref | Arguments to view | `args: $view.args;` |
| `self` | propref | Self reference | `self: $self;` |
| `itemModel` | propref | Item model | `itemModel: $self;` |
| `parentModel` | propref | Parent model | `parentModel: $self.parent;` |
| `tentative` | propref | Tentative value | `tentative: $view.tempValue;` |

### Identification

| Attribute | Type | Purpose | Example |
|-----------|------|---------|---------|
| `id` | string | Widget identifier | `id: "myWidget";` |
| `description` | string | Widget description | `description: "Main area";` |
| `how` | string | How attribute | `how: "method";` |
| `parentUrl` | string | Parent URL | `parentUrl: "parent.view";` |

## Attributes by Widget Type

### All Widgets

**Universal attributes available on all widget types:**

```
id, alpha, hidden, debug, focusable, enabled, weight,
width, height, translation, scaling, rotation, zoffset
```

### Container Widgets

**Additional attributes for `container_x`, `container_y`, `container_z`:**

```
spacing, padding, margin, align, homogenous,
filterConstraintX, filterConstraintY, navFocusable, focusOnClick
```

**Example**:
```view
widget(container_y, {
  spacing: 10;
  padding: [20,20,20,20];
  align: center;
  homogenous: false;
  // Children
});
```

### List Widgets

**Additional attributes for `list_x`, `list_y`:**

```
spacing, padding, navWrap, filterConstraintX, filterConstraintY
```

**Example**:
```view
widget(list_y, {
  spacing: 5;
  cloner($self.model.nodes, label, {
    widget(label, { caption: $self.metadata.title; });
  });
});
```

### Array (grid) Widget

**Additional attributes for `array`:**

```
childTilesX, childTilesY, Xspacing, Yspacing
```

**Example**:
```view
widget(array, {
  childTilesX: 4;
  childTilesY: 3;
  Xspacing: 10;
  Yspacing: 10;
  cloner($self.model.nodes, label, {
    widget(label, { caption: $self.metadata.title; });
  });
});
```

### Label Widget

**Additional attributes for `label`:**

```
caption, font, size, color, align, maxlines, ellipsize,
bold, italic, outline, sizeScale
```

**Example**:
```view
widget(label, {
  caption: $self.metadata.title;
  size: 24;
  bold: true;
  color: "#FFFFFF";
  maxlines: 2;
  ellipsize: true;
});
```

### Text Widget

**Additional attributes for `text`:**

```
caption, font, size, color, password, maxlines, focusable
```

**Example**:
```view
widget(text, {
  bind($view.username);
  focusable: true;
  size: 18;
});
```

### Image Widget

**Additional attributes for `image`:**

```
source, alt, color, saturation, alpha, aspectConstraint,
fixedSize, bevelLeft, bevelTop, bevelRight, bevelBottom,
additive, borderOnly
```

**Example**:
```view
widget(image, {
  source: $self.metadata.icon;
  aspectConstraint: true;
  bevelLeft: true;
  bevelRight: true;
});
```

### Video Widget

**Additional attributes for `video`:**

```
source, itemModel (required), parentModel, parentUrl, primary, noAudio,
audioVolume, priority
```

**Example**:
```view
widget(video, {
  source: $self.model.url;
  itemModel: $self;
  parentModel: $self.parent;
  primary: true;
  audioVolume: 1.0;
});
```

### Quad and Bar Widgets

`quad` uses `color` and `alpha`; `bar` uses `fill`, `color1`, and `color2`.

**Example**:
```view
widget(quad, { color: "#FF0000"; alpha: 0.5; });
widget(bar, { fill: 0.5; color1: "#FF0000"; color2: "#0000FF"; });
```

### Loader Widget

**Additional attributes for `loader`:**

```
source, alt, args, time, effect, autohide
```

**Example**:
```view
widget(loader, {
  source: $view.viewUrl;
  args: $view.data;
  time: 0.3;
  effect: blend;
  autohide: true;
});
```

### `cloner()` Function

`cloner(source, class, body)` repeats a widget body for source items; it is not a widget with a `source` attribute.

**Example**:
```view
cloner($self.model.nodes, container_x, {
  widget(label, { caption: $self.metadata.title; });
});
```

### Slider Widgets

**Additional attributes for `slider_x`, `slider_y`:**

```
min, max, step, focusable
```

Bind the value with `bind()`.

**Example**:
```view
widget(slider_x, {
  bind($view.volume);
  min: 0;
  max: 100;
  step: 1;
  focusable: true;
});
```

### Backdrop Widget

**Additional attributes for `backdrop`:**

```
source, alpha, color, saturation
```

**Example**:
```view
widget(backdrop, {
  source: $self.metadata.icon;
  alpha: 0.8;
  color: "#000000";
  widget(label, { caption: "Content"; });
});
```

### Rotator Widget

`rotator` has no attributes of its own; it spins its child.

**Example**:
```view
widget(rotator, {
  widget(image, { source: "skin://icons/ic_refresh_48px.svg"; });
});
```

### Expander Widgets

The classes are `expander_x` and `expander_y`.

**Example**:
```view
widget(expander_y, {
  expansion: $view.expanded ? 1.0 : 0.0;
  time: 0.3;
  widget(label, { caption: "More"; });
});
```

## Attributes by Function

The following snippets are attribute fragments for use inside a `widget(..., { ... })` block.

### Sizing & Dimensions

**Fixed Sizing**:
```view
width: 100;
height: 50;
```

**Sizing relative to the screen**:
```view
width: $ui.width / 2;
height: $ui.height / 2;
```

**EM Units** (font-relative):
```view
width: 10em;
height: 5em;
padding: [1em, 1em, 1em, 1em];
```

**Weight-Based** (flex layout):
```view
weight: 1.0;  // Takes proportional space 
```

### Positioning & Transform

**Translation** (move):
```view
translation: [10, 20, 0];  // x, y, z offset 
```

**Scaling** (resize):
```view
scaling: [1.5, 1.5, 1.0];  // x, y, z scale 
```

**Rotation** (rotate):
```view
rotation: [45, 0, 0, 1];  // angle, x-axis, y-axis, z-axis 
```

**Z-Order**:
```view
zoffset: 10;  // Higher: in front 
```

### Alignment & Spacing

**Alignment**:
```view
align: left;  // Also center, right, top, bottom, topLeft, topRight, bottomLeft, bottomRight, justified
```

**Spacing**:
```view
spacing: 10;         // General spacing 
Xspacing: 15;        // Horizontal spacing 
Yspacing: 10;        // Vertical spacing 
```

**Padding** (internal):
```view
padding: [10, 10, 10, 10];  // left, top, right, bottom 
```

**Margin** (external):
```view
margin: [5, 5, 5, 5];  // left, top, right, bottom 
```

### Colors & Transparency

**Colors**:
```view
color: "#FF0000";              // Hex format 
color: [1.0, 0.0, 0.0];       // RGB float 
color: 0.5;                    // Grayscale (broadcast) 
```

**Transparency**:
```view
alpha: 0.8;                    // Widget + children 
alphaSelf: 0.5;                // Widget only 
bgalpha: 0.3;                  // Background only 
```

**Gradients**:
```view
color1: "#FF0000";             // Start color 
color2: "#0000FF";             // End color 
```

### Visual Effects

**Blur**:
```view
blur: 5.0;                     // Blur amount 
blurFallOff: 0.5;              // Blur gradient 
```

**Saturation**:
```view
saturation: 0.5;                // 0: unchanged, 1: white
```

**Corner Rounding**:
```view
cornerRadius: 10;              // Rounded corners 
```

**Alpha Effects**:
```view
alphaFallOff: 0.5;             // Alpha gradient 
alphaEdges: 0.2;               // Edge alpha 
```

### Animation & Timing

**Duration**:
```view
time: 0.3;                     // Animation duration (seconds) 
transitionTime: 0.5;           // Transition duration 
```

**Effects**:
```view
effect: blend;                  // Fade transition
effect: flipHorizontal;         // Flip transition
effect: slideVertical;          // Slide transition
```

**Animated Properties**:
```view
angle: monotime() * 360;       // Continuous rotation
expansion: $view.expanded ? 1.0 : 0.0;  // Expand/collapse
alpha: iir($view.visible, 4);  // Smooth fade
```

### Data Binding

**Property References**:
```view
caption: $self.metadata.title; // Bind to property
source: $self.metadata.icon;   // Dynamic source
hidden: !$view.visible;        // Computed visibility
```

**Conditional Values**:
```view
alpha: $view.enabled ? 1.0 : 0.3;   // Ternary operator
color: $view.selected ? "#FF0000" : "#FFFFFF";
```

**Null Coalescing**:
```view
caption: $self.metadata.title ?? "Untitled";  // Fallback value
width: $args.width ?? 100;
```

### Event Handling

**Event Handlers**:
```view
onEvent(activate, navOpen($self.url));
onEvent(cancel, $view.open = 0);
onEvent(itemMenu, $view.menu = 1);
```

**Common Events**:
- `activate` - User activation (Enter/Click)
- `cancel` - Cancel action (Back/Escape)
- `GainedFocus` - Widget gained focus
- `LostFocus` - Widget lost focus
- `itemMenu` - Context menu
- `left/right/up/down` - Navigation

## Attribute Type Reference

### Type Conversion

Setter-specific accepted forms:

| From | To | Example |
|------|-----|---------|
| String | Number | `"100"` → `100` |
| Number | String | `123` → `"123"` |
| EM | Pixels | `10 em` → pixels (font-relative) |
| Scalar | Vector | `0.5` → `[0.5, 0.5, 0.5]` |
| Hex | RGB | `"#FF0000"` → `[1.0, 0.0, 0.0]` |

### Type Handlers

| Handler | Accepts | Example Attributes |
|---------|---------|-------------------|
| `set_int()` | int, float, em, string | `width`, `height`, `zoffset` |
| `set_float()` | float, int, em, string | `alpha`, `blur`, `weight` |
| `set_number()` | int, float, em, string, void | `value`, `min`, `max`, `size` |
| `set_rstring()` | string, int, float, em, void | `caption`, `id`, `font` |
| `set_float3()` | float[3], float, int, em, `"#RRGGBB"` | `color`, `translation` |
| `set_float4()` | float[4] | `rotation` |
| `set_int16_4()` | int[4] | `padding`, `border` |

## Common Patterns

### Responsive Sizing

```view
// Screen-relative sizing
width: $ui.width / 2;
height: $ui.height / 2;

// Conditional sizing
width: $ui.width > 1280 ? 1920 : 1280;
spacing: $ui.width > 1280 ? 20 : 10;
```

### Conditional Styling

```view
// Visibility
hidden: !$view.visible;
hidden: count($self.model.nodes) == 0;

// Transparency
alpha: $view.enabled ? 1.0 : 0.3;
alpha: $view.selected ? 1.0 : 0.5;

// Colors
color: $view.selected ? "#FF0000" : "#FFFFFF";
color: $view.error ? "#FF0000" : $view.warning ? "#FFAA00" : "#00FF00";
```

### Smooth Animations

```view
// Interpolated values
alpha: iir($view.visible, 4);
scaling: [iir($view.focused, 8) * 0.2 + 1.0,
          iir($view.focused, 8) * 0.2 + 1.0, 1.0];

// Timed transitions
widget(loader, { source: $view.viewUrl; time: 0.3; effect: blend; });
widget(expander_y, { expansion: $view.expanded ? 1.0 : 0.0; time: 0.3; });
```

### Data-Driven Content

```view
// Property binding
caption: $self.metadata.title;
source: $self.metadata.icon;
bind($view.volume);

// Computed values
caption: fmt("%d items", count($self.model.nodes));
width: $args.width ?? 100;
hidden: $self.type != "video";
```

## Performance Considerations

### Attribute Evaluation

**Static** (evaluated once):
```view
width: 100;
color: "#FF0000";
spacing: 10;
```

**Dynamic** (re-evaluated on change):
```view
width: $ui.width * 0.5;
alpha: $view.enabled ? 1.0 : 0.3;
caption: $self.metadata.title;
```

**Optimization Tips**:
- Use static values when possible
- Minimize property references in expressions
- Avoid redundant calculations
- Use null coalescing (`??`) to provide a default: `$args.width ?? 100`

### Attribute Cost

Cost depends on the widget class, content, and target hardware. Profile the view on the target device instead of assuming a universal cost ranking.

## Debugging Attributes

### Debug Output

```view
widget(container_y, {
  debug: true;  // Enables GLW debug output for this widget
});
```

### Visual Debugging

```view
// Add a border around content to visualize layout
widget(container_z, {
  widget(border, {
    border: [1,1,1,1];
    color: "#FF0000";
    widget(label, { caption: "Content"; });
  });
});

// Show widget bounds
widget(quad, { color: "#FF0000"; alpha: 0.2; });
```

### Identification

```view
widget(container_y, {
  id: "mainContent";
  description: "Main content area";
  widget(label, { id: "titleLabel"; caption: "Title"; });
  widget(image, { id: "thumbnailImage"; source: $self.metadata.icon; });
});
```

## Cross-References

### Related Documentation

- **[Attributes Reference](../ui/view-files/attributes-reference.md)** - Detailed attribute documentation
- **[Elements Reference](../ui/view-files/elements-reference.md)** - Widget types
- **[Element Index](element-index.md)** - Quick element reference
- **[Syntax Reference](../ui/view-files/syntax-reference.md)** - View file syntax
- **[Expressions Guide](../ui/view-files/expressions.md)** - Expression system

### By Topic

**Layout**:
- [Container Widgets](../ui/widgets/container.md)
- [List Widgets](../ui/widgets/list.md)
- [Grid Widgets](../ui/widgets/grid.md)

**Styling**:
- [Theme System](../ui/theming/theme-variables.md)
- [Skin Structure](../ui/theming/skin-structure.md)

**Examples**:
- [Basic Examples](../ui/examples/README.md)
- [Skin Examples](../ui/theming/examples/minimal-skin/README.md)

## Attribute Definitions

Attribute names come from the table in `src/ui/glw/glw_view_attrib.c`; widget-specific behavior is implemented by each GLW class.

## See Also

- [Element Index](element-index.md) - Quick element reference
- [API Index](api-index.md) - JavaScript API reference
- [Glossary](glossary.md) - Technical terms
- [Troubleshooting](troubleshooting.md) - Common issues
