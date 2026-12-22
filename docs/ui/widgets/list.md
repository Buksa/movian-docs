# List Widgets

List widgets provide scrollable containers for displaying collections of items. They support focus-aware scrolling and clipped rendering; performance was not measured here.

## Overview

Movian provides two list widget types for different scroll directions:

- **list_y** - Vertical scrolling list
- **list_x** - Horizontal scrolling list

**Source Reference:** `glw_list_layout_y`, `glw_list_layout_x`, `glw_list_y_render_one`, and `glw_scroll_layout`

## Widget Types

### list_y

Vertical scrolling list that arranges items top to bottom.

**Properties:**
- **spacing**: Gap between list items (pixels)
- **padding**: Internal padding [left, top, right, bottom]
- **scrollThresholdTop**: Top scroll trigger distance
- **scrollThresholdBottom**: Bottom scroll trigger distance
- **clipAlpha**: Alpha fade for clipped items
- **clipBlur**: Blur amount for clipped items

**Example:**
```view
widget(list_y, {
  spacing: 10;
  scrollThresholdTop: 100;
  scrollThresholdBottom: 100;
  widget(label, { caption: "Item 1"; focusable: true; });
  widget(label, { caption: "Item 2"; focusable: true; });
  widget(label, { caption: "Item 3"; focusable: true; });
});
```

**Source:** `glw_list_y`, `glw_list_layout_y`

### list_x

Horizontal scrolling list that arranges items left to right.

**Properties:**
- Same as list_y
- Scrolls horizontally instead of vertically

**Example:**
```view
widget(list_x, {
  spacing: 15;
  widget(image, { source: "skin://thumb1.jpg"; width: 200; height: 150; });
  widget(image, { source: "skin://thumb2.jpg"; width: 200; height: 150; });
  widget(image, { source: "skin://thumb3.jpg"; width: 200; height: 150; });
});
```

**Source:** `glw_list_x`, `glw_list_layout_x`

## Common Properties

### spacing

Controls the gap between list items.

```view
widget(list_y, {
  spacing: 20; // 20 pixel gap between items
});
```

**Type:** Integer (pixels)  
**Default:** 0  
**Effect:** Adds space between consecutive items

**Source:** `glw_list_set_int`

### padding

Internal padding around the list content area.

```view
widget(list_y, {
  padding: [10, 20, 10, 20]; // left, top, right, bottom
});
```

**Type:** Four integers [left, top, right, bottom]  
**Default:** [0, 0, 0, 0]  
**Effect:** Offsets list content from edges

**Source:** `glw_list_set_int16_4`

## Scrolling Properties

### scrollThresholdTop

Distance from the top edge of `list_y` or the left edge of `list_x` where scrolling begins.

```view
widget(list_y, {
  scrollThresholdTop: 150; // Scroll starts 150 px from the top
});
```

**Type:** Integer (pixels)  
**Default:** 0  
**Behavior:** Focused item scrolls when reaching threshold

**Source:** `glw_scroll_set_int_attributes`, `glw_list_layout_y`, `glw_list_layout_x`

### scrollThresholdBottom

Distance from the bottom edge of `list_y` or the right edge of `list_x` where scrolling begins.

```view
widget(list_y, {
  scrollThresholdBottom: 150; // Scroll starts 150 px from the bottom
});
```

**Type:** Integer (pixels)  
**Default:** 0  
**Behavior:** Prevents focused item from reaching edge

**Source:** `glw_scroll_set_int_attributes`, `glw_list_layout_y`, `glw_list_layout_x`

### clipAlpha

Alpha fade amount for items being clipped at edges.

```view
widget(list_y, {
  clipAlpha: 0.5; // Edge effect not runtime-verified
});
```

**Type:** Float; the numeric effect and default are not runtime-verified.

**Source:** `glw_scroll_set_float_attributes`, `glw_clip_enable`

### clipBlur

Blur amount for items being clipped at edges.

```view
widget(list_y, {
  clipBlur: 0.8; // Edge effect not runtime-verified
});
```

**Type:** Float; the numeric effect and default are not runtime-verified.

