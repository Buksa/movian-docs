# Image Widgets

Image widgets display graphics, icons, and visual content in Movian's user interface. Examples use placeholder asset names such as `poster.jpg` and `panel-bg.png`; provide these files in your skin or substitute your own paths.

## Overview

Movian provides several image widget types for different use cases:

- **image** - Standard image display with aspect ratio preservation
- **icon** - Fixed-size icons with automatic scaling
- **backdrop** - Background images with child content support
- **frontdrop** - Foreground images with child content support
- **repeatedimage** - Tiled/repeated image patterns

**Source Reference:** `glw_image_render`, `glw_image_set_float`, `glw_image_set_int`, and `set_source`

## Widget Types

### image

The image uses the size allocated by its parent and draws the texture within that area using the texture's aspect ratio, unless `fixedSize` is set.

**Properties:**
- **source**: Image URL or file path
- **aspect**: Force specific aspect ratio
- **angle**: Rotation angle in degrees
- **saturation**: Wash toward white (0 = unchanged, 1 = white)
- **alpha**: Opacity (0.0 to 1.0)
- **color**: Color tint [R, G, B]

**Example:**
```view
widget(image, {
  source: "skin://poster.jpg";
  aspect: 0.667;
  align: center;
});
```

**Source:** `glw_image_render`, `glw_image_set_float`

### icon

Fixed or scaled icon display, typically for UI elements.

**Properties:**
- **source**: Icon image URL
- **size**: Fixed size in pixels or em units
- **sizeScale**: Size multiplier relative to system size
- **color**: Icon tint color

**Example:**
```view
widget(icon, {
  source: "skin://play-icon.png";
  size: 48;
  color: [1.0, 1.0, 1.0];
});
```

**Behavior:**
- Scales relative to the root's current size unless a fixed `size` is set
- Uses square size constraints

**Source:** `glw_icon_ctor`, `glw_image_set_int`, `glw_image_set_float`

### backdrop

Background image that can contain child widgets.

**Properties:**
- **source**: Background image URL
- **border**: Border widths for 9-patch scaling [left, top, right, bottom]
- **padding**: Internal padding for children

**Example:**
```view
widget(backdrop, {
  source: "skin://panel-bg.png";
  border: [10, 10, 10, 10];
  padding: [15, 15, 15, 15];
  widget(label, { caption: "Content"; });
});
```

**Use Cases:**
- Panel backgrounds
- Dialog boxes
- Decorated containers

**Source:** `image_set_int16_4`, `glw_image_render`

### frontdrop

Foreground image rendered on top of child content.

**Properties:**
- Same as backdrop
- Children render behind the image

**Example:**
```view
widget(frontdrop, {
  source: "skin://frame.png";
  border: [20, 20, 20, 20];
  widget(image, { source: "skin://photo.jpg"; });
});
```

**Use Cases:**
- Decorative frames
- Overlay effects
- Borders and edges

**Source:** `glw_image_render`

### repeatedimage

Tiles an image to fill the widget area.

**Properties:**
- **source**: Image to tile
- **color**: Tint color
- **alpha**: Opacity

**Example:**
```view
widget(repeatedimage, {
  source: "skin://pattern.png";
  alpha: 0.3;
});
```

**Use Cases:**
- Background patterns
- Textures
- Decorative fills

**Source:** `glw_image_ctor`, `glw_image_render`

## Common Properties

### source

Specifies the image file to display.

```view
widget(image, { source: "https://example.com/image.jpg"; });
widget(image, { source: "skin://images/local-image.png"; });
widget(image, { source: "dataroot://res/icons/icon.png"; });
```

**Type:** String (URL or file path)  
**Protocols:** HTTP(S) URLs, relative paths, `skin://`, `dataroot://`<br>
**Formats:** JPEG, PNG, GIF, BMP, WebP, SVG

**Source:** `set_source`, `glw_resolve_path`, `image_coded_type_t`

### aspect

Forces a specific aspect ratio for the image.

```view
widget(image, {
  source: "skin://photo.jpg";
  aspect: 1.777; // 16:9 aspect ratio
});
```

**Type:** Float (width/height ratio)  
**Behavior:** Image scales to maintain specified aspect  
**Constraint:** Does not constrain widget width by itself; enable `aspectConstraint: true` to derive width from the loaded texture ratio.

**Source:** `glw_image_set_float`, `glw_image_update_constraints`

### angle

