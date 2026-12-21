# Text Widgets

> **Scope:** C Movian reference; registration and parser checks are not evidence of rendering, focus, or parity on Go or M7.

Text widgets display and edit text content in Movian's user interface. They support rich formatting, multiple fonts, and various display modes.

## Overview

Movian provides two primary text widget types:

- **label** - Read-only text display
- **text** - Editable text input field

**Source Reference:** `movian/src/ui/glw/glw_text_bitmap.c`

## Widget Types

### label

Displays static or dynamic text content.

**Properties:**
- **caption**: Text content to display
- **font**: Font family name
- **size**: Font size (in em units or pixels)
- **maxLines**: Maximum number of lines to display
- **maxWidth**: Maximum width in pixels
- **color**: Text color [R, G, B]
- **padding**: Internal padding [left, top, right, bottom]
- **alignment**: Text alignment (left, center, right, justified)

**Example:**
*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Source:** `glw_text_bitmap.c:1480-1510`

### text

Editable text input field with cursor and keyboard support.

**Properties:**
- All label properties plus:
- **description**: Placeholder/hint text
- **password**: Hide input characters (boolean)
- **fileRequest**: Enable file picker (boolean)
- **dirRequest**: Enable directory picker (boolean)

**Example:**
*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Source:** `glw_text_bitmap.c:1520-1550`

## Common Properties

### caption

The text content to display or edit.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** String  
**Binding:** Can be bound to a property for dynamic updates  
**HTML Support:** Supports basic HTML tags when bound to rich text properties

**Source:** `glw_text_bitmap.c:900-950`

### font

Specifies the font family to use.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** String  
**Default:** System default font  
**Common Values:** "sans-serif", "serif", "monospace"

**Source:** `glw_text_bitmap.c:1200-1220`

### size

Controls the font size.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Float (em units) or Integer (pixels)  
**Default:** 1.0 (current system size)  
**Scale:** Relative to root font size

**Source:** `glw_text_bitmap.c:1350-1370`

### sizeScale

Alternative way to specify size as a multiplier.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Float  
**Default:** 1.0  
**Equivalent to:** size attribute

**Source:** `glw_text_bitmap.c:1380-1400`

### maxLines

Limits the number of text lines displayed.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Integer  
**Default:** 1  
**Behavior:** Text wraps to fit within line limit

**Source:** `glw_text_bitmap.c:1420-1440`

### maxWidth

Sets maximum width for text rendering.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Integer (pixels)  
**Default:** Unlimited  
**Behavior:** Text wraps at specified width

**Source:** `glw_text_bitmap.c:1410-1420`

### color (RGB)

Sets the text color.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Three floats [R, G, B] (0.0 to 1.0)  
**Default:** [1.0, 1.0, 1.0] (white)

**Source:** `glw_text_bitmap.c:1100-1120`

### padding

Internal padding around text content.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Four integers [left, top, right, bottom]  
**Default:** [0, 0, 0, 0]  
**Effect:** Adds space around text within widget bounds

**Source:** `glw_text_bitmap.c:1140-1160`

### alignment

Controls text alignment within the widget.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Values:**
- `left` - Left-aligned
- `center` - Centered
- `right` - Right-aligned
- `justified` - Justified (multi-line only)
- `top`, `bottom` - Vertical alignment

**Default:** left  
**Source:** `glw_text_bitmap.c:1250-1280`

## Text Formatting Flags

### bold

Renders text in bold weight.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Boolean  
**Default:** false

### italic

Renders text in italic style.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Boolean  
**Default:** false

### outline

Adds an outline effect to text.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Boolean  
**Default:** false  
**Effect:** Improves readability on complex backgrounds

### shadow

Adds a drop shadow to text.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Boolean  
**Default:** false  
**Effect:** Subtle shadow for depth

**Source:** `glw_text_bitmap.c:1300-1330`

### ellipsize

Truncates text with ellipsis (...) when it exceeds bounds.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Boolean  
**Default:** false  
**Behavior:** Adds "..." at truncation point

**Source:** `glw_text_bitmap.c:1290-1300`

## Background Properties

### backgroundColor

Sets a background color for the text widget.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Three floats [R, G, B]  
**Default:** Transparent

