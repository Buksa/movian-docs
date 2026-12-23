# GLW View Attributes Reference

**Status**: Source-checked; visual behavior is not runtime-verified
**Last Updated**: 2026-12-22

## Overview

This page documents selected GLW widget attributes and the source-backed behavior described below. Most attributes work only on some widgets. On any other widget they are ignored (only a debug-level log line).

**Source Reference**: GLW attribute table and widget setters.

## Attribute Categories

Attributes are organized by type and function:

1. **Layout and Positioning** - Size, position, alignment
2. **Visual Properties** - Colors, transparency, effects
3. **Content and Media** - Sources, captions, fonts
4. **Layout Behavior** - Spacing, scaling, constraints
5. **Animation and Transitions** - Timing, effects
6. **Interactive Properties** - Values, ranges, priorities
7. **Property References** - Data binding
8. **Boolean Flags** - Widget, image, text, video flags

## Layout and Positioning Attributes

### Size Attributes

#### width
- **Type**: Integer (pixels) or EM units
- **Handler**: `set_int()` (also converts em)
- **Description**: Widget width constraint
- **Widgets**: any GLW widget
- **Example**: `width: 100;` or `width: 10em;`

#### height
- **Type**: Integer (pixels) or EM units
- **Handler**: `set_int()` (also converts em)
- **Description**: Widget height constraint
- **Widgets**: any GLW widget
- **Example**: `height: 50;` or `height: 5em;`

#### weight
- **Type**: Float
- **Handler**: `set_float()`
- **Description**: Layout weight for space distribution
- **Range**: 0.0 to infinity
- **Widgets**: any GLW widget
- **Example**: `weight: 1.0;`
- **Note**: Higher weight = more space allocated

### Position Attributes

#### translation
- **Type**: Float vector [x, y, z]
- **Handler**: `set_float3()`
- **Attribute ID**: `GLW_ATTRIB_TRANSLATION`
- **Description**: 3D translation offset
- **Widgets**: `displacement`
- **Example**: `widget(displacement, { translation: [10, 20, 0]; });`

#### scaling
- **Type**: Float vector [x, y, z]
- **Handler**: `set_float3()`
- **Attribute ID**: `GLW_ATTRIB_SCALING`
- **Description**: 3D scaling factors
- **Widgets**: `displacement`, `stencil`
- **Example**: `widget(displacement, { scaling: [1.5, 1.5, 1.0]; });`

#### rotation
- **Type**: Float vector [angle, x, y, z]
- **Handler**: `set_float4()`
- **Attribute ID**: `GLW_ATTRIB_ROTATION`
- **Description**: 3D rotation (angle in degrees, axis vector)
- **Widgets**: `displacement`, `stencil`
- **Example**: `widget(displacement, { rotation: [45, 0, 0, 1]; });`

#### zoffset
- **Type**: Integer
- **Handler**: `set_int()`
- **Description**: Z-axis offset for layering
- **Widgets**: any GLW widget
- **Example**: `zoffset: 10;`


### Alignment Attributes

#### align
- **Type**: Keyword (no quotes)
- **Handler**: `set_align()`
- **Widgets**: any GLW widget
- **Values**:
  - `center` - Center alignment
  - `left` - Left alignment
  - `right` - Right alignment
  - `top` - Top alignment
  - `bottom` - Bottom alignment
  - `topLeft` - Top-left corner
  - `topRight` - Top-right corner
  - `bottomLeft` - Bottom-left corner
  - `bottomRight` - Bottom-right corner
  - `justified` - Justified alignment (text)
- **Example**: `align: center;`

### Spacing Attributes

#### margin
- **Type**: Integer, EM, or vector [left, top, right, bottom]
- **Handler**: `set_margin()`
- **Description**: External spacing around widget
- **Widgets**: any GLW widget
- **Values**: A single number sets all four sides; `[h, v]` sets left/right to `h` and top/bottom to `v`.
- **Example**: `margin: [10, 5, 10, 5];`

