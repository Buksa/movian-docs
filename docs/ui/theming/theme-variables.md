# Theme Variables and Customization System

## Overview

Movian's theme system uses a combination of global variables, style definitions, and preprocessor macros to create customizable and consistent user interfaces. This document explains how theme variables work, how to define and use them, and best practices for creating flexible, customizable themes.

## Variable System

### Variable Scopes

Movian uses a hierarchical variable system with different scopes:

1. **Core Variables** (`$core.*`): Provided by Movian; treat as read-only unless documented otherwise
2. **UI Variables** (`$ui.*`): Skin-defined, application-wide properties
3. **View Variables** (`$view.*`): Properties local to the loaded view instance
4. **Clone Variables** (`$clone.*`): State associated with the current cloner item
5. **Self Variables** (`$self.*`): The current page or cloner item's data model, not the widget
6. **Parent Variables** (`$parent.*`): The originating parent item
7. **Argument Variables** (`$args.*`): Arguments passed to the loaded view
8. **Parent View Variables** (`$parentview.*`): Properties of the parent view
9. **Navigation Variables** (`$nav.*`): Navigation state

### Variable Declaration

Variables are declared using the `$` prefix and assigned with `=` or `:=`:

```view
// Simple assignment
$ui.color1 = "#4192ff";

// Computed assignment
$ui.xmargin = select($ui.aspect > 1, $ui.width / 100, 0.2em);

// Recomputed when the referenced properties change
$ui.orientation = select($ui.aspect > 1, "landscape", "portrait");
```

**Assignment Operators**:
- `=`: Assign a value; expressions are re-evaluated when their referenced properties change.
- `:=`: Link the left property to the property reference on the right; for example, inside an event handler: `$clone.itemData := currentEvent("prop");`.
- `?=`: Assign only when the right side is not void.
- `<-`: Link one property to another.
- `delta(prop, amount)`: Add `amount` to `prop`; if the amount changes, the previous amount is removed before the new one is added.

## Global UI Variables

### Standard UI Variables

These are commonly defined variables in Movian skins:

#### Display and Layout

```view
// Aspect ratio and orientation
$ui.aspect                    // Screen aspect ratio (width/height)
$ui.width                     // Screen width in pixels
$ui.height                    // Screen height in pixels
$ui.orientation               // "landscape" or "portrait"

// Margins and spacing
$ui.xmargin                   // Horizontal margin
$ui.sizeOffset                // Size adjustment offset

// Layout dimensions
$ui.universeBottomHeight      // Flat skin's bottom UI height
$ui.playdeckheight            // mono skin only; Flat uses $ui.universeBottomHeight
```

#### Visual State

```view
// Visibility flags
$ui.pointerVisible            // Mouse pointer is visible
$ui.touch                     // Touch interface is active
$ui.showTopIcons              // Show top bar icons
$ui.screensaverActive         // Screensaver is active

// UI state
$ui.logwindow                 // Log window is visible
$ui.sysinfo                   // System info is visible
$ui.mediainfo                 // Media info is visible
$ui.osk.show                  // On-screen keyboard is visible
```

#### Theme Colors

```view
// Primary colors
$ui.color1 = "#4192ff";       // Primary accent color
$ui.color2 = "#306cbe";       // Secondary accent color
$ui.color3 = "#c2ddff";       // Tertiary accent color

// Old skin only; Flat reads $core.glw.background in background.view.
$ui.background = "skin://graphics/background.jpg";
```

#### Fonts

```view
// Old skin only
$ui.monofont = "dataroot://res/fonts/UbuntuMono-Regular.ttf";

// Flat skin: core font values may be void, so provide a skin fallback.
$ui.condensedfont = $core.fonts.condensed ?? "skin://fonts/RobotoCondensed-Bold.ttf";
```

**Source**: the built-in Flat skin's `universe.view` defines colors; the Old skin's `universe.view` defines its background and font variables.

### System-Provided Variables

