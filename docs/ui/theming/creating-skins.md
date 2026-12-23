# Creating Custom Skins

This guide walks through creating a custom skin for Movian from scratch.

## Overview

A Movian skin is a collection of view files that define the user interface. These examples are not a tested skin; render the screens in Movian to confirm their appearance and behavior.

- Completely redesign the UI
- Adapt the interface for specific devices
- Create branded experiences
- Optimize for different screen sizes

## Skin Structure

### Basic Skin Directory

```
my-skin/
├── universe.view          # Required entry point
├── background.view        # Loaded by the example universe.view
├── loading.view           # Loading-screen view
├── theme.view             # Optional reusable styles and macros
├── pages/                 # Page implementations
│   ├── home.view
│   ├── video.view
│   └── directory.view
├── components/            # Reusable components
│   └── header.view
├── popups/                # Required for visible dialogs
│   ├── auth.view
│   └── message.view
└── assets/
    ├── logo.png
    ├── icons/
    └── fonts/
```

### Required Files

Only `universe.view` is required. `theme.view` is a convention; it has an effect only in files that import it.

## Step-by-Step Guide

### Step 1: Create Skin Directory

Create the directory anywhere, then start Movian with `--skin /full/path/to/my-skin`.

### Step 2: Create universe.view

The universe.view file is the main entry point:

```view
#import "skin://theme.view"

// Set default font
setDefaultFont("skin://assets/fonts/RobotoCondensed-Regular.ttf");

// Global UI variables
$ui.sizeOffset = 4;
$ui.xmargin = select($ui.aspect > 1, $ui.width / 100, 0.2em);

// Main container
widget(container_z, {

  // Background
  widget(loader, {
    source: "background.view";
  });

  widget(loader, {
    hidden: !$nav.currentpage.model.loading;
    source: "loading.view";
  });

  // Main content area
  widget(underscan, {
    widget(container_z, {
      
      // Page content
      widget(playfield, {
        effect: blend;
        noInitialTransform: true;
        
        cloner($nav.pages, container_z, {
          widget(loader, {
            noInitialTransform: true;
            source: "skin://pages/" + $self.model.type + ".view";
          });
        });
      });
      
      // Popups
      cloner($core.popups, loader, {
        source: "popups/" + $self.type + ".view";
      });
    });
  });
});
```

This example references `background.view`, `loading.view`, and `popups/*.view`, which this guide does not create. Copy the corresponding views from the built-in Flat skin, including files they import, or the background, loading screen, and dialogs may be invisible.

### Step 3: Create theme.view

Define your theme's visual style using macros and styles:

```view
// Color Palette
$ui.colorPrimary = "#4192ff";
$ui.colorSecondary = "#306cbe";
$ui.colorAccent = "#c2ddff";
$ui.colorBackground = "#1a1a1a";
$ui.colorText = "#ffffff";
$ui.colorTextDim = "#b3b3b3";

// Typography
$ui.fontSizeSmall = 0.8em;
$ui.fontSizeMedium = 1.0em;
$ui.fontSizeLarge = 1.5em;
$ui.fontSizeXLarge = 2.0em;

// Spacing
$ui.spacingSmall = 0.3em;
$ui.spacingMedium = 0.6em;
$ui.spacingLarge = 1.2em;

// Dimensions
$ui.headerHeight = 3em;
$ui.footerHeight = 2.5em;
$ui.itemHeight = 4em;

// Styles
style(ListItem, {
  height: $ui.itemHeight;
  focusable: true;
  onEvent(activate, navOpen($self.url));
});

style(PageHeader, {
  height: $ui.headerHeight;
  color: 0;
  alpha: 0.2;
});

// Apply these styles with the widget `style` attribute, for example:
// style: "ListItem"; or style: "PageHeader";

// Macros
#define ListItemHighlight() {
  widget(quad, {
    additive: true;
    alpha: 0.1 * isHovered() + 0.2 * isNavFocused();
  });
}

#define PageHeader(TITLE) {
  widget(container_z, {
    height: $ui.headerHeight;
    zoffset: 10;
    
    widget(quad, {
      color: 0;
      alpha: 0.2;
    });
    
    widget(label, {
      padding: [3em, 0];
      align: center;
      caption: TITLE;
      size: $ui.fontSizeLarge;
    });
  });
}

#define ScrollBar(TARGET) {
  widget(container_x, {
    filterConstraintX: true;
    filterConstraintY: true;
    space(1);
    
    widget(slider_y, {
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

### Step 4: Create Header Component

Create `components/header.view`:

```view
widget(container_x, {
  height: $ui.headerHeight;
  padding: $ui.spacingLarge;
  
  // Logo
  widget(image, {
    source: "skin://assets/logo.png";
    width: 3em;
    height: 3em;
  });
  
  // Title
  widget(label, {
    weight: 1.0;
    caption: $self.model.metadata.title;
    size: $ui.fontSizeLarge;
    align: left;
  });
  
  // Clock
  widget(label, {
    caption: strftime($core.clock.unixtime, "%H:%M");
    size: $ui.fontSizeMedium;
    color: 0.7;
  });
});
```

Load the component from a page with:

```view
widget(loader, {
  source: "skin://components/header.view";
});
```

### Step 5: Create Page Templates

Create `pages/directory.view`:

```view
#import "skin://theme.view"