#### padding
- **Type**: Integer, EM, or vector [left, top, right, bottom]
- **Handler**: `set_int16_4()`
- **Attribute ID**: `GLW_ATTRIB_PADDING`
- **Description**: Internal spacing within widget
- **Widgets**: `container_x`, `container_y`, `list_x`, `list_y`, image family, `quad`, `border`, `displacement`, `label`, `text`
- **Values**: A single number sets all four sides; `[h, v]` sets left/right to `h` and top/bottom to `v`.
- **Example**: `padding: [10, 10, 10, 10];`

#### border
- **Type**: Integer, EM, or vector [left, top, right, bottom]
- **Handler**: `set_int16_4()`
- **Attribute ID**: `GLW_ATTRIB_BORDER`
- **Description**: Border width on each side
- **Widgets**: image family, `quad`, `border`, `stencil`
- **Values**: A single number sets all four sides; `[h, v]` sets left/right to `h` and top/bottom to `v`.
- **Example**: `border: [1, 1, 1, 1];`

## Visual Properties Attributes

### Transparency Attributes

#### alpha
- **Type**: Float
- **Handler**: `set_float()`
- **Range**: 0.0 (transparent) to 1.0 (opaque)
- **Description**: Widget transparency
- **Widgets**: any GLW widget
- **Example**: `alpha: 0.8;`
- **Note**: Affects widget and all children

#### alphaSelf
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_ALPHA_SELF`
- **Range**: 0.0 to 1.0
- **Description**: Widget transparency (self only, not children)
- **Widgets**: image family
- **Example**: `alphaSelf: 0.5;`

#### bgalpha
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_BACKGROUND_ALPHA`
- **Range**: 0.0 to 1.0
- **Description**: Background transparency
- **Widgets**: `label`, `text`
- **Example**: `bgalpha: 0.3;`

#### alphaFallOff
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_ALPHA_FALLOFF`
- **Description**: Alpha gradient falloff
- **Widgets**: `fader` (not built in movian6: `NUM_FADERS` is 0, so no available widget uses this attribute)
- **Example**: `alphaFallOff: 0.5;`

#### alphaEdges
- **Type**: Integer (pixels)
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_ALPHA_EDGES`
- **Description**: Edge alpha blending width
- **Widgets**: image family
- **Example**: `alphaEdges: 4;`

### Color Attributes

#### color
- **Type**: Float vector [r, g, b] or hex string
- **Handler**: `set_float3()`
- **Attribute ID**: `GLW_ATTRIB_RGB`
- **Range**: 0.0 to 1.0 per component
- **Description**: Primary color
- **Widgets**: `label`, `text`, `quad`, `border`, image family, `throbber`
- **Examples**:
  - `color: [1.0, 0.0, 0.0];`  // Red
  - `color: "#FF0000";`  // Red (hex)
  - `color: 0.5;`  // Gray (broadcast to all components)

#### color1
- **Type**: Float vector [r, g, b]
- **Handler**: `set_float3()`
- **Attribute ID**: `GLW_ATTRIB_COLOR1`
- **Description**: First color of the `bar` gradient
- **Widgets**: `bar`
- **Example**: `color1: [1.0, 1.0, 0.0];`

#### color2
- **Type**: Float vector [r, g, b]
- **Handler**: `set_float3()`
- **Attribute ID**: `GLW_ATTRIB_COLOR2`
- **Description**: Second color of the `bar` gradient
- **Widgets**: `bar`
- **Example**: `color2: [0.0, 1.0, 1.0];`

#### bgcolor
- **Type**: Float vector [r, g, b]
- **Handler**: `set_float3()`
- **Attribute ID**: `GLW_ATTRIB_BACKGROUND_COLOR`
- **Description**: Background color
- **Widgets**: `label`, `text`
- **Example**: `bgcolor: "#000000";`

### Effect Attributes

#### blur
- **Type**: Float
- **Handler**: `set_float()`
- **Range**: 0.0 (sharp) to 1.0 (maximum)
- **Description**: Blur amount
- **Widgets**: any GLW widget
- **Example**: `blur: 0.5;`