These values are provided by Movian. Treat them as read-only unless the API documents them as writable. The default values of `$core.fonts.main` and `$core.fonts.condensed` may be void; provide a fallback when using them.

#### Core System

```view
$core.clock.localtimeofday    // Current time string
$core.glw.views.standard.*    // Standard view definitions
$core.fonts.main              // Default main font
$core.fonts.condensed         // Default condensed font
```

#### Navigation

```view
$nav.currentpage              // Current page object
$nav.pages                    // Page stack
$nav.canGoBack                // Can navigate back
```

#### Media

```view
$core.media.current.type      // Current media type ("tracks", "radio", etc.)
$core.audio.mastervolume      // Master volume level (dB)
$core.audio.mastermute        // Audio is muted
```

#### Notifications and Popups

```view
$core.notifications.nodes     // Active notifications
$core.popups                  // Active popup dialogs
$core.news                    // News items
```

#### Clipboard

```view
$core.clipboard.copyprogress  // File copy progress
$core.clipboard.pasteToModel  // Paste operation target
```

## Computed Variables

### Reactive Expressions

Variables can be computed from other variables using expressions:

```view
// Conditional based on aspect ratio
$ui.xmargin = select($ui.aspect > 1, $ui.width / 100, 0.2em);

// Boolean combination
$ui.showTopIcons = $ui.pointerVisible || $ui.touch;

// Orientation detection
$ui.orientation = select($ui.aspect > 1, "landscape", "portrait");
```

### Delta Variables

The `delta()` function creates variables that track changes:

```view
// Disable screensaver when remote controlled
delta($ui.disableScreensaver, $core.stpp.remoteControlled);

// Track height changes
delta($ui.universeBottomHeight, getHeight());
```

### IIR Filtering

The `iir()` function creates smoothly animated transitions:

```view
// Smooth fade based on the current layer number
alpha: 1 - iir(clamp(getLayer(), 0, 1), 4) * 0.9;

// Smooth visibility transition
alpha: iir($ui.screensaverActive, 8);

// Smooth focus state
color: 0.5 + iir(isHovered(), 4);
```

**Parameters**: `iir(value, speed, [spring])`
- `value`: Target value
- `speed`: Interpolation divisor (higher = slower)
- `spring`: When true, increases apply immediately and decreases are smoothed

## Style System

### Style Definitions

Styles are named sets of properties that can be applied to widgets:

```view
style(Heading, {
  size: 1.5em;
});
widget(label, {
  style: "Heading";
  caption: "Title";
});
```

!!! warning "Nested dynamic styles can crash Movian ([issue #301](https://github.com/Buksa/movian/issues/301))"
    A style that inherits another dynamic style with `style:` while adding its own dynamic property can crash Movian during loading. Write the inherited dynamic value directly in the second style instead.

    **Crashes**:
    ```view
    style(N, { color: select(isNavFocused(), 1, 0.8); });
    style(A, { style: "N"; size: $ui.size; });
    widget(quad, { color: [1, 0, 0]; });
    ```

    **Works**:
    ```view
    style(N, { color: select(isNavFocused(), 1, 0.8); });
    style(A, { color: select(isNavFocused(), 1, 0.8); size: $ui.size; });
    widget(quad, { color: [1, 0, 0]; });
    ```

### Common Style Patterns

#### List Item Styles

```view
style(ListItemOuter, {
  height: 2em;
});

style(ListItem, {
  margin: [$ui.xmargin, 0, 0.5em, 0];
  spacing: $ui.xmargin;
});

style(ListItemIcon, {
  size: 1.5em;
  width: 3.5em;
  align: center;
  margin: [0, 1, 0, 1];
});

style(ListItemLabel, {
  // color: iir(!isNavFocused(), 4);
});

style(ListItemLabelDimmed, {
  color: 0.7;
});
```

**Source**: the built-in Flat skin's `styles/style_list.view`.

#### Grid Item Styles