widget(container_y, {
  padding: $ui.spacingLarge;

  PageHeader($self.model.metadata.title);

  widget(container_z, {
    weight: 1.0;
    widget(list_y, {
      id: "items";
      weight: 1.0;
      spacing: $ui.spacingSmall;

      cloner($self.model.nodes, container_z, {
        focusable: true;
        onEvent(activate, navOpen($self.url));
        ListItemHighlight();

        widget(container_x, {
          height: $ui.itemHeight;
          spacing: $ui.spacingMedium;
          padding: $ui.spacingMedium;

          widget(image, {
            source: $self.metadata.icon;
            width: 3em;
            height: 3em;
          });

          widget(container_y, {
            weight: 1.0;
            widget(label, {
              caption: $self.metadata.title;
              size: $ui.fontSizeMedium;
            });
            widget(label, {
              caption: $self.metadata.description;
              size: $ui.fontSizeSmall;
              color: 0.7;
            });
          });
        });
      });
    });
    ScrollBar("items");
  });
});
```

### Step 6: Create Video Page

Create `pages/video.view`:

```view
#import "skin://theme.view"

widget(container_y, {
  widget(video, {
    weight: 1.0;
    source: $self.source;
  });

  widget(container_z, {
    height: 4em;
    alpha: iir($ui.pointerVisible, 4);
    padding: $ui.spacingLarge;
    spacing: $ui.spacingMedium;

    widget(quad, {
      color: 0;
      alpha: 0.8;
    });

    widget(container_x, {
      widget(icon, {
        focusable: true;
        source: select($core.media.current.canPause,
                       "skin://icons/ic_pause_48px.svg",
                       "skin://icons/ic_play_arrow_48px.svg");
        size: 2em;
        onEvent(activate, deliverEvent($core.media.current.eventSink, "PlayPause"));
      });

      widget(slider_x, {
        weight: 1.0;
        focusable: true;
        min: 0;
        bind($core.media.current.currenttime);
        max: $core.media.current.metadata.duration;

        widget(container_y, {
          padding: [0, 0.5em];
          widget(quad, {
            height: 0.3em;
            alpha: 0.5;
          });
        });
      });

      widget(label, {
        caption: value2duration($core.media.current.currenttime) + " / " +
                 value2duration($core.media.current.metadata.duration);
        size: $ui.fontSizeSmall;
      });
    });
  });
});
```

## Advanced Features

### Responsive Design

Adapt layout based on screen size with view attributes:

```view
widget(container_x, {
  hidden: $ui.width < 1280;  // Show only on wider screens
});

widget(container_y, {
  hidden: !($ui.width < 1280);  // Show only on narrower screens
});
```

### Theme Variants

Support light and dark themes with your own variable:

```view
// $ui.lightTheme is a skin-defined variable
$ui.lightTheme = false;
$ui.colorBackground = select($ui.lightTheme, "#e6e6e6", "#1a1a1a");
$ui.colorText = select($ui.lightTheme, "#1a1a1a", "#ffffff");
```

### Animations

Add smooth transitions with view expressions:

```view
widget(label, {
  caption: $self.title;
  alpha: iir(select(isNavFocused(), 1, 0.7), 4);
});
```

### Custom Fonts

Use a font file supplied with the skin:

```view
widget(label, {
  caption: "Custom Font Text";
  font: "skin://assets/fonts/custom-font.ttf";
  size: 1.5em;
});
```

## Testing Your Skin

### Run Your Skin

1. Start Movian with `--skin /full/path/to/my-skin`. Custom skins do not appear in Settings.
2. Press F5 after editing a view to reload the UI.
3. The Settings → Look and feel → Skin list contains only Flat and Old.
4. Open each page and dialog in Movian to check its appearance and behavior.

### Debug Mode

`debug: true` prints container layout calculations to the console; it does not draw layout boundaries:

```view
widget(container_x, {
  debug: true;
});
```

### Reload the UI

After changing view files, press F5 to reload the UI.

## Best Practices

### Organization

- Keep related components together
- Use meaningful file names
- Comment complex layouts
- Separate concerns (structure, style, behavior)

### Performance

- Minimize nested containers
- Optimize image sizes
- Use appropriate widget types
- Avoid excessive animations

### Maintainability

- Use variables for repeated values
- Create reusable macros
- Follow consistent naming conventions
- Document custom components

### Accessibility

- Ensure proper focus order
- Use sufficient color contrast
- Provide text alternatives for icons
- Test with different screen sizes

## Troubleshooting

### Skin Not Appearing

- Check file permissions
- Check view syntax with `mdev check views --skin <skin-directory> <view-file>`
- Ensure `universe.view` exists
- Check Movian logs

### Layout Issues

- Verify container types
- Check weight values
- Review spacing and padding
- Test on target device

### Performance Problems

- Reduce container nesting
- Optimize images
- Simplify animations
- Inspect container layout calculations in the console with `debug: true`

## Examples

### Minimal Skin

See [Minimal Skin Example](examples/minimal-skin/README.md) for a minimal skin layout example.

### Advanced Skin

See [Advanced Skin Example](examples/advanced-skin/README.md) for an advanced skin layout example.

## Resources

- [Theme System](theme-system.md)
- [Skin Structure](skin-structure.md)
- [Widget Reference](../widgets/container.md)
- [View Files Guide](../view-files/syntax-reference.md)
- [Macro Reference](macro-reference.md)

## See Also

- [GLW Architecture](../glw-architecture.md)
- [Theme Variables](theme-variables.md)
- [UI Getting Started](../getting-started.md)
- [View File Syntax](../view-files/syntax.md)