#### blurFallOff
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_BLUR_FALLOFF`
- **Description**: Blur gradient falloff
- **Widgets**: `fader` (not built in movian6: `NUM_FADERS` is 0, so no available widget uses this attribute)
- **Example**: `blurFallOff: 0.5;`

#### saturation
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_SATURATION`
- **Description**: Saturation value passed to image widgets
- **Widgets**: image family
- **Example**: `saturation: 0.5;`

#### cornerRadius
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_RADIUS`
- **Description**: Corner radius value
- **Widgets**: image family
- **Example**: `cornerRadius: 10;`


## Content and Media Attributes

### Source Attributes

#### source
- **Type**: String (URL/path)
- **Handler**: `set_source()`
- **Description**: Content source (image, video, view file)
- **Widgets**: image family, `stencil`, `video`, `loader`
- **Path Resolution**:
  - `skin://path` - Relative to skin directory
  - `dataroot://path` - Relative to data root
  - Relative paths - Relative to current file
  - Absolute paths - Full file system path
- **Example**: `source: "skin://images/icon.png";`

#### alt
- **Type**: String (URL/path)
- **Handler**: `set_alt()`
- **Description**: Fallback view loaded by `loader`
- **Widgets**: `loader`
- **Example**: `alt: "fallback.view";`

### Text Attributes

#### caption
- **Type**: String
- **Handler**: `set_caption()`
- **Description**: Text content for labels
- **Widgets**: `label`, `text`
- **Example**: `caption: "Hello World";`
- **Note**: Supports property binding: `caption: $self.metadata.title;`

#### font
- **Type**: String (path or URL to a font file)
- **Handler**: `set_font()`
- **Description**: Font file path or URL
- **Widgets**: `label`, `text`
- **Example**: `font: "skin://fonts/MyFont.ttf";`

### Shader Attributes

#### fragmentShader
- **Type**: String (path to a fragment shader file)
- **Handler**: `set_fs()`
- **Description**: Fragment shader file path
- **Widgets**: image family, `quad`, `border`
- **Example**: `fragmentShader: "skin://shaders/custom.glsl";`

### Audio Attributes

#### audioVolume
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_AUDIO_VOLUME`
- **Description**: Audio volume level
- **Widgets**: `video`
- **Example**: `audioVolume: 0.8;`

## Layout Behavior Attributes

### Text Layout

#### maxlines
- **Type**: Integer/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_MAX_LINES`
- **Description**: Maximum number of text lines
- **Widgets**: `label`, `text`
- **Example**: `maxlines: 3;`

### Scaling Attributes

#### sizeScale
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_SIZE_SCALE`
- **Description**: Overall size scaling factor
- **Widgets**: `label`, `text`, `icon`
- **Example**: `sizeScale: 1.5;`

#### size
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_SIZE`
- **Description**: Font size for `label` and `text`, or side length for `icon`
- **Widgets**: `label`, `text`, `icon`
- **Example**: `size: 24;`

#### maxWidth
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_MAX_WIDTH`
- **Description**: Maximum width constraint
- **Widgets**: `label`, `text`
- **Example**: `maxWidth: 500;`

### Aspect Attributes

#### aspect
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_ASPECT`
- **Description**: Sets the popup aspect ratio; has no visible effect on image widgets in Movian 6.
- **Widgets**: `popup` (image widgets accept the attribute but do not use it)
- **Example**: `aspect: 1.777;  // popup only`

### Child Layout Attributes

#### childAspect
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_CHILD_ASPECT`
- **Description**: Aspect ratio for children
- **Widgets**: image family
- **Example**: `childAspect: 1.777;`

#### childScale
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_CHILD_SCALE`
- **Description**: Parsed, but no widget uses this attribute.
- **Widgets**: none
- **Example**: `childScale: 0.8;`

#### childTilesX
- **Type**: Integer/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_CHILD_TILES_X`
- **Description**: Number of horizontal tiles/columns
- **Widgets**: `array`
- **Example**: `childTilesX: 4;`

#### childTilesY
- **Type**: Integer/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_CHILD_TILES_Y`
- **Description**: Number of vertical tiles/rows
- **Widgets**: `array`
- **Example**: `childTilesY: 3;`