Rotates the image by specified degrees.

```view
widget(image, {
  source: "skin://arrow.png";
  angle: 90;
});
```

**Type:** Float (degrees)  
**Range:** Any numeric angle accepted
**Rotation:** Applied around the widget's z axis; a positive value is negated before rendering

**Source:** `glw_image_set_float`, `glw_image_render`

### color (RGB)

Applies a color tint to the image.

```view
widget(image, {
  source: "skin://icon.png";
  color: [1.0, 0.5, 0.0]; // Orange tint
});
```

**Type:** Three floats [R, G, B] (0.0 to 1.0)  
**Default:** [1.0, 1.0, 1.0] (no tint)  
**Effect:** Multiplies image colors

**Source:** `glw_image_set_float3`

### saturation

Washes the image toward white: 0 leaves it unchanged and 1 makes it white.

```view
widget(image, {
  source: "skin://photo.jpg";
  saturation: 0.5; // Halfway toward white
});
```

**Type:** Float (0.0 to 1.0)  
**Values:**
- 0.0 = Unchanged
- 0.5 = Halfway toward white
- 1.0 = White

**Source:** `compute_colors`, `glw_image_set_float`

### alpha / alphaSelf

Controls image opacity.

```view
widget(backdrop, {
  alpha: 0.7;
  widget(image, {
    source: "skin://overlay.png";
    alphaSelf: 0.5;
  });
});
```

**Type:** Float (0.0 to 1.0)  
**Default:** 1.0

`alpha` is inherited by child widgets; `alphaSelf` multiplies only the image itself. Both are multiplied with parent alpha.

**Source:** `glw_image_render`

## Advanced Properties

### border (9-Patch Scaling)

Defines border regions for scalable panels.

```view
widget(backdrop, {
  source: "skin://panel.png";
  border: [20, 20, 20, 20];
  // Add child widgets here.
});
```

**Type:** Four integers [left, top, right, bottom]  
**Behavior:**
- Corners remain fixed size
- Edges stretch in one direction
- Center stretches in both directions

**Mode Flags:**
- `bevelLeft`, `bevelRight` - Enable horizontal border bevels
- `bevelTop`, `bevelBottom` - Enable vertical border bevels
- `borderOnly` - Render only borders, not center

**Source:** `image_set_int16_4`, `mod_image_flags`

### padding

Internal padding for child content (backdrop/frontdrop).

```view
widget(backdrop, {
  source: "skin://bg.png";
  padding: [10, 15, 10, 15];
  widget(label, { caption: "Padded content"; });
});
```

**Type:** Four integers [left, top, right, bottom]  
**Effect:** Offsets child widget positioning

**Source:** `image_set_int16_4`

### cornerRadius

Applies rounded corners to the image.

```view
widget(image, {
  source: "skin://avatar.jpg";
  cornerRadius: 10;
});
```

**Type:** Integer (pixels)  
**Effect:** Corner radius for rounded rectangles

**Source:** `glw_image_set_int`

### shadow

Adds a drop shadow effect.

```view
widget(image, {
  source: "skin://card.png";
  shadow: true;
});
```

**Type:** Generic flag<br>
**Effect:** The GLW shadow flag applies to image and text widgets; pixel appearance is not runtime-verified.

**Source:** `mod_flag` (`GLW2_SHADOW`)

### alphaEdges

Creates soft edges with alpha gradient.

```view
widget(image, {
  source: "skin://photo.jpg";
  alphaEdges: 20;
});
```

**Type:** Integer (pixels)  
**Effect:** Fades image edges to transparent  
**Use Case:** Smooth blending with background

**Source:** `glw_image_set_int`, `glw_image_render`

## Image Loading

### Loading States

Images progress through loading states:
- **Loading** - Image is being fetched/decoded
- **Loaded** - Image ready for display
- **Error** - Failed to load image

**Status Functions:** `isLoading()`, `isLoaded()`, and `isError()` each take zero explicit arguments and report the current widget's load state.

```view
widget(image, {
  source: "skin://large-photo.jpg";
  alpha: select(isLoading(), 0.5, 1.0);
});
```

**Source:** `glwf_isLoading`, `glwf_isLoaded`, `glwf_isError`

### Automatic Scaling

The parent allocates the widget area; the texture is drawn within it while preserving the texture aspect ratio unless `fixedSize` is enabled.

```view
widget(image, { source: "skin://large-photo.jpg"; });
```

