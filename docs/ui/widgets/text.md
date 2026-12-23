# Text Widgets

Text widgets display and edit text content in Movian's user interface. Examples that name font files use assets from your skin.

## Overview

Movian provides two primary text widget types:

- **label** - Read-only text display
- **text** - Editable text input field

**Source Reference:** `gtb_set_int`, `gtb_set_em`, `gtb_set_float`, `glw_text_bitmap_event`, and `bind_to_property`

## Widget Types

### label

Displays static or dynamic text content.

**Properties:**
- **caption**: Text content to display
- **font**: Font file path or URL
- **size**: Font size in em units or pixels
- **maxlines**: Maximum number of lines to display
- **maxWidth**: Maximum width in pixels
- **color**: Text color [R, G, B]
- **padding**: Internal padding [left, top, right, bottom]
- **align**: Text alignment (left, center, right, justified)

**Example:**
```view
widget(label, {
  caption: "Hello World";
  font: "skin://fonts/RobotoCondensed-Regular.ttf";
  size: 1.2em;
  color: [1.0, 1.0, 1.0];
  align: center;
});
```

**Source:** `glw_label`, `gtb_set_em`, `glw_text_bitmap_set_float3`

### text

Editable text input field with cursor and keyboard support.

**Properties:**
- All label properties plus:
- **description**: Title of the on-screen keyboard; placeholder appearance is not verified
- **password**: Hide input characters (boolean)
- **fileRequest**: Enable file picker (boolean)
- **dirRequest**: Enable directory picker (boolean)

**Example:**
```view
widget(text, {
  caption: "Enter name";
  description: "Enter your name";
  size: 1em;
  focusable: true;
});
```

**Source:** `glw_text`, `gtb_set_rstr`, `gtb_set_em`

## Common Properties

### caption

The text content to display or edit.

```view
widget(label, { caption: "Static Text"; });
```

**Type:** String  
**Binding:** Can be bound to a property for dynamic updates  
**HTML Support:** Rich-text values support basic tags; single-quoted literals are also parsed as rich text.

**Source:** `bind_to_property`, `gtb_caption_refresh`

### font

Specifies a font file path or URL.

```view
widget(label, {
  caption: "Text";
  font: "skin://fonts/RobotoCondensed-Regular.ttf";
});
```

**Type:** String (font file path or URL)<br>
**Default:** System default font

**Source:** `gtb_set_rstr`

### size

Controls the font size.

```view
widget(label, { caption: "Large Text"; size: 1.5em; });
widget(label, { caption: "24 px text"; size: 24; });
```

A numeric `size` without `em` is pixels.

**Type:** Em multiplier or integer pixels<br>
**Default:** `1em` (current system size)

**Source:** `gtb_set_em`, `gtb_set_int`

### sizeScale

Alternative way to specify size as a multiplier.

```view
widget(label, { caption: "Text"; sizeScale: 1.2; });
```

**Type:** Float  
**Default:** 1.0  
**Equivalent to:** `size: 1.2em`

**Source:** `gtb_set_float`

### maxlines

Limits the number of text lines displayed.

```view
widget(label, {
  caption: "Long text...";
  maxlines: 3;
});
```

**Type:** Integer  
**Default:** 1  
**Behavior:** Wraps to fit within the line limit

**Source:** `gtb_set_int`

### maxWidth

Sets maximum width for text rendering.

```view
widget(label, {
  caption: "Text";
  maxWidth: 400;
  maxlines: 5;
});
```

**Type:** Integer (pixels)  
**Default:** Unlimited  
**Behavior:** Text wraps at the specified width when `maxlines` is greater than 1.

**Source:** `gtb_set_int`

### color (RGB)

Sets the text color.

```view
widget(label, {
  caption: "Red Text";
  color: [1.0, 0.0, 0.0];
});
```

**Type:** Three floats [R, G, B] (0.0 to 1.0)  
**Default:** [1.0, 1.0, 1.0] (white)

**Source:** `glw_text_bitmap_set_float3`

### padding

Internal padding around text content.

```view
widget(label, {
  caption: "Text";
  padding: [10, 5, 10, 5];
});
```

**Type:** Four integers [left, top, right, bottom]  
**Default:** [0, 0, 0, 0]  
**Effect:** Adds space around text within widget bounds

**Source:** `gtb_set_int16_4`

### align

Controls text alignment within the widget.

```view
widget(label, {
  caption: "Centered";
  align: center;
});
```

**Values:** `left`, `center`, `right`, `justified`, `top`, `bottom`, `topLeft`, `topRight`, `bottomLeft`, `bottomRight`<br>
**Default:** left  
**Source:** `set_align`

## Text Formatting Flags

### bold

Renders text in bold weight.

```view
widget(label, { caption: "Bold Text"; bold: true; });
```

**Type:** Boolean  
**Default:** false

### italic

Renders text in italic style.

```view
widget(label, { caption: "Italic Text"; italic: true; });
```

**Type:** Boolean  
**Default:** false

### outline

Adds an outline effect to text.

```view
widget(label, { caption: "Outlined"; outline: true; });
```

**Type:** Boolean  
**Default:** false  
**Effect:** Pixel appearance is not runtime-verified

**Source:** `mod_text_flags`

### shadow

Adds a drop shadow to text.

```view
widget(label, { caption: "Shadow Text"; shadow: true; });
```

**Type:** Boolean  
**Default:** false  
**Effect:** Pixel appearance is not runtime-verified

**Source:** `mod_flags2` (`GLW2_SHADOW`), `gtb_update_epilogue`

### ellipsize

Truncates text with ellipsis (...) when it exceeds bounds.