### Spacing Attributes

#### spacing
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_SPACING`
- **Description**: General spacing between children
- **Widgets**: `container_x`, `container_y`, `list_x`, `list_y`, `clist`
- **Example**: `spacing: 10;`

#### Xspacing
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_X_SPACING`
- **Description**: Horizontal spacing between children
- **Widgets**: `array`
- **Example**: `Xspacing: 15;`

#### Yspacing
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_Y_SPACING`
- **Description**: Vertical spacing between children
- **Widgets**: `array`
- **Example**: `Yspacing: 10;`

## Animation and Transition Attributes

### Timing Attributes

#### time
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_TIME`
- **Description**: Time per slide for `slideshow`; transition time for `deck` and `loader`
- **Widgets**: `deck`, `loader`, `slideshow`
- **Example**: `time: 0.3;`

#### transitionTime
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_TRANSITION_TIME`
- **Description**: Transition duration (seconds)
- **Widgets**: `slideshow`
- **Example**: `transitionTime: 0.5;`

### Animation Attributes

#### angle
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_ANGLE`
- **Description**: Image rotation angle in degrees; use `displacement` with `rotation` for other widgets
- **Widgets**: image family
- **Example**: `angle: 45;`

#### expansion
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_EXPANSION`
- **Range**: 0.0 (collapsed) to 1.0 (expanded)
- **Description**: Expansion state for expander widgets
- **Widgets**: `expander_x`, `expander_y`
- **Example**: `expansion: $view.expanded ? 1.0 : 0.0;`

### Transition Effects

#### effect
- **Type**: Keyword (no quotes)
- **Handler**: `set_transition_effect()`
- **Widgets**: `deck`, `loader`
- **Values**:
  - `blend` - Fade transition
  - `flipHorizontal` - Horizontal flip
  - `flipVertical` - Vertical flip
  - `slideHorizontal` - Horizontal slide
  - `slideVertical` - Vertical slide
- **Description**: Transition effect type
- **Example**: `effect: blend;`


## Interactive Properties Attributes

### Value Attributes

#### value
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_VALUE`
- **Description**: Glow amount of the `bloom` widget
- **Widgets**: `bloom`
- **Example**: `widget(bloom, { value: 0.5; });`
- To bind a slider property:
```view
widget(slider_x, {
  bind($core.audio.mastervolume);
  min: -75;
  max: 12;
});
```

#### min
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_INT_MIN`
- **Description**: Minimum value
- **Widgets**: `slider_x`, `slider_y`
- **Example**: `min: 0;`

#### max
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_INT_MAX`
- **Description**: Maximum value
- **Widgets**: `slider_x`, `slider_y`
- **Example**: `max: 100;`

#### step
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_INT_STEP`
- **Description**: Increment step
- **Widgets**: `slider_x`, `slider_y`
- **Example**: `step: 1;`

### Control Attributes

#### center
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_CENTER`
- **Description**: Center position for a `clist`
- **Widgets**: `clist`

