# View File Properties Reference

Common view attributes in Movian view files.

## Overview

This page lists commonly used view attributes and expression functions, organized by category.

## Layout Properties

### Sizing

```view
widget(container_x, {
    width: 10em;              // Fixed width
    height: 5em;              // Fixed height
});

widget(label, {
    maxWidth: 20em;           // Maximum text width
    caption: "A label with a maximum width";
});
```

### Spacing

```view
widget(container_x, {
    padding: [1em, 0.5em];              // [left+right, top+bottom]
});
widget(container_x, {
    padding: [1em, 0.5em, 0.5em, 1em];  // [left, top, right, bottom]
});
widget(container_x, {
    spacing: 0.5em;                     // Space between children
    margin: [0, 1em];                   // [left+right, top+bottom]
});
```

### Alignment

```view
widget(container_x, {
    align: left;              // center, left, right, top, bottom, topLeft, topRight, bottomLeft, bottomRight, justified
    
    // Container-specific
    homogenous: true;         // Equal size children
    filterConstraintX: true;  // Ignore this widget's width constraint
    filterConstraintY: true;  // Ignore this widget's height constraint
});
```

## Visual Properties

### Colors

```view
widget(quad, { color: "#FF0000"; }); // Hex color
widget(quad, { color: 1; });         // White (0-1 scale)
widget(quad, {
    color: [1, 0, 0]; // RGB
    alpha: 0.5;       // Separate opacity
});
widget(quad, { color: $ui.color1; }); // Skin-provided color
```

### Opacity

```view
widget(container_x, { alpha: 1.0; }); // Fully opaque
widget(container_x, { alpha: 0.5; }); // Semi-transparent
widget(container_x, { alpha: 0.0; }); // Fully transparent
widget(container_x, {
    alpha: iir($view.condition, 4.0); // Animated opacity
});
```

### Effects

```view
widget(container_x, {
    blur: 0.5;                // Blur amount, range 0-1
    fhpSpill: true;           // This child shares its parent's focus/hover/pressed state
});

widget(image, {
    saturation: 0.5;          // Wash toward white: 0 = unchanged, 1 = white
    additive: true;           // Additive blending
});
```

## Interaction Properties

### Focus and Input

```view
widget(container_x, {
    clickable: true;          // Can be clicked
    navFocusable: true;       // Keyboard navigation
    focusOnClick: true;       // Focus when clicked
    focusable: $ui.pointerVisible;  // Conditional focus
});
```

### Events

```view
widget(container_x, {
    onEvent(activate, navOpen($self.url));

    onEvent(itemMenu, eventWithProp("defaultInfo", $self));
    
    onEvent(back, {
        $clone.osdpage = 0;
    }, $clone.osdpage);  // Conditional event
});
```

## Text Properties

### Text Content

```view
widget(label, { caption: "Text content"; });
widget(label, { caption: $self.title; }); // Variable binding
widget(label, {
    caption: fmt("Count: %d", $view.count); // Formatted text
});
```

### Text Styling

```view
widget(label, {
    size: 1.5em;              // Font size
    bold: true;               // Bold text
    italic: true;             // Italic text
    color: "#FFFFFF";         // Text color
    shadow: true;             // Text shadow
    outline: true;            // Text outline
    align: center;            // Text alignment
    maxlines: 2;              // Maximum lines
    ellipsize: true;          // Add ellipsis
});
```

## Image Properties

### Image Source

```view
widget(image, { source: "skin://icons/ic_search_48px.svg"; });
widget(image, { source: $self.icon; });
widget(image, {
    source: select($view.condition, "skin://icons/ic_search_48px.svg", "");
});
```

### Image Sizing

```view
widget(image, {
    width: 10em;
    height: 10em;
    aspectConstraint: true;   // Widget takes the image's proportions
});
```

## Animation Properties

### Transitions

```view
widget(loader, {
    time: 0.3;                // Transition duration (seconds)
    effect: blend;            // blend, flipHorizontal, flipVertical, slideHorizontal, slideVertical
    noInitialTransform: true; // Skip initial animation
});
```

### Interpolation

```view
widget(container_x, {
    alpha: iir($view.value, 4.0); // Smooth interpolation
    // iir(value, speed, spring): higher speed is slower; spring jumps up and eases down.
});
```

## List and Grid Properties

### List Configuration