### backgroundAlpha

Controls background opacity.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Float (0.0 to 1.0)  
**Default:** 0.0 (transparent)

**Source:** `glw_text_bitmap.c:1130-1140`

## Text Input (text widget)

### Editing Features

The `text` widget supports:
- Cursor positioning with arrow keys
- Character insertion and deletion
- Copy/paste operations
- On-screen keyboard integration

**Keyboard Events:**
- `ACTION_BS` - Backspace/delete
- `ACTION_LEFT` - Move cursor left
- `ACTION_RIGHT` - Move cursor right
- `ACTION_ACTIVATE` - Open on-screen keyboard
- `ACTION_PASTE` - Paste from clipboard

**Source:** `glw_text_bitmap.c:800-900`

### Password Mode

Hides input characters for secure entry.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Type:** Boolean  
**Effect:** Displays asterisks (*) instead of actual characters

**Source:** `glw_text_bitmap.c:1050-1070`

### File/Directory Picker

Enables file or directory selection dialogs.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Properties:**
- `fileRequest` - Enable file picker
- `dirRequest` - Enable directory picker

**Source:** `glw_text_bitmap.c:850-880`

## Property Binding

Text widgets can be bound to properties for dynamic updates.

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Behavior:**
- Automatically updates when property changes
- Supports rich text (HTML) properties
- Two-way binding for text input widgets

**Source:** `glw_text_bitmap.c:950-1000`

## Text Rendering

### Rendering Pipeline

1. **Text Parsing**: Unicode text is parsed and formatted
2. **Layout**: Text is laid out with wrapping and alignment
3. **Rasterization**: Text is rendered to a texture bitmap
4. **Caching**: Rendered texture is cached for performance
5. **Display**: Texture is drawn to screen

**Source:** `glw_text_bitmap.c:200-400`

### Performance Optimization

- Text is rendered asynchronously on a background thread
- Rendered textures are cached until text or size changes
- Texture resolution adapts to widget size
- Rescaling triggers re-render for optimal quality

**Source:** `glw_text_bitmap.c:600-700`

### Text States

Text widgets progress through rendering states:
- `IDLE` - No content
- `QUEUED_FOR_DIMENSIONING` - Measuring text size
- `DIMENSIONING` - Calculating layout
- `NEED_RENDER` - Requires rendering
- `QUEUED_FOR_RENDERING` - Waiting for render thread
- `RENDERING` - Being rendered
- `VALID` - Rendered and ready

**Source:** `glw_text_bitmap.c:100-120`

## Advanced Features

### Multi-line Text

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Line Breaks:** Use `&#10;` or `\n` for line breaks  
**Wrapping:** Automatic word wrapping when maxWidth is set

### Rich Text (HTML)

When bound to rich text properties, basic HTML is supported:

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Supported Tags:**
- `<b>` - Bold
- `<i>` - Italic
- `<br>` - Line break
- HTML entities (`&amp;`, `&lt;`, etc.)

**Source:** `glw_text_bitmap.c:920-940`

### Dynamic Sizing

Text widgets automatically adjust constraints based on content:

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

**Constraint Behavior:**
- Single-line labels constrain both width and height
- Multi-line labels constrain only height
- Width constraint removed when wrapping is enabled

**Source:** `glw_text_bitmap.c:500-550`

## Common Patterns

### Title Text

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

### Body Text

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

### Input Field

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

### Truncated Label

*Omitted XML-style sketch: GLW uses `widget(class, { ... });`, not XML.*

## Troubleshooting

### Text Not Visible

- Check color matches background
- Verify alpha/opacity settings
- Ensure font is available
- Check if widget has size constraints

### Text Truncated

- Increase maxWidth
- Increase maxLines
- Check parent container constraints
- Enable ellipsize for intentional truncation

### Poor Text Quality

- Text automatically re-renders at optimal resolution
- Avoid scaling text widgets after render
- Use appropriate font sizes
- Enable outline for better readability

## See Also

- [Container Widgets](container.md) - Layout containers
- [Image Widgets](image.md) - Image display
- [View File Syntax](../view-files/syntax-reference.md) - Complete syntax reference
- [Property System](../../plugins/api/prop-api.md) - Property binding