#### priority
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_PRIORITY`
- **Description**: Video output priority
- **Widgets**: `video`
- **Example**: `priority: 10;`

#### fill
- **Type**: Float/Number
- **Handler**: `set_number()`
- **Attribute ID**: `GLW_ATTRIB_FILL`
- **Description**: Fill amount; values above 1.0 are capped at 1.0
- **Widgets**: `bar`
- **Example**: `fill: $view.progress;`

## Property Reference Attributes

### Scope Properties

#### args
- **Type**: Property reference or object
- **Handler**: `set_args()`
- **Description**: Arguments passed to loaded view
- **Widgets**: `loader`
- **Example**: `widget(loader, { args: $self; source: "item.view"; });`
- **Note**: Creates `$args` in loaded view's scope

#### self
- **Type**: Property reference
- **Handler**: `set_propref()`
- **Attribute ID**: `GLW_ATTRIB_PROP_SELF`
- **Flag**: `GLW_ATTRIB_FLAG_NO_SUBSCRIPTION`
- **Description**: Self property reference for a loaded view
- **Widgets**: `loader`
- **Example**: `self: $view.currentItem;`

#### itemModel
- **Type**: Property reference
- **Handler**: `set_propref()`
- **Attribute ID**: `GLW_ATTRIB_PROP_ITEM_MODEL`
- **Flag**: `GLW_ATTRIB_FLAG_NO_SUBSCRIPTION`
- **Description**: Item model property
- **Widgets**: `video`
- **Example**: `itemModel: $self;`

#### parentModel
- **Type**: Property reference
- **Handler**: `set_propref()`
- **Attribute ID**: `GLW_ATTRIB_PROP_PARENT_MODEL`
- **Flag**: `GLW_ATTRIB_FLAG_NO_SUBSCRIPTION`
- **Description**: Parent model property
- **Widgets**: `video`
- **Example**: `parentModel: $parent.model;`

#### tentative
- **Type**: Property reference
- **Handler**: `set_propref()`
- **Attribute ID**: `GLW_ATTRIB_TENTATIVE_VALUE`
- **Flag**: `GLW_ATTRIB_FLAG_NO_SUBSCRIPTION`
- **Description**: Slider property receiving the value while the knob is being dragged
- **Widgets**: `slider_x`, `slider_y`
- **Example**: `tentative: $view.tempValue;`

## Boolean Flag Attributes

### Widget Flags (GLW2_*)

These attributes control general widget behavior. Flags accept numbers (`0`/`1`), `true`/`false`, or void; strings are errors.

#### hidden
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_hidden()`
- **Description**: Hide widget
- **Widgets**: any GLW widget
- **Example**: `hidden: $view.shouldHide;`

#### filterConstraintX
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW2_CONSTRAINT_IGNORE_X`
- **Description**: Ignore X-axis constraints
- **Widgets**: any GLW widget
- **Example**: `filterConstraintX: true;`

#### filterConstraintY
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW2_CONSTRAINT_IGNORE_Y`
- **Description**: Ignore Y-axis constraints
- **Widgets**: any GLW widget
- **Example**: `filterConstraintY: true;`

#### debug
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW2_DEBUG`
- **Description**: Enable debug output
- **Widgets**: any GLW widget
- **Example**: `debug: true;`

#### focusOnClick
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW2_FOCUS_ON_CLICK`
- **Description**: Focus widget on click
- **Widgets**: any GLW widget
- **Example**: `focusOnClick: true;`

#### autoRefocusable
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW2_AUTOREFOCUSABLE`
- **Description**: Can be auto-refocused
- **Widgets**: any GLW widget
- **Example**: `autoRefocusable: true;`

#### navFocusable
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW2_NAV_FOCUSABLE`
- **Description**: Focusable via navigation
- **Widgets**: any GLW widget
- **Example**: `navFocusable: true;`

#### homogenous
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW2_HOMOGENOUS`
- **Description**: Children in a `container_x` have equal widths
- **Widgets**: `container_x`
- **Example**: `homogenous: true;`

#### enabled
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW2_ENABLED`
- **Description**: Generic flag, on by default; nothing in movian6 reads it to disable a widget
- **Widgets**: any GLW widget
- **Example**: `enabled: $view.canInteract;`

### Image Flags (GLW_IMAGE_*)

These attributes control image widget behavior:

#### fixedSize
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW_IMAGE_FIXED_SIZE`
- **Target**: `mod_img_flags`
- **Description**: Sets the `GLW_IMAGE_FIXED_SIZE` flag
- **Widgets**: image family
- **Example**: `fixedSize: true;`

#### bevelLeft
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW_IMAGE_BEVEL_LEFT`
- **Target**: `mod_img_flags`
- **Description**: Accepted, but has no visible effect in Movian 6.
- **Widgets**: image family
- **Example**: `bevelLeft: true;`