**Source:** `glw_scroll_set_float_attributes`, `glw_clip_enable`

## Scroll Behavior

### Automatic Scrolling

Lists automatically scroll to keep focused items visible:

```view
widget(list_y, {
  scrollThresholdTop: 100;
  scrollThresholdBottom: 100;
});
```

**Behavior:**
1. User navigates to an item.
2. If it is outside the threshold, the list scrolls.
3. The scroll position follows the new target; visual timing was not runtime-tested.
4. The item remains within the configured thresholds.

**Source:** `glw_list_layout_y`, `glw_scroll_layout`

### Scroll Position

Lists maintain scroll position state:
- `target_pos` - Target scroll position
- `filtered_pos` - Smoothed current position
- `rounded_pos` - Pixel-aligned position

**Interpolation:** The implementation stores filtered and rounded positions; visual smoothness was not runtime-tested.

**Source:** `glw_scroll_layout`

### Page Size

Lists track visible page size for scrolling:

```view
widget(list_y, {
  // Page size follows the available list height.
});
```

**Calculation:** Determined from widget size<br>
**Usage:** Controls scroll distance

**Source:** `glw_list_layout_y`, `glw_scroll_layout`

## Focus Management

### Focus Suggestion

Lists suggest focus to appropriate items:

```view
widget(list_y, {
  widget(label, { caption: "First"; focusable: true; });
  widget(label, { caption: "Second"; focusable: true; });
});
```

The list has a suggest-focus callback; exact focus-selection rules were not tested here.

**Source:** `glw_list_suggest_focus`, `glw_scroll_suggest_focus`

### Floating Focus

`floatingFocus` is not a view attribute. Scrollable widgets accept `chaseFocus`, but its behavior was not runtime-tested here.

```view
widget(list_y, {
  chaseFocus: true;
});
```

**Source:** `glw_scroll_set_int_attributes`

## Event Handling

### Navigation Events

Lists handle directional navigation:

**list_y:**
- Up/Down
- Page Up/Page Down
- Top/Bottom actions

**list_x:**
- Left/Right

**Source:** `glw_navigate_vertical`, `glw_navigate_horizontal`

### Scroll Events

Lists respond to focus navigation and pointer/scroll events; there is no JavaScript `list.scroll()` API.

**Source:** `glw_scroll_handle_scroll`, `glw_scroll_handle_pointer_event`

### Pointer Events

Lists support touch/mouse scrolling:

- Touch/pointer scrolling
- Mouse wheel scrolling
- Momentum scrolling

**Source:** `glw_scroll_handle_pointer_event`, `glw_scroll_handle_scroll`

## Performance Optimization

### Lazy Rendering

Lists only render visible items:

```view
widget(list_y, {
  // Off-screen rows are not drawn.
});
```

**Behavior:**
- Items outside the viewport are marked clipped
- Clipped items are not drawn; rendering performance was not measured

**Source:** `glw_list_y_render_one`, `glw_list_render_y`

### Clipping

Items outside visible area are marked as clipped:

```view
widget(list_y, {
  // Off-screen items are not drawn.
});
```

**Flag:** `GLW_CLIPPED` set on invisible items  
**Effect:** Clipped items are not drawn; layout skipping is not claimed.

**Source:** `glw_list_y_render_one`

## Layout Algorithm

### Item Positioning

1. **Measure Items**: Determine each item's size.
2. **Calculate Positions**: Compute item positions based on scroll.
3. **Apply Scroll Offset**: Offset items by scroll position.
4. **Clip Detection**: Mark items outside the viewport.
5. **Render Visible**: Render only visible items.

**Source:** `glw_list_layout_y`, `glw_list_render_y`

### Size Constraints

Items can have fixed or flexible sizes:

```view
widget(list_y, {
  widget(label, { caption: "Fixed"; height: 100; });
  widget(label, { caption: "Flexible"; });
});
```

**Behavior:**
- Items with height constraints use those dimensions
- Items without height constraints use the list's default sizing
- The list positions items using their available constraints