```view
widget(label, {
  caption: "Very long text...";
  ellipsize: true;
  maxlines: 1;
});
```

**Type:** Boolean  
**Default:** false  
**Behavior:** Adds "..." at truncation point

**Source:** `mod_text_flags`, `gtb_set_int`

## Background Properties

### bgcolor

Sets a background color for the text widget. The background is drawn only when `bgalpha` is above 0.

```view
widget(label, {
  caption: "Text";
  bgcolor: [0.2, 0.2, 0.2];
  bgalpha: 0.8;
});
```

**Type:** Three floats [R, G, B]  
**Default:** Transparent

### bgalpha

Controls background opacity.

```view
widget(label, {
  caption: "Text";
  bgcolor: [0.0, 0.0, 0.0];
  bgalpha: 0.8;
});
```

**Type:** Float<br>
**Default:** 0.0 (transparent)

**Source:** `gtb_set_float`

## Text Input (text widget)

### Editing Features

The `text` widget supports:
- Cursor positioning with arrow keys
- Character insertion and deletion
- Paste from the clipboard
- On-screen keyboard integration

**Keyboard Events:**
- `ACTION_BS` - Backspace/delete
- `ACTION_LEFT` - Move cursor left
- `ACTION_RIGHT` - Move cursor right
- `ACTION_ACTIVATE` - Open on-screen keyboard
- `ACTION_PASTE` - Paste from clipboard

**Source:** `glw_text_bitmap_event`

### Password Mode

Masks text input. With `oskPassword`, the most recently entered character stays visible (the on-screen keyboard view uses this); without it every character is masked.

```view
widget(text, {
  caption: "";
  description: "Enter password";
  password: true;
  focusable: true;
});
```

**Type:** Boolean  
**Effect:** `password` masks all characters; `oskPassword` leaves the last one visible.

**Source:** `mod_text_flags`, `glw_text_bitmap_get_text`

### File/Directory Picker

Enables file or directory selection dialogs for a bound text widget.

```view
widget(text, {
  description: "Select file";
  fileRequest: true;
  bind($self.path);
  focusable: true;
});
```

**Properties:**
- `fileRequest` - Enable file picker
- `dirRequest` - Enable directory picker

**Source:** `mod_text_flags`, `glw_text_bitmap_event`

## Property Binding

Text widgets can be bound to properties for dynamic updates.

```view
widget(label, {
  bind($self.metadata.title);
});
```

**Behavior:**
- Updates when the bound property changes
- Supports rich-text properties
- Text input widgets can update their bound property

**Source:** `bind_to_property`, `update_text`

## Text Rendering

### Rendering Pipeline

Text is parsed, laid out, rasterized, and drawn as a texture. Asynchronous scheduling and texture-cache behavior are implementation details not documented here.

**Source:** `glw_text_bitmap_layout`, `glw_text_bitmap_render`

### Performance Optimization

This guide includes no rendering, caching, or quality measurements.

### Text States

Internal render-state names are not part of the skin authoring API.

## Advanced Features

### Multi-line Text

```view
widget(label, {
  caption: "Line 1\nLine 2\nLine 3";
  maxlines: 5;
  align: left;
});
```

`\n` inserts line breaks in ordinary strings. `&#10;` is parsed in rich text only; wrapping at `maxWidth` requires `maxlines` greater than 1.

### Rich Text (HTML)

When bound to rich text properties, basic HTML is supported:

```view
widget(label, {
  bind($self.metadata.richText);
});
```

**Supported Tags:** `<b>`, `<i>`, `<br>`, `<font>`, `<hr>`, `<center>`, and HTML entities.

Single-quoted string literals are parsed as rich text too.

**Source:** `gtb_caption_refresh`

### Dynamic Sizing

Text widgets automatically adjust constraints based on content:

```view
widget(label, {
  caption: "Dynamic";
  maxlines: 1;
});
```

**Constraint Behavior:**
- Single-line labels without `ellipsize` also constrain width
- Multi-line labels constrain only height

**Source:** `gtb_set_constraints`

## Common Patterns

### Title Text

```view
widget(label, {
  caption: "Movie Title";
  font: "skin://fonts/RobotoCondensed-Bold.ttf";
  size: 2em;
  bold: true;
  align: center;
  shadow: true; // Pixel appearance not runtime-verified
});
```

### Body Text

```view
widget(label, {
  caption: "Description text...";
  maxlines: 5;
  maxWidth: 600;
  size: 1em;
  align: justified;
});
```

### Input Field

```view
widget(text, {
  caption: "";
  description: "Enter text";
  focusable: true;
  padding: [10, 5, 10, 5];
  bgcolor: [0.1, 0.1, 0.1];
  bgalpha: 0.8;
});
```

### Truncated Label

```view
widget(label, {
  caption: "Very long filename.txt";
  maxlines: 1;
  ellipsize: true;
  maxWidth: 300;
});
```

## Troubleshooting

### Text Not Visible

- Check color matches background
- Verify alpha/opacity settings
- Ensure font is available
- Check if widget has size constraints

### Text Truncated

- Increase maxWidth
- Increase `maxlines`
- Check parent container constraints
- Enable ellipsize for intentional truncation

### Poor Text Quality

- The source does not establish automatic resolution adaptation or render quality.
- Scaling behavior was not runtime-tested here.
- Use `size`/`sizeScale` values supported by the text widget.
- Outline pixel appearance was not runtime-verified.

## See Also

- [Container Widgets](container.md) - Layout containers
- [Image Widgets](image.md) - Image display
- [View File Syntax](../view-files/syntax-reference.md) - Complete syntax reference
- [Property System](../../plugins/api/prop-api.md) - Property binding