```view
style(GridItem, {
  width: 12em;
  height: 18em;
});

style(GridItemHighlight, {
  alpha: 0.1 * isHovered() + 0.2 * iir(isNavFocused(), 4, true);
});
```

#### Text Styles

```view
style(NavSelectedText, {
  color: select(isNavFocused(), 1, 0.8);
});

style(NavSelectedTextSecondary, {
  color: select(isNavFocused(), 0.9, 0.7);
});
```

**Source**: the built-in Flat skin's `universe.view` defines these styles.

#### Container Styles

```view
style(PageContainer, {
  alpha: 1 - iir(clamp(getLayer(), 0, 1), 4) * 0.9;
});

style(sidebarBackdrop, {
  color: 0;
  alpha: 0.3;
});
```

### Applying Styles

Styles are applied using the `style` attribute. Multiple names are passed as a vector:

```view
widget(container_x, {
  style: ["ListItemOuter", "ListItem"];
});
```

## Preprocessor Macros

### Macro Definition

Macros are defined using `#define` and can accept parameters:

```view
#define SetCaption(TEXT) {
  widget(label, {
    caption: TEXT;
  });
}
```

### Common Macro Patterns

#### Visual Effect Macros

```view
#define ListItemBevel() {
  widget(container_y, {
    filterConstraintY: true;
    filterConstraintX: true;
    widget(quad, {
      height: 1;
      alpha: 0.15;
    });
    space(1);
    widget(quad, {
      height: 1;
      color: 0;
      alpha: 0.15;
    });
  });
}

#define GridItemHighlight() {
  widget(quad, {
    fhpSpill: true;
    additive: true;
    alpha: 0.1 * isHovered() + 0.2 * iir(isNavFocused(), 4, true);
  });
}
```

**Source**: the built-in Flat skin's `theme.view`.

#### Layout Component Macros

```view
#define PageHeader(TITLE) {
  widget(container_z, {
    height: 3em;
    zoffset: 10;
    widget(quad, {
      color: 0;
      alpha: 0.2;
    });
    widget(label, {
      padding: [3em, 0];
      align: center;
      caption: TITLE;
      size: 1.5em;
    });
    widget(container_x, {
      hidden: !$nav.canGoBack;
      BackButton();
      space(1);
    });
  });
}
```

**Source**: the built-in Flat skin's `theme.view`.

#### Interactive Element Macros

```view
#define BackButton(ENABLED=true, EVENT=event("back")) {
  widget(container_y, {
    align: center;
    width: 4em;
    clickable: $ui.pointerVisible || ($ui.touch && ENABLED);
    alpha: iir($ui.pointerVisible || ($ui.touch && ENABLED), 4);
    onEvent(activate, EVENT);
    navFocusable: false;
    widget(icon, {
      color: 0.5 + iir(isHovered(), 4);
      size: 2em;
      source: "skin://icons/ic_chevron_left_48px.svg";
    });
  });
}
```

**Source**: the built-in Flat skin's `theme.view`.

#### Scrollbar Macro

```view
#define ScrollBar(TARGET, TOP_PAD = 0, BOTTOM_PAD = 0) {
  widget(container_x, {
    filterConstraintX: true;
    filterConstraintY: true;
    padding: [0, TOP_PAD, 0, BOTTOM_PAD];
    space(1);
    widget(slider_y, {
      id: "scrollbar";
      bind(TARGET);
      width: 0.6em;
      focusable: canScroll();
      alpha: iir(canScroll(), 16);
      widget(container_x, {
        padding: [0.2em, 0, 0.2em, 0];
        widget(quad, {
          alpha: 0.6 + isHovered();
        });
      });
    });
  });
}
```

**Source**: the built-in Flat skin's `theme.view`.

### Using Macros

Macros are invoked by name with parameters:

```view
// In a view file
#import "skin://theme.view"

widget(container_z, {
  PageHeader($self.model.metadata.title);
  
  // Content
  
  ScrollBar("main", 3em, 0);
});
```

## Color System

### Color Formats

Colors can be specified in multiple formats:

```view
// Hex color
color: "#4192ff";

// RGB array (0-1 range)
color: [1.0, 0.5, 0.5];

// Grayscale (0-1 range)
color: 0.7;

// Named colors are not supported.
```

### Color Properties

```view
// Widget color
widget(quad, {
  color: $ui.color1;
});

// Text color
widget(label, {
  color: select(isNavFocused(), 1, 0.8);
});

// Icon color
widget(icon, {
  color: 0.5 + iir(isHovered(), 4);
});
```

### Gradient Colors

Some widgets support gradient colors:

```view
widget(bar, {
  color1: $ui.color1;
  color2: $ui.color2;
  fill: 0.5;
});
```

### Alpha/Transparency

```view
// Widget alpha
alpha: 0.8;

// Conditional alpha
alpha: iir(isNavFocused(), 8);

// Computed alpha
alpha: 0.1 * isHovered() + 0.2 * isNavFocused();

// Only image-like widgets support alphaSelf
widget(image, {
  alphaSelf: 0.5;
});
```

## Font System

### Setting Default Font

```view
setDefaultFont("skin://fonts/RobotoCondensed-Regular.ttf");
```

### Font Properties

```view
widget(label, {
  font: "skin://fonts/RobotoCondensed-Bold.ttf";
  size: 1.5em;
  caption: "Text";
});
```

### Font Variables

```view
// Old skin only
$ui.monofont = "dataroot://res/fonts/UbuntuMono-Regular.ttf";

// Flat fallback font
$ui.condensedfont = $core.fonts.condensed ?? "skin://fonts/RobotoCondensed-Bold.ttf";

// Use in styles
style(playdeckText, {
  font: "skin://fonts/RobotoCondensed-Regular.ttf";
});
```

## Responsive Design

### Orientation Detection

```view
$ui.orientation = select($ui.aspect > 1, "landscape", "portrait");

widget(loader, {
  source: "playdecks/" + $ui.orientation + "/tracks.view";
});
```

### Conditional Layouts

```view
// Different margins for landscape vs portrait
$ui.xmargin = select($ui.aspect > 1, $ui.width / 100, 0.2em);

// Show/hide elements based on screen size
hidden: $ui.width < 800;
```

### Device-Specific Variables

```view
// Touch vs pointer interface
$ui.showTopIcons = $ui.pointerVisible || $ui.touch;

// Adjust for TV overscan
widget(underscan, {
  // Content that respects TV safe area
});
```

## Animation and Transitions

### IIR Smoothing

Performance impact from IIR expressions has not been measured here.

```view
// Smooth fade in/out
alpha: iir(isNavFocused(), 8);

// Smooth color transition
color: iir(isNavFocused(), 4);

// Expansion belongs to expander widgets
widget(expander_y, {
  expansion: iir(isNavFocused(), 6);
  widget(label, { caption: "Expandable"; });
});
```

### Time-Based Animations

```view
// Sine wave animation
color: sinewave(1) * 0.25 + 0.75;

// Rotate an icon using the monotonic clock
widget(icon, {
  source: "skin://icons/ic_refresh_48px.svg";
  angle: monotime() * 360;
});
```

### Transition Effects

This example initializes a skin-defined flag before using it:

```view
$ui.showOverlay = false;

widget(loader, {
  time: 0.3;
  effect: blend;
  source: select($ui.showOverlay, "skin://popups/message.view", "");
});
```

## Theme Customization Patterns

### Color Scheme Customization

```view
// Define color palette
$ui.color1 = "#4192ff";  // Primary
$ui.color2 = "#306cbe";  // Secondary
$ui.color3 = "#c2ddff";  // Accent

// Use throughout skin
widget(bar, {
  color1: $ui.color1;
  color2: $ui.color2;
});

widget(border, {
  color: $ui.color3;
});
```

### Size and Spacing Customization

```view
// Define size variables
$ui.itemHeight = 2em;
$ui.itemSpacing = 0.5em;
$ui.iconSize = 1.5em;

// Use in styles
style(ListItem, {
  height: $ui.itemHeight;
  spacing: $ui.itemSpacing;
});
```