#### bevelTop
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW_IMAGE_BEVEL_TOP`
- **Target**: `mod_img_flags`
- **Description**: Accepted, but has no visible effect in Movian 6.
- **Widgets**: image family
- **Example**: `bevelTop: true;`

#### bevelRight
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW_IMAGE_BEVEL_RIGHT`
- **Target**: `mod_img_flags`
- **Description**: Accepted, but has no visible effect in Movian 6.
- **Widgets**: image family
- **Example**: `bevelRight: true;`

#### bevelBottom
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW_IMAGE_BEVEL_BOTTOM`
- **Target**: `mod_img_flags`
- **Description**: Accepted, but has no visible effect in Movian 6.
- **Widgets**: image family
- **Example**: `bevelBottom: true;`

#### aspectConstraint
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW_IMAGE_SET_ASPECT`
- **Target**: `mod_img_flags`
- **Description**: Sets the image aspect-constraint flag
- **Widgets**: image family
- **Example**: `aspectConstraint: true;`

#### additive
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW_IMAGE_ADDITIVE`
- **Target**: `mod_img_flags`
- **Description**: Sets the `GLW_IMAGE_ADDITIVE` flag
- **Widgets**: image family
- **Example**: `additive: true;`

#### borderOnly
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW_IMAGE_BORDER_ONLY`
- **Target**: `mod_img_flags`
- **Description**: Sets the `GLW_IMAGE_BORDER_ONLY` flag
- **Widgets**: image family
- **Example**: `borderOnly: true;`


### Text Flags (GTB_*)

These attributes control text rendering:

#### password
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GTB_PASSWORD`
- **Target**: `mod_text_flags`
- **Description**: Hide text (password mode)
- **Widgets**: `label`, `text`
- **Example**: `password: true;`

#### ellipsize
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GTB_ELLIPSIZE`
- **Target**: `mod_text_flags`
- **Description**: Truncate with ellipsis (...)
- **Widgets**: `label`, `text`
- **Example**: `ellipsize: true;`

#### bold
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GTB_BOLD`
- **Target**: `mod_text_flags`
- **Description**: Bold text
- **Widgets**: `label`, `text`
- **Example**: `bold: true;`

#### italic
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GTB_ITALIC`
- **Target**: `mod_text_flags`
- **Description**: Italic text
- **Widgets**: `label`, `text`
- **Example**: `italic: true;`

#### outline
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GTB_OUTLINE`
- **Target**: `mod_text_flags`
- **Description**: Text outline
- **Widgets**: `label`, `text`
- **Example**: `outline: true;`

### Video Flags (GLW_VIDEO_*)

These attributes control video widget behavior:

#### primary
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW_VIDEO_PRIMARY`
- **Target**: `mod_video_flags`
- **Description**: Primary video stream
- **Widgets**: `video`
- **Example**: `primary: true;`

#### noAudio
- **Type**: Flag (0/1, true/false, or void)
- **Handler**: `mod_flag()`
- **Flag**: `GLW_VIDEO_NO_AUDIO`
- **Target**: `mod_video_flags`
- **Description**: Disable audio
- **Widgets**: `video`
- **Example**: `noAudio: true;`

### Other Flags

| Attribute | Widgets |
|---|---|
| `filterConstraintWeight`, `noInitialTransform`, `alwaysGrabKnob`, `autohide`, `shadow`, `autofade`, `expediteSubscriptions`, `navWrap`, `autoFocusLimit`, `cursor`, `navPositional`, `clickable`, `fhpSpill`, `selectOnFocus`, `selectOnHover` | any GLW widget |
| `leftBorder`, `rightBorder`, `cornerTopLeft`, `cornerTopRight`, `cornerBottomLeft`, `cornerBottomRight` | image family |
| `permanentCursor`, `oskPassword`, `fileRequest`, `dirRequest` | `label`, `text` |

## Identifier Attributes

### Widget Identification

#### id
- **Type**: String
- **Handler**: `set_rstring()` → `set_id_rstr()`
- **Description**: Widget identifier
- **Widgets**: any GLW widget
- **Example**: `id: "myWidget";`
- **Note**: Used for debugging and widget lookup

#### how
- **Type**: String
- **Handler**: `set_rstring()` → `set_how_rstr()`
- **Description**: Video playback method
- **Widgets**: `video`
- **Example**: `how: "method";`