```view
widget(list_y, {
    id: "mylist";
    spacing: 0.5em;
    navWrap: true;            // Wrap navigation
    scrollThresholdTop: 2em;  // Pixel threshold from top
    scrollThresholdBottom: 2em; // Pixel threshold from bottom
    
    // Cloner for dynamic content
    cloner($self.items, container_y, {
        widget(label, {
            caption: $self.title;
        });
    });
});
```

### Grid Configuration

```view
widget(array, {
    childTilesX: 4;            // Number of columns
    Xspacing: 1em;             // Horizontal gap
    Yspacing: 1em;             // Vertical gap
});
```

## Conditional Properties

### Visibility

```view
widget(container_x, { hidden: false; }); // Visible
widget(container_x, { hidden: true; });  // Hidden
widget(container_x, { hidden: !$view.condition; }); // Conditional visibility
widget(container_x, {
    hidden: iir($view.value, 8.0) < 0.01; // Animated visibility
});
```

### Conditional Rendering

```view
widget(loader, {
    autohide: true;           // Auto-hide when source is empty
    source: select($view.condition, "video.view", "");
});
widget(loader, {
    source: translate($self.type, "",
                      "video", "video.view",
                      "audio", "audio.view");
});
```

## Advanced Properties

### Z-Order

```view
widget(container_z, {
    // Children stacked by order
    // Later children appear on top
});
```

### Clipping

```view
widget(list_y, {
    clipOffsetTop: 1em;       // Scroll clipping offsets
    clipOffsetBottom: 1em;
    widget(label, { caption: $self.title; });
});
```

### Transformation

```view
widget(displacement, {
    scaling: [1.2, 1.2, 1];   // Scale factors [x, y, z]
    translation: [10, 20, 0]; // Position offset
    rotation: [45, 0, 0, 1];  // [angle, x, y, z]
});
```

## Style Properties

### Style Application

```view
// Define style
style(MyStyle, {
    color: "#FF0000";
    size: 1.5em;
});

// Apply style
widget(label, {
    style: "MyStyle";          // Style names are quoted here.
});
```

## Binding Properties

### Property Binding

```view
widget(container_x, {
    widget(list_y, {
        id: "mylist";
        widget(label, { caption: $self.title; });
    });
    widget(slider_y, {
        bind("mylist");
        focusable: canScroll();
        alpha: iir(canScroll(), 16.0);
        widget(quad, { color: [1, 1, 1]; }); // Slider handle
    });
});
```

## Special Properties

### ID Assignment

```view
widget(container_x, {
    id: "mywidget";           // Unique identifier
});

// Reference by ID
focus("mywidget");
```

### Debug Properties

```view
widget(container_x, {
    debug: true;              // Enable wireframe and subscription debug
});
```

## Property Expressions

### Variables

```text
// Global variables
$ui.color1                    // Skin-provided color value
$nav.canGoBack               // Navigation state
$core.audio.mastervolume     // System state
$self.title                  // Item data
$clone.variable              // Scratch property local to this clone
$parent.property             // `$self` scope of the view containing the cloner
```

### Functions

```text
// Conditional
select($view.condition, "yes", "no")
translate(value, default, key1, val1, key2, val2, ...)

// Animation
iir(value, speed, spring) // Higher speed approaches the target more slowly; spring jumps up, then eases down.
changed(value, seconds, ignoreFirst) // 1 for `seconds` after a change; ignoreFirst suppresses the first change

// State
isHovered()
isNavFocused()
isFocused()
canScroll()

// Math
clamp(value, min, max)
fmt(format, ...)

// Rendering
getLayer()
```

### Operators

```text
// Arithmetic
alpha: 0.1 * isHovered() + 0.2 * isNavFocused()
width: $ui.width / 2

// Logical
hidden: !$nav.canGoBack
focusable: $ui.pointerVisible || $ui.touch

// Comparison
hidden: $view.value > 10
alpha: $view.count == 0 ? 0 : 1
```

`additive` switches image drawing to additive blending; `shadow` applies to images and text, and `outline` to text only. Their pixel appearance is not runtime-verified.

## See Also

- [Syntax Reference](syntax-reference.md) - View file syntax
- [Elements Reference](elements-reference.md) - Widget types
- [Expressions](expressions.md) - Expression system
- [Widget Reference](widget-reference.md) - Widget documentation
