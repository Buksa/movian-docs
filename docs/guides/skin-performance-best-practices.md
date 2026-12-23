# Skin Performance and Maintainability Best Practices

## Overview

Creating a high-performance, maintainable Movian skin requires careful attention to widget hierarchy, resource management, animation optimization, and code organization. This guide provides comprehensive best practices based on analysis of the official Movian flat skin and real-world skin development experience.

## Table of Contents

1. [Performance Optimization](#performance-optimization)
2. [Maintainability Principles](#maintainability-principles)
3. [Resource Management](#resource-management)
4. [Animation Best Practices](#animation-best-practices)
5. [Layout Optimization](#layout-optimization)
6. [Code Organization](#code-organization)
7. [Testing and Debugging](#testing-and-debugging)
8. [Common Pitfalls](#common-pitfalls)

---

## Performance Optimization

### Widget Hierarchy Optimization

**Minimize Nesting Depth**

Deep widget hierarchies require more layout work.

❌ **Bad Practice**:
```view
widget(container_z, {
  widget(container_y, {
    widget(container_x, {
      widget(container_z, {
        widget(container_y, {
          widget(label, {
            caption: "Hello";
          });
        });
      });
    });
  });
});
```

✅ **Good Practice**:
```view
widget(container_y, {
  widget(label, {
    caption: "Hello";
  });
});
```

**Impact**: Fewer nested widgets mean less layout work; the performance effect has not been measured here.

### Use filterConstraint Attributes

The `filterConstraintX` and `filterConstraintY` attributes tell a parent to ignore this widget's requested width or height, so a changing child request does not resize that parent.

✅ **Good Practice**:
```view
widget(container_x, {
  widget(label, {
    filterConstraintX: true;  // parent ignores this label's requested width
    caption: $self.dynamicText;
  });
  
  widget(icon, {
    width: 2em;  // Fixed width, no constraint needed
    source: "icon.svg";
  });
});
```

**When to Use**:
- Widgets whose changing requested size must not resize the parent

**Performance impact depends on the layout; it has not been measured here.**

### Lazy Loading with Conditional Rendering

Use conditional loaders to defer loading components until they are needed; the performance effect has not been measured here.

✅ **Good Practice**:
```view
// Load OSD only when visible
widget(loader, {
  autohide: true;
  source: select($clone.osdpage > 0, "skin://osd/osd_main.view", "");
});

// Load settings page only when requested
widget(loader, {
  autohide: true;
  source: translate($clone.osdpage, "",
                    2, "skin://osd/osd_settings_subs.view",
                    3, "skin://osd/osd_settings_audio.view");
});
```

**Benefits**:
- Noncritical views can be deferred until their source is selected
- The effect on load time and memory has not been measured here

### Optimize Cloner Usage

The `cloner()` function creates instances for each item in a collection. Keep its child view simple, especially for large lists.

❌ **Bad Practice**:
```view
cloner($self.model.nodes, container_z, {
  // Complex nested structure for each item
  widget(container_z, {
    widget(container_y, {
      widget(container_x, {
        // Many nested widgets
      });
    });
  });
});
```

✅ **Good Practice**:
```view
cloner($self.model.nodes, loader, {
  // Load item template from separate file
  source: "skin://items/list/default.view";
  time: 0.3;
  noInitialTransform: true;  // Do not apply the initial transform
});
```

**Performance Tips**:
- Use `loader` with external templates for complex items
- Use `noInitialTransform: true` only when the initial transform is not wanted; performance impact is not measured here
- Keep item templates simple and flat
- `hidden: !$self.enabled` hides disabled items after their clones are created

### Image and Icon Optimization

**Use Appropriate Image Formats**:
- **SVG**: Icons and simple graphics (scalable, small file size)
- **PNG**: Screenshots and complex images with transparency
- **JPEG**: Photos and backgrounds without transparency

**Optimize Image Loading**:
```view
widget(image, {
  source: $self.metadata.icon;
  // Specify dimensions to avoid layout recalculation
  width: 10em;
  height: 10em;
  // Use appropriate scaling
  aspectConstraint: true;
});
```

**Keep Shared Paths in One Place**:
```view
// Keep common icon paths in one place
$ui.iconPlay = "skin://icons/ic_play_arrow_48px.svg";
$ui.iconPause = "skin://icons/ic_pause_48px.svg";

widget(icon, {
  source: $ui.iconPlay;  // one place to change the icon path
});
```

### Reduce Alpha Blending

The performance cost of alpha blending has not been measured here. Avoid transparent overlays that are not needed by the design.

❌ **Bad Practice**:
```view
widget(container_z, {
  widget(quad, { alpha: 0.9; });
  widget(quad, { alpha: 0.8; });
  widget(quad, { alpha: 0.7; });
  widget(quad, { alpha: 0.6; });
  // Multiple transparent layers
});
```

✅ **Good Practice**:
```view
widget(container_z, {
  widget(quad, { alpha: 0.8; });  // Single background layer
  // Opaque content
});
```

---

## Maintainability Principles

### DRY Principle: Use Macros

Extract repeated patterns into reusable macros.

❌ **Bad Practice** (Repetition):
```view
// Repeated in multiple places
widget(container_z, {
  height: 2em;
  focusable: true;
  onEvent(activate, navOpen($self.url));
  
  widget(quad, {
    alpha: 0.1 * isHovered() + 0.2 * isNavFocused();
  });
  
  widget(container_x, {
    widget(icon, { source: $self.icon; });
    widget(label, { caption: $self.title; });
  });
});
```

✅ **Good Practice** (Macro):
```view
#import "skin://theme.view"

#define ListItem(ICON, CAPTION, EVENT) {
  widget(container_z, {
    height: 2em;
    focusable: true;
    onEvent(activate, EVENT);
    
    ListItemHighlight();
    
    widget(container_x, {
      widget(icon, { source: ICON; });
      widget(label, { caption: CAPTION; });
    });
  });
}

// Usage
ListItem($self.icon, $self.title, navOpen($self.url));
```

### Consistent Naming Conventions

Use clear, descriptive names that follow a consistent pattern.

✅ **Good Practice**:
```view
// Global UI variables
$ui.colorPrimary
$ui.colorSecondary
$ui.spacingNormal
$ui.fontSizeLarge

// Component IDs
"osd_main"
"osd_settings_subs"
"playdeck_video"

// Macro names (PascalCase)
ListItemHighlight()
PlaydeckButton()
ScrollBar()

// Existing flat-skin file names (snake_case)
osd_main.view
playdeck_include.view
style_sidebar.view
```

### Separation of Concerns

Organize code by function and keep configuration separate from implementation.

**File Structure**:
```
skin/
├── universe.view          # Entry point and global state
├── theme.view             # Macros and reusable components
├── pages/                 # Page implementations
│   ├── video.view
│   ├── directory.view
│   └── settings.view
├── osd/                   # OSD system
│   ├── osd_main.view
│   └── osd_settings_subs.view
├── playdecks/             # Media controls
│   └── playdeck_include.view
├── popups/                # Modal dialogs
│   ├── auth.view
│   └── message.view
└── components/            # Shared components
    ├── sidebar.view
    └── header.view
```

### Use Global Configuration

Centralize configuration in `universe.view` for easy customization.

✅ **Good Practice**:
```view
// universe.view - Global configuration
$ui.color1 = "#4192ff";
$ui.color2 = "#306cbe";
$ui.spacingNormal = 1em;
$ui.animSpeed = 4;

// Usage in components
widget(quad, {
  color: $ui.color1;  // Reference global variable
});

alpha: iir(isNavFocused(), $ui.animSpeed);  // Use global animation speed
```

**Benefits**:
- Single source of truth for theme values
- Easy theme customization
- Consistent appearance across skin

### Document Complex Logic

Add comments for non-obvious code, especially complex expressions.

✅ **Good Practice**:
```view
// Calculate sidebar width based on screen aspect ratio
// Wider screens get larger sidebar for better usability
$ui.sidebarWidth = select($ui.width / $ui.height > 1.5, 20em, 15em);

// Move a quarter of the distance toward the target each frame
// Hidden when alpha drops below 0.01 to save rendering
alpha: iir($clone.osdpage > 0, 4);
hidden: iir($clone.osdpage > 0, 3) < 0.01;

// Page state management:
// 0 = hidden, 1 = main menu, 2-4 = settings, 100+ = track selection
$clone.osdpage = 0;
```

---

## Resource Management

### Memory Management

**Unload Unused Resources**:
```view
widget(loader, {
  autohide: true;  // Automatically unload when source is empty
  source: select($clone.osdpage > 0, "skin://items/list/default.view", "");
});
```

**Limit Cloner Scope**:
```view
cloner($self.model.nodes, loader, {
  // If each node has an enabled property, disabled clones are still created and then hidden
  hidden: !$self.enabled;
  source: "skin://items/list/default.view";
});
```

### Asset Organization

**Organize Assets by Type**:
```
skin/
├── icons/              # SVG icons
│   ├── ic_play_48px.svg
│   └── ic_pause_48px.svg
├── images/             # Raster images
│   ├── background.jpg
│   └── logo.png
└── fonts/              # Custom fonts (if any)
```

**Use Consistent Asset Naming**:
- Icons: `ic_<name>_<size>px.svg` (e.g., `ic_play_48px.svg`)
- Images: `<purpose>_<variant>.png` (e.g., `background_dark.png`)


---

## Animation Best Practices

### Use iir() for Smooth Interpolation

The `iir()` (Infinite Impulse Response) function provides smooth, natural animations.

✅ **Good Practice**:
```view
// Smooth fade-in/out (1/4 of the distance per frame)
alpha: iir(isNavFocused(), 4);

// Appears at once, then fades out smoothly
alpha: iir(isNavFocused(), 8, true);

// Scaling belongs to a displacement widget
widget(displacement, {
  scaling: [1.2 - iir(isNavFocused(), 6) * 0.2,
            1.2 - iir(isNavFocused(), 6) * 0.2,
            1];
  widget(quad, { alpha: 0.8; });
});
```

**Parameters**:
- `iir(value, n)`: move `1/n` of the way to `value` each frame; larger `n` is slower
- `iir(value, n, true)`: rise to the target immediately and fade down smoothly

**Speed Guidelines**:
- Fast animations: 2-4 (button highlights, hover effects)
- Normal animations: 4-8 (fades, transitions)
- Slow animations: 8-16 (background changes, large movements)

### Avoid Animation Overload

Too many simultaneous animations can cause performance issues.

❌ **Bad Practice**:
```view
// Animating several properties at once
widget(displacement, {
  scaling: [1.2 - iir(isNavFocused(), 4) * 0.2,
            1.2 - iir(isNavFocused(), 4) * 0.2,
            1];
  widget(quad, {
    alpha: iir(isNavFocused(), 4);
  });
});
// Keep only animations needed by the design
```

✅ **Good Practice**:
```view
// Focus on key animations
alpha: iir(isNavFocused(), 4);
// Simple, effective animation
```

### Smooth Frequent Updates

Expressions update when their referenced properties change, not necessarily every frame.

❌ **Bad Practice**:
```view
// Changes in steps as playback time updates
alpha: $core.media.current.currenttime / $core.media.current.metadata.duration;
```

✅ **Good Practice**:
```view
// Smooth the changing playback progress
alpha: iir($core.media.current.currenttime / $core.media.current.metadata.duration, 8);
```

### Avoid Unneeded Initial Transforms

Use `noInitialTransform` only when the initial transform is not wanted; performance impact is not measured here:

```view
cloner($self.model.nodes, loader, {
  source: "skin://items/list/default.view";
  time: 0.3;
  noInitialTransform: true;  // Do not apply the initial transform
});
```

---

## Layout Optimization

### Use Appropriate Container Types

Choose the right container for your layout needs:

- **`container_x`**: Horizontal layout (left to right)
- **`container_y`**: Vertical layout (top to bottom)
- **`container_z`**: Stacked layout (z-order)
- **`list_x`/`list_y`**: Scrollable lists
- **`array`**: Grid layout (`childTilesX` / `childTilesY`)

✅ **Good Practice**:
```view
// Use list_y for scrollable vertical content
widget(list_y, {
  id: "mylist";
  cloner($self.model.nodes, loader, {
    source: "skin://items/list/default.view";
  });
});

// Use container_x for fixed horizontal layout
widget(container_x, {
  spacing: 1em;
  widget(icon, { source: "icon.svg"; });
  widget(label, { caption: "Text"; });
});
```

### Optimize Spacing and Padding

Use consistent spacing values from global configuration:

✅ **Good Practice**:
```view
// Define in universe.view
$ui.spacingXSmall = 0.25em;
$ui.spacingSmall = 0.5em;
$ui.spacingNormal = 1em;
$ui.spacingLarge = 1.5em;
$ui.spacingXLarge = 2em;

// Use in components
widget(container_y, {
  padding: $ui.spacingLarge;
  spacing: $ui.spacingNormal;
});
```

### Use Weight for Flexible Layouts

The `weight` attribute creates flexible, responsive layouts:

```view
widget(container_x, {
  // Sidebar with fixed width
  widget(container_y, {
    width: 15em;
    // Sidebar content
  });
  
  // Main content fills remaining space
  widget(container_y, {
    weight: 1;  // Takes all remaining horizontal space
    // Main content
  });
});
```

### Avoid Unnecessary Calculations

Cache calculated values instead of recalculating:

❌ **Bad Practice**:
```view
widget(container_x, {
  width: $ui.width / 2;
  widget(label, { width: $ui.width / 2; });
  widget(label, { width: $ui.width / 2; });
  widget(label, { width: $ui.width / 2; });
});
```

✅ **Good Practice**:
```view
$ui.halfWidth = $ui.width / 2;  // Calculate once

widget(container_x, {
  width: $ui.halfWidth;
  widget(label, { width: $ui.halfWidth; });
  widget(label, { width: $ui.halfWidth; });
  widget(label, { width: $ui.halfWidth; });
});
```

---

## Code Organization

### Modular Component Design

Break complex UIs into smaller, reusable components:

✅ **Good Practice**:
```view
// components/sidebar.view
widget(container_y, {
  width: 20em;
  // Sidebar implementation
});

// pages/video.view
widget(container_x, {
  widget(loader, {
    source: "skin://components/sidebar.view";
  });
  
  widget(container_y, {
    weight: 1;
    // Main video content
  });
});
```

### Use Include Files for Shared Code

Extract shared macros and styles:

```view
// theme.view - Shared macros
#define ListItemHighlight() {
  widget(quad, {
    alpha: 0.1 * isHovered() + 0.2 * isNavFocused();
  });
}

// Import in components
#import "skin://theme.view"

widget(container_z, {
  ListItemHighlight();  // Use shared macro
});
```

### Version Control Best Practices

**Commit Structure**:
```
skin: Add OSD subtitle settings page
skin: Optimize list rendering performance
skin: Fix focus navigation in sidebar
```

**File Organization for Git**:
- Keep related changes in single commits
- Separate feature additions from bug fixes
- Document breaking changes in commit messages

---

## Testing and Debugging

### Enable Debug Logging

Use a widget's debug flag to print container constraint calculations to the console:

```view
// Print container constraint calculations to the console (development only)
widget(container_x, {
  debug: true;
});

// Log an activation with the available trace() function
widget(container_z, {
  focusable: true;
  onEvent(activate, {
    trace("Activated", $self.title);
    navOpen($self.url);
  });
});
```

### Test on Multiple Devices

**Device Categories**:
1. **TV/Set-top box**: Large screen, remote control navigation
2. **Desktop**: Mouse and keyboard, variable screen sizes
3. **Mobile**: Touch input, small screen, portrait/landscape

**Test Checklist**:
- [ ] Navigation works with keyboard/remote
- [ ] Touch targets are large enough (44x44 pixels is a rule of thumb, not verified for Movian)
- [ ] Text is readable at all screen sizes
- [ ] Frame rate measured on intended devices (60 FPS is a target, not a guarantee)
- [ ] Memory usage monitored (no fixed limit verified here)

### Performance Profiling

**Monitor Key Metrics**:
```view
widget(label, { caption: fmt("framerate: %d", int($ui.framerate)); });
```

### Validation Scripts

Run `mdev check views --skin path/to/skin path/to/skin/universe.view` to parse one view file against that skin. The checker does not prove the view works: it does not verify whether an attribute is supported by its widget, function argument counts, property existence, or live rendering. Open each changed screen in Movian to check its behavior.

---

## Common Pitfalls

### Pitfall 1: Recursive `#include`

❌ **Problem**:
```view
// file1.view
#include "skin://file2.view"

// file2.view
#include "skin://file1.view"  // Repeated includes can recurse
```

✅ **Solution**:
Use `#import` for shared code; a file is imported only once:
```view
// shared.view
#define SharedMacro() { widget(quad, { alpha: 0.1; }); }

// file1.view
#import "skin://shared.view"

// file2.view
#import "skin://shared.view"
```

### Pitfall 2: Missing Focus Management

❌ **Problem**:
```view
widget(container_y, {
  // No focusable widgets - navigation doesn't work!
  widget(label, { caption: "Text"; });
  widget(label, { caption: "More text"; });
});
```

✅ **Solution**:
```view
widget(container_y, {
  widget(container_z, {
    focusable: true;  // Make container focusable
    onEvent(activate, navOpen("page:home"));
    
    widget(label, { caption: "Text"; });
  });
});
```

### Pitfall 3: Hardcoded Values

❌ **Problem**:
```view
widget(container_y, {
  padding: [1em, 1em, 1em, 1em];  // Hardcoded everywhere
  spacing: 1em;
});
```

✅ **Solution**:
```view
// universe.view
$ui.spacingNormal = 1em;

// component.view
widget(container_y, {
  padding: $ui.spacingNormal;
  spacing: $ui.spacingNormal;
});
```

### Pitfall 4: Ignoring Hidden State

❌ **Problem**:
```view
widget(loader, {
  source: "skin://items/list/default.view";  // Always loaded
});
```

✅ **Solution**:
```view
widget(loader, {
  autohide: true;
  source: select($clone.osdpage > 0, "skin://items/list/default.view", "");
});
```

### Pitfall 5: Over-Engineering

❌ **Problem**:
```view
// Overly complex macro with too many parameters
#define ComplexWidget(P1, P2, P3, P4, P5, P6, P7, P8, P9, P10) {
  widget(label, { caption: P1; });
}
```

✅ **Solution**:
```view
// Simple, focused macros
#define SimpleWidget(CAPTION, EVENT) {
  widget(container_z, {
    focusable: true;
    onEvent(activate, EVENT);
    widget(label, { caption: CAPTION; });
  });
}

// Compose simple macros for complex UIs
```

---

## Performance Checklist

Use this checklist to ensure optimal performance:

### Rendering Performance
- [ ] Keep widget hierarchies shallow (depth < 5 is a rule of thumb, not measured)
- [ ] Use `filterConstraintX/Y` where content must not resize the parent
- [ ] `autohide: true` on conditional loaders
- [ ] Use `noInitialTransform` only when the initial transform is not wanted
- [ ] Minimize unneeded transparent layers (< 3 is a rule of thumb, not measured)

### Memory Usage
- [ ] Lazy loading for non-critical components
- [ ] Images optimized (appropriate format and size)
- [ ] Unused resources unloaded
- [ ] Keep cloned item views simple

### Animation Performance
- [ ] `iir()` used for smooth interpolation
- [ ] Animation speed appropriate (2-16 range)
- [ ] Keep simultaneous animations limited (fewer than 5 is a rule of thumb, not measured)
- [ ] Animation triggers optimized

### Code Quality
- [ ] DRY principle applied (macros for repeated patterns)
- [ ] Consistent naming conventions
- [ ] Global configuration used
- [ ] Complex logic documented
- [ ] Modular component design

### Testing
- [ ] Tested on TV/remote control
- [ ] Tested on desktop/mouse
- [ ] Tested on mobile/touch
- [ ] Frame rate measured on intended devices (60 FPS is a target, not a guarantee)
- [ ] Memory usage monitored (no fixed limit verified here)

---

## Conclusion

Following these best practices will result in skins that are:

- **Measured**: Frame rate and memory use checked on the intended devices
- **Maintainable**: Easy to update and extend
- **Scalable**: Handles large datasets efficiently
- **Accessible**: Works well with all input methods
- **Professional**: Consistent, polished user experience

For more information, see:
- [Minimal Skin Guide](../ui/theming/minimal-skin-guide.md) - Basic skin concepts
- [Advanced Skin Guide](../ui/theming/advanced-skin-guide.md) - Advanced features
- [Debugging View Files](debugging-view-files.md) - Troubleshooting techniques
- [Skin Template Generator](skin-template-generator.md) - Quick start tool

---

## Additional Resources

### Performance Tools
- View syntax check: `mdev check views --skin path/to/skin FILES...`
- Live frame-rate property: `$ui.framerate`
- Skin template generator: `tools/generate-skin-template.js`

### Example Skins
- Minimal skin: `docs/ui/theming/examples/minimal-skin/`
- Advanced skin: `docs/ui/theming/examples/advanced-skin/`
- Official flat skin: `movian/glwskins/flat/`

### Documentation
- [GLW Architecture](../ui/glw-architecture.md)
- [View File Syntax Reference](../ui/view-files/syntax-reference.md)
- [Macro Reference](../ui/theming/macro-reference.md)
- [OSD System](../media/osd-system.md)