#### description
- **Type**: String
- **Handler**: `set_rstring()` → `set_description_rstr()`
- **Description**: Description associated with a text widget
- **Widgets**: `text`
- **Example**: `description: "Main content area";`

#### parentUrl
- **Type**: String or property reference
- **Handler**: `set_rstring()` → `set_parent_url_rstr()`
- **Description**: URL of the parent page
- **Widgets**: `video`
- **Example**: `parentUrl: $parent.url;`

## Type Conversion

### Automatic Type Conversion

The attribute system provides automatic type conversion:

#### String to Number
```view
width: "100";  // Converted to integer 100
```

#### Number to String
```view
caption: 123;  // Shown as "123.000000" (the literal is a float); use fmt("%d", 123) for "123"
```

#### EM to Pixels
```view
width: 10em;  // Converted to pixels based on font size
// Requires dynamic evaluation
```

#### Scalar to Vector
```view
color: 0.5;  // Broadcast to [0.5, 0.5, 0.5]
```

#### Hex String to Color
```view
color: "#FF0000";  // Parsed to [1.0, 0.0, 0.0]
```

### Type Handlers

| Handler | Accepted Types | Description |
|---------|----------------|-------------|
| `set_int()` | CSTRING, RSTRING, URI, FLOAT, EM, INT, VOID | Integer values |
| `set_float()` | CSTRING, RSTRING, URI, FLOAT, EM, INT, VOID | Float values |
| `set_number()` | CSTRING, RSTRING, URI, FLOAT, EM, INT, VOID | Numeric values |
| `set_rstring()` | RSTRING, URI, CSTRING, INT, FLOAT, EM, VOID | String values |
| `set_float3()` | VECTOR_FLOAT (3), FLOAT, EM, INT, VOID, RSTRING (hex) | 3-component vectors; scalar values are broadcast |
| `set_float4()` | VECTOR_FLOAT (4 or 2), FLOAT, EM, INT | 4-component vectors; a 2-vector is repeated |
| `set_int16_4()` | VECTOR_FLOAT (4 or 2), FLOAT, EM, INT, VOID | 4-component integer vectors; scalars are broadcast |

## EM Unit Handling

### Dynamic Evaluation

EM units require dynamic evaluation because they depend on current font size:

```view
width: 10em;  // Re-evaluated when font size changes
```

**Evaluation Flag**: `GLW_VIEW_EVAL_EM`

### EM-Aware Widgets

Widgets can handle EM units natively through `gc_set_em()` callback:

```c
// Widget class provides EM handler (simplified)
r = gc->gc_set_em ? gc->gc_set_em(w, attrib, value) : -1;

// Fallback to pixel conversion
if(r == -1) {
  value *= gr->gr_current_size;  // Convert to pixels
  r = gc->gc_set_float(w, attrib, value, NULL);
}
```

## Attribute Resolution

### Resolution Process

1. **Parse attribute name**: `"width"` → token
2. **Lookup in attribute table**: Find `token_attrib_t` entry
3. **Call handler**: `set_int()`, `set_float()`, etc.
4. **Widget-specific processing**: Widget class handles attribute
5. **Refresh notification**: Mark widget for layout/render update

### Fallback Mechanism

For known attributes, the attribute-specific handler tries the widget's primary setter and any applicable alternate setter. If neither handles the value, a debug-level log line is written and the value is ignored. Attribute names not in the table are passed to the widget's `*_unresolved` setters.

### Refresh Types

Attribute changes trigger appropriate refresh:

- `GLW_REFRESH_LAYOUT_ONLY` - Layout recalculation only
- `GLW_REFRESH_FLAG_LAYOUT | GLW_REFRESH_FLAG_RENDER` - Full refresh

## Attribute Optimization

### Static Assignment Optimization

Simple static assignments are optimized:

**Before Optimization**:
```
RPN: [attribute] [value] [assignment]
```

**After Optimization**:
```
[value with attribute pointer] → next
```