**Source:** `glw_list_layout_y`, `glw_list_layout_x`

## Common Patterns

### Simple Vertical List

```view
widget(list_y, {
  spacing: 5;
  padding: [10, 10, 10, 10];
  widget(label, { caption: "Item 1"; focusable: true; });
  widget(label, { caption: "Item 2"; focusable: true; });
  widget(label, { caption: "Item 3"; focusable: true; });
});
```

### Scrollable Menu

```view
widget(list_y, {
  scrollThresholdTop: 50;
  scrollThresholdBottom: 50;
  clipAlpha: 0.3; // Edge effect not runtime-verified
  widget(container_x, {
    focusable: true;
    height: 60;
    onEvent(activate, navOpen("page:home"));
    widget(icon, { source: "skin://icon1.png"; });
    widget(label, { caption: "Menu Item 1"; });
  });
  widget(container_x, {
    focusable: true;
    height: 60;
    onEvent(activate, navOpen("page:home"));
    widget(icon, { source: "skin://icon2.png"; });
    widget(label, { caption: "Menu Item 2"; });
  });
});
```

### Horizontal Thumbnail Strip

```view
widget(list_x, {
  spacing: 10;
  scrollThresholdTop: 100; // Left edge
  scrollThresholdBottom: 100; // Right edge
  widget(image, { source: "skin://thumb1.jpg"; width: 200; height: 150; });
  widget(image, { source: "skin://thumb2.jpg"; width: 200; height: 150; });
  widget(image, { source: "skin://thumb3.jpg"; width: 200; height: 150; });
});
```

### Dynamic Content List

```view
widget(list_y, {
  id: "contentList";
  cloner($self.model.nodes, container_y, {
    focusable: true;
    widget(label, { caption: $self.metadata.title; });
    widget(label, { caption: $self.metadata.description; });
  });
});
```

### Fading Edge List

```view
widget(list_y, {
  clipAlpha: 0.5;
  clipBlur: 0.7;
  scrollThresholdTop: 100;
  scrollThresholdBottom: 100;
  // Visual edge effects are not runtime-verified.
});
```

## Advanced Features

### Bottom Gravity

Lists can anchor to bottom:

```view
widget(list_y, {
  bottomGravity: true;
  // Use for content anchored at the bottom.
});
```

**Use Case:** Chat messages, logs  
**Behavior:** Enables bottom gravity and bottom anchoring.

**Source:** `glw_scroll_set_int_attributes`, `glw_scroll_layout`

### Kinetic Scrolling

Touch scrolling with momentum:

```view
widget(list_y, {
  // Pointer/touch scrolling is handled by the list.
});
```

**Behavior:**
- Drag/pointer input can scroll the list
- Scroll motion has momentum
- Boundary bounce behavior is not verified

**Source:** `glw_scroll_handle_pointer_event`, `glw_scroll_layout`

### Pagination

Lists support pagination for large datasets:

```view
widget(list_y, {
  cloner($self.model.nodes, container_y, {
    widget(label, { caption: $self.metadata.title; });
  });
});
```

`cloner` asks the model for more items when the user approaches the end.

**Source:** `cloner_pagination_check`

## Troubleshooting

### Items Not Scrolling

- Check scrollThreshold values
- Verify items are focusable
- Ensure list has size constraints
- Check if items exceed list size

### Jerky Scrolling

- Reduce number of visible items
- Simplify item layouts
- Check rendering performance
- Verify scroll interpolation

### Focus Issues

- Ensure items are focusable
- Check focus suggestion logic
- Verify navigation events
- Test with keyboard/remote

### Clipping Problems

- Adjust clipAlpha/clipBlur values
- Check scroll thresholds
- Verify item sizes
- Test with different content

## See Also

- [Container Widgets](container.md) - Basic layout containers
- [Grid Layouts](grid.md) - Grid-based layouts
- [Scroll System](../glw-architecture.md#rendering-pipeline) - Scrolling internals
- [Focus Management](../glw-architecture.md#focus-management) - Focus system
- [View File Syntax](../view-files/syntax-reference.md) - Complete syntax reference