This scales the rendered image, not the source file.

**Source:** `glw_image_render`, `glw_scale_to_aspect`

### Texture Requests

The image widget requests textures through `glw_tex_create()`. This page does not claim cache-sharing or eviction behavior; changing `source` requests a different texture.

**Source:** `glw_image_tex_load`, `set_source`

## Visual Effects

### Additive Blending

Renders image with additive blend mode.

```view
widget(image, {
  source: "skin://glow.png";
  additive: true;
});
```

**Type:** Boolean  
**Effect:** The renderer uses additive blending while drawing the image.

### Fixed Size

Uses the loaded texture's pixel dimensions for the widget constraints.

```view
widget(image, {
  source: "skin://icon.png";
  fixedSize: true;
});
```

**Type:** Boolean  
**Effect:** Uses the loaded texture's pixel width and height for widget constraints.

**Source:** `mod_image_flags`, `glw_image_update_constraints`, `glw_image_render`

### aspectConstraint

Enables an aspect-ratio width constraint for the image widget.

```view
widget(image, {
  source: "skin://photo.jpg";
  aspectConstraint: true;
});
```

**Type:** Boolean  
**Effect:** Sets the widget's width constraint from the loaded texture's aspect ratio.

**Source:** `mod_image_flags`, `glw_image_update_constraints`

## Icon-Specific Features

### Size Scaling

Icons automatically scale with system font size:

```view
widget(icon, {
  source: "skin://icon.png";
  sizeScale: 1.5;
});
```

**Type:** Float  
**Default:** 1.0  
**Behavior:** Scales relative to the root's current size

**Source:** `glw_image_set_em`, `glw_icon_ctor`

### Fixed Icon Size

Override automatic scaling:

```view
widget(icon, {
  source: "skin://icon.png";
  size: 64;
});
```

**Type:** Integer (pixels)  
**Effect:** Fixed pixel size regardless of system scale

**Source:** `glw_image_set_int`, `glw_icon_ctor`

## Performance Considerations

No image-loading or rendering benchmarks are included here. The source shows texture requests and render scaling; memory use, cache behavior, and loading speed are not measured by this guide.

## Common Patterns

### Poster Display

```view
widget(image, {
  source: "skin://movie-poster.jpg";
  aspect: 0.667;
  align: center;
  shadow: true;
});
```

### Icon Button

```view
widget(container_z, {
  focusable: true;
  onEvent(activate, navOpen("page:home"));
  widget(icon, {
    source: "skin://play-icon.png";
    size: 48;
    color: [1.0, 1.0, 1.0];
  });
});
```

### Panel Background

```view
widget(backdrop, {
  source: "skin://panel-bg.png";
  border: [15, 15, 15, 15];
  padding: [20, 20, 20, 20];
  widget(container_y, {
    widget(label, { caption: "Title"; });
    widget(label, { caption: "Content"; });
  });
});
```

### Avatar with Rounded Corners

```view
widget(image, {
  source: "skin://avatar.jpg";
  cornerRadius: 50;
  aspect: 1.0;
  align: center;
});
```

### Decorative Frame

```view
widget(frontdrop, {
  source: "skin://ornate-frame.png";
  border: [30, 30, 30, 30];
  padding: [25, 25, 25, 25];
  widget(image, { source: "skin://photo.jpg"; });
});
```

### Background Pattern

```view
widget(repeatedimage, {
  source: "skin://texture.png";
  alpha: 0.2;
  color: [0.5, 0.5, 0.5];
});
```

## Troubleshooting

### Image Not Displaying

- Verify source URL is correct and accessible
- Check image format is supported
- Ensure widget has size constraints
- Check alpha/opacity settings

### Image Stretched/Distorted

- Use `aspect` for a requested texture aspect ratio or `aspectConstraint: true` to constrain widget width
- Check parent container constraints
- Verify `align` settings

### Poor Image Quality

- Use higher resolution source images
- Avoid excessive upscaling
- Check the source asset dimensions and the allocated widget size
- This guide makes no claim that the source file is automatically downscaled

### Slow Loading

Loading latency depends on the source and network; this page does not provide measured timing claims.

## See Also

- [Container Widgets](container.md) - Layout containers
- [Text Widgets](text.md) - Text display
- [View File Syntax](../view-files/syntax-reference.md) - Complete syntax reference
- [Texture System](../glw-architecture.md) - Image loading and caching