**Conditions**:
- Must be `TOKEN_PURE_RPN` (no dynamic evaluation)
- Simple value types: FLOAT, INT, VECTOR_FLOAT, VOID, CSTRING, RSTRING, IDENTIFIER
- Static assignment (no property references)

### Flag Merging

Only flags written as `true` or `false` are merged, within the same flag category. Numeric `0`/`1` are float tokens and are not merged:

```view
enabled: false;
debug: true;
```

## Widget Integration

### Widget Class Interface

Widgets implement attribute handlers:

```c
typedef struct glw_class {
  int (*gc_set_int)(glw_t *w, int attrib, int value, glw_style_t *origin);
  int (*gc_set_float)(glw_t *w, int attrib, float value, glw_style_t *origin);
  int (*gc_set_float3)(glw_t *w, int attrib, const float *value, glw_style_t *origin);
  int (*gc_set_float4)(glw_t *w, int attrib, const float *value);
  int (*gc_set_int16_4)(glw_t *w, int attrib, const int16_t *value, glw_style_t *origin);
  int (*gc_set_rstr)(glw_t *w, int attrib, rstr_t *value, glw_style_t *origin);
  int (*gc_set_em)(glw_t *w, int attrib, float value);
  // ... more handlers
} glw_class_t;
```

### Return Values

Handler return values indicate success/failure:

- **0**: Success, attribute handled
- **-1**: Not handled, try alternative
- **GLW_REFRESH_***: Success with specific refresh type

## Common Patterns

### Conditional Attributes

```view
alpha: $view.enabled ? 1.0 : 0.3;
hidden: !$view.visible;
color: $view.selected ? "#FF0000" : "#FFFFFF";
```

### Property Binding

```view
caption: $self.metadata.title;
width: $ui.width * 0.5;
source: $self.metadata.icon;
```

### Dynamic Sizing

```view
width: $ui.width - 20;
height: $ui.height / 2;
size: 1.5em;
```

### Responsive Layout

```view
spacing: $ui.touch ? 20 : 10;
childTilesX: $ui.width > 1920 ? 6 : 4;
```

## Best Practices

### Performance

**Prefer Static Values**:
```view
// Good: Static, evaluated once
width: 100;

// Avoid if the value is a view property
width: $view.constant;
```

**Minimize Property References**:
```view
// Good: Single reference
alpha: $view.enabled ? 1.0 : 0.3;

// Avoid: Redundant references
alpha: $view.enabled && $view.enabled ? 1.0 : 0.3;
```

### Readability

**Use Descriptive IDs**:
```view
id: "mainContentArea";
id: "navigationMenu";
```

**Group Related Attributes**:
```view
// Layout
width: 100;
height: 50;
padding: [10, 10, 10, 10];

// Visual
color: "#FF0000";
alpha: 0.8;
blur: 0.5;
```

### Maintainability

**Use Constants**:
```view
// Define view properties
$view.buttonWidth = 100;
$view.buttonHeight = 40;

// Use in children
width: $view.buttonWidth;
height: $view.buttonHeight;
```

**Comment Complex Expressions**:
```view
// Reserve 20 pixels from the available UI width
width: $ui.width - 20;
```

## Error Handling

### Common Errors

**Numeric String Conversion**:
```view
width: "abc";  // Silently becomes 0
```

**Unknown Attribute**:
```view
unknownAttr: 100;  // Ignored (debug log only)
```

**Invalid Value**:
```view
align: bogus;  // Invalid assignment for attribute align
```

### Unsupported Attribute Log

When a widget does not handle a known attribute, a debug-level line includes the widget, view, assignment location, and attribute name:

```
Widget container_x (views/main.view:10) assignment at views/main.view:42 does not respond to attribute invalidAttr
```

## Accuracy Status

The descriptions above are source-checked where stated. Visual effects have not been runtime-verified.

## See Also

- [Syntax Reference](syntax-reference.md) - View file syntax
- [Elements Reference](elements-reference.md) - Widget types
- [Expressions Guide](expressions.md) - Expression system
- [Source Analysis](../source-analysis/glw_view_attrib.c.md) - Technical details