### Font Customization

```view
// Define font variables
$ui.fontRegular = "skin://fonts/RobotoCondensed-Regular.ttf";
$ui.fontBold = "skin://fonts/RobotoCondensed-Bold.ttf";
$ui.fontLight = "skin://fonts/RobotoCondensed-Light.ttf";

// Set default
setDefaultFont($ui.fontRegular);

// Use in specific contexts
style(HeaderText, {
  font: $ui.fontBold;
  size: 1.5em;
});
```

## Best Practices

### Variable Naming

1. **Use Descriptive Names**: `$ui.primaryColor` instead of `$ui.c1`
2. **Follow Conventions**: Use existing prefixes (`$ui.*`, `$view.*`, etc.)
3. **Group Related Variables**: `$ui.color1`, `$ui.color2`, `$ui.color3`
4. **Document Purpose**: Add comments for non-obvious variables

### Performance

1. **Limit Continuously Changing Expressions**: Keep expressions using `monotime()` or `sinewave()` to a minimum
2. **Cache Computed Values**: Store expensive calculations in variables
3. **Use IIR for desired smoothing**: The performance impact has not been measured here.
4. **Avoid Deep Nesting**: Keep expression complexity reasonable

### Maintainability

1. **Centralize Theme Variables**: Define all theme variables in one place
2. **Use Macros for Repetition**: Extract common patterns into macros
3. **Create Style Libraries**: Define reusable styles
4. **Document Customization Points**: Mark which variables are meant to be customized

### Consistency

1. **Use Variables for Colors**: Don't hardcode colors throughout the skin
2. **Standardize Spacing**: Use consistent margin and padding variables
3. **Unify Fonts**: Use font variables instead of direct paths
4. **Apply Styles Consistently**: Use the same styles for similar elements

## Example: Complete Theme Configuration

```view
// universe.view - Theme configuration

// Set default font
setDefaultFont("skin://fonts/RobotoCondensed-Regular.ttf");

// Layout variables
$ui.sizeOffset = 4;
$ui.xmargin = select($ui.aspect > 1, $ui.width / 100, 0.2em);
$ui.orientation = select($ui.aspect > 1, "landscape", "portrait");

// Visibility variables
$ui.showTopIcons = $ui.pointerVisible || $ui.touch;
$ui.showAllPlaydeckButtons = 0;

// Color scheme
$ui.color1 = "#4192ff";  // Primary blue
$ui.color2 = "#306cbe";  // Darker blue
$ui.color3 = "#c2ddff";  // Light blue

// Screensaver control
delta($ui.disableScreensaver, $core.stpp.remoteControlled);

// Style definitions
style(PageContainer, {
  alpha: 1 - iir(clamp(getLayer(), 0, 1), 4) * 0.9;
});

style(NavSelectedText, {
  color: select(isNavFocused(), 1, 0.8);
});

style(NavSelectedTextSecondary, {
  color: select(isNavFocused(), 0.9, 0.7);
});
```

**Source**: the built-in Flat skin's `universe.view` begins with these variables and style declarations; the widget tree follows.

## Conclusion

Movian's theme variable and customization system provides powerful tools for creating flexible, maintainable, and visually consistent user interfaces. By understanding variables, styles, and macros, you can create themes that are both beautiful and easy to customize.

**Key Takeaways**:
- Variables enable dynamic, reactive UI behavior
- Styles provide consistent appearance across components
- Macros reduce code duplication and improve maintainability
- IIR filtering creates smooth animations and transitions
- Proper organization and naming improve theme maintainability
- Responsive design patterns adapt to different devices and orientations

**Next Steps**:
- Explore [Skin Structure and Organization](skin-structure.md)
- Learn about [Creating Custom Skins](creating-skins.md)
- Study [View File Syntax Reference](../view-files/syntax-reference.md)
- Review [Widget Reference](../widgets/container.md)
