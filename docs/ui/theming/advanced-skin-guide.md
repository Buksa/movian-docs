# Advanced Skin Development Guide

!!! warning "Put `cloner(...)` inside a parent widget"
    Some examples show only a fragment that starts with `cloner(...)`. In a real view file it must stand inside a parent, for example `widget(list_y, { ... })`. At the top level of a view file it crashes the player.

## Overview

This guide explains how selected pages, popups, OSD controls, and playdecks fit together in `docs/ui/theming/examples/advanced-skin/`. The example overlays Flat and reuses its universe, shared views, and assets.

## Table of Contents

1. [Extended Global Configuration](#extended-global-configuration)
2. [Extended Macro Library](#extended-macro-library)
3. [OSD Integration](#osd-integration)
4. [Media Player UI](#media-player-ui)
5. [Popup System](#popup-system)
6. [Notification System](#notification-system)
7. [Component Architecture](#component-architecture)
8. [Best Practices](#best-practices)
9. [Traps we met](#traps-we-met)

## Extended Global Configuration

### Color System

A comprehensive color system provides semantic naming for consistent theming:

```view
// Primary colors
$ui.color1 = "#4192ff";  // Primary blue
$ui.color2 = "#306cbe";  // Darker blue
$ui.color3 = "#c2ddff";  // Light blue

// Semantic colors
$ui.colorAccent = "#ff6b35";     // Accent orange
$ui.colorSuccess = "#4caf50";    // Success green
$ui.colorWarning = "#ff9800";    // Warning orange
$ui.colorError = "#f44336";      // Error red
$ui.colorBackground = "#1a1a1a"; // Dark background
$ui.colorSurface = "#2a2a2a";    // Surface color
$ui.colorText = "#ffffff";       // Primary text
$ui.colorTextSecondary = "#b0b0b0"; // Secondary text
```

**Benefits**:

- Consistent color usage across the skin
- Easy theme customization by changing variables
- Semantic naming improves code readability
- Keeping colors in variables makes a light/dark switch possible if you implement one

### Typography System

Define font sizes for different UI elements:

```view
$ui.fontSizeSmall = 0.8em;
$ui.fontSizeNormal = 1em;
$ui.fontSizeLarge = 1.2em;
$ui.fontSizeXLarge = 1.5em;
$ui.fontSizeXXLarge = 2em;
```

**Usage**:
```view
widget(label, {
  caption: "Title";
  size: $ui.fontSizeXLarge;
});
```

### Spacing System

Consistent spacing creates visual harmony:

```view
$ui.spacingXSmall = 0.25em;
$ui.spacingSmall = 0.5em;
$ui.spacingNormal = 1em;
$ui.spacingLarge = 1.5em;
$ui.spacingXLarge = 2em;
```

**Usage**:
```view
widget(container_y, {
  padding: $ui.spacingLarge;
  spacing: $ui.spacingNormal;
});
```

### Animation Settings

Control animation speeds globally:

```view
$ui.animSpeed = 4;        // Default IIR divisor
$ui.animSpeedFast = 2;    // Smaller divisor, faster approach
$ui.animSpeedSlow = 8;    // Larger divisor, slower approach
```

**Usage**:
```view
alpha: iir($ui.visible, $ui.animSpeed);
```

### UI State Variables

Track global UI state:

```view
$ui.sysinfo = false;      // System info overlay
$ui.mediainfo = false;    // Media info overlay
$ui.logwindow = false;    // Log window
$ui.showSidebar = false;  // Navigation sidebar
// The core owns the on-screen keyboard state; do not assign it here.
```

## Extended Macro Library

### Visual Effect Macros

#### ListItemBevel()

Creates a subtle 3D bevel effect for list items:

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
```

#### CardShadow()

Adds a drop shadow effect for card-style containers:

```view
#define CardShadow() {
  widget(quad, {
    color: 0;
    alpha: 0.3;
    margin: [2, 2, -2, -2];
  });
}
```

### Interactive State Macros

#### ButtonHighlight()

Provides visual feedback for button interactions:

```view
#define ButtonHighlight() {
  widget(quad, {
    additive: true;
    alpha: 0.2 * isHovered() + 0.3 * isNavFocused();
    color: $ui.color1;
  });
}
```

**Features**:

- Responds to both mouse hover and keyboard focus
- Uses additive blending for glow effect
- Configurable color

### Navigation Macros

#### SidebarAction()

Creates consistent sidebar navigation items:

```view
#define SidebarAction(CAPTION, ICON, EVENT, HIDDEN=false) {
  widget(container_z, {
    hidden: HIDDEN;
    height: 2.5em;
    ListItemBevel();
    ListItemHighlight();
    focusable: true;
    onEvent(activate, EVENT);
    
    widget(container_x, {
      style: "ListItem";
      spacing: $ui.spacingNormal;
      
      widget(icon, {
        style: "ListItemIcon";
        source: ICON;
      });
      
      widget(label, {
        filterConstraintX: true;
        caption: CAPTION;
        style: "ActionLabel";
      });
    });
  });
}
```

**Parameters**:

- `CAPTION`: Text label
- `ICON`: Icon source path
- `EVENT`: Event to trigger on activation
- `HIDDEN`: Optional visibility control

This generic `SidebarAction()` uses Flat styles and macros. Import `skin://styles/style_list.view` and Flat's `theme.view` before using it in a separate skin. The advanced example's actual macro is `AdvancedSidebarAction()` in `advanced.view`; it uses its own `AdvancedFocus()` treatment.

**Usage**:
```view
AdvancedSidebarAction(_("Settings"),
                      "skin://icons/ic_settings_48px.svg",
                      navOpen("settings:"));
```

### UI Control Macros

The following `PlaydeckButton` definition is a generic sketch for this guide. The advanced example's `playdecks/landscape/tracks.view` defines and calls a different `AdvancedPlaydeckButton` macro.

#### PlaydeckButton()

Creates media control buttons with consistent styling:

```view
#define PlaydeckButton(ICON, CAPTION, EVENT, ENABLED=true, ID=void, HIGHLIGHTED=false) {
  widget(container_y, {
    id: ID;
    width: 4em;
    spacing: $ui.spacingSmall;
    align: center;
    focusable: ENABLED;
    alpha: select(ENABLED, 1, 0.3);
    onEvent(activate, EVENT, ENABLED);
    
    widget(container_z, {
      width: 3em;
      height: 3em;
      
      widget(quad, {
        color: select(HIGHLIGHTED, $ui.colorAccent, $ui.colorSurface);
        alpha: 0.8;
      });

      // Draw focus feedback after the background quad.
      ButtonHighlight();

      widget(icon, {
        source: ICON;
        color: select(HIGHLIGHTED, $ui.colorText, $ui.colorTextSecondary);
        size: 2em;
        align: center;
      });
    });
    
    widget(label, {
      caption: CAPTION;
      size: $ui.fontSizeSmall;
      align: center;
      color: $ui.colorTextSecondary;
    });
  });
}
```

**Features**:

- Icon with label
- Enabled/disabled states
- Highlight state for active buttons
- Focus management with optional ID

#### ScrollBar()

Adds a scrollbar indicator to scrollable lists:

```view
// Copied from Flat's theme.view. The padding belongs to the wrapper,
// not slider_y; its order is [left, top, right, bottom].
#define ScrollBar(TARGET, TOP_PAD=0, BOTTOM_PAD=0) {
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
        widget(quad, { alpha: 0.6 + isHovered(); });
      });
    });
  });
}
```

**Usage**:
```view
widget(list_y, {
  id: "mylist";
  // ... list content
});

ScrollBar("mylist");
```

## OSD Integration

### OSD Architecture

The advanced example replaces Flat's main OSD menu; Flat still supplies playback, track selection, and settings pages. This is an overlay interface, not a second complete OSD implementation.

#### Page State Management

Use a single state variable to manage OSD pages:

```view
$clone.osdpage = 0;
```

**Page Numbers**:

- `0`: OSD hidden
- `1`: Main OSD menu
- `2`: Subtitle settings
- `3`: Audio settings
- `4`: Video settings
- `100`: Subtitle track selection
- `101`: Audio track selection

#### OSD Container Structure

```view
widget(displacement, {
  hidden: iir($clone.osdpage > 0, 3) < 0.01;
  width: 22em;
  scaling: [1.2 - iir($clone.osdpage > 0, 3) * 0.2,
            1.2 - iir($clone.osdpage > 0, 3) * 0.2,
            1];
  
  widget(container_z, {
    onEvent(left, {
      $clone.osdpage = 0;
    }, true, false);
    
    widget(quad, {
      color: 0;
      alpha: iir($clone.osdpage > 0, 4) * 0.8;
    });
    
    widget(layer, {
      // OSD pages loaded here
    });
  });
});
```

**Features**:

- Smooth slide-in animation with scaling
- Semi-transparent background dimming
- Left arrow dismisses OSD
- Lazy loading of OSD pages

### OSD Main Menu

The advanced overlay replaces Flat's main menu with the `osd/osd_main.view` fragment. It uses Flat's `SIDEBAR_ACTION` macro to enter pages that remain in Flat:

```view
SIDEBAR_ACTION(_("Choose subtitles"),
               "skin://icons/ic_subtitles_48px.svg",
               {
                 $clone.osdpage = 100;
                 focus("osd_subs");
               });

SIDEBAR_ACTION(_("Choose audio track"),
               "skin://icons/ic_speaker_48px.svg",
               {
                 $clone.osdpage = 101;
                 focus("osd_audio");
               });
```

The remaining entries use the same pattern for subtitle, audio, and video settings. The advanced overlay does not implement those settings pages itself.

### Settings Pages

Use a reusable macro for consistent settings pages:

```view
#define OSD_SETTINGS_MENU(NODES, TITLE, ID) {
  widget(container_y, {
    id: ID;
    
    widget(label, {
      style: "osdsettingtitle";
      height: 3em;
      align: center;
      caption: TITLE;
    });
    
    onEvent(back, {
      $clone.osdpage = 1;
      focus("osd_main");
    });
    
    widget(container_x, {
      widget(list_y, {
        navWrap: true;
        id: "list";
        
        cloner(NODES, loader, {
          hidden: !$self.enabled;
          source: "skin://items/list/" + $self.type + ".view";
        });
      });
      
      ScrollBar("list");
    });
  });
}
```

**Usage**:
```view
OSD_SETTINGS_MENU($self.media.subtitle.settings.nodes,
                  _("Subtitle settings"),
                  "osd_settings_subs");
```

### Track Selection Pages

Display audio and subtitle tracks with current track indication:

```view
cloner($self.media.subtitle.sorted, container_z, {
  height: 3em;
  ListItemHighlight();
  ListItemBevel();
  focusable: true;
  onEvent(activate, deliverEvent($parent.control, selectSubtitleTrack($self.url)));
  
  widget(container_x, {
    padding: [$ui.spacingNormal, $ui.spacingLarge];
    spacing: $ui.spacingNormal;
    
    // Current track indicator
    widget(icon, {
      width: 1.5em;
      source: "skin://icons/ic_check_48px.svg";
      alpha: iir($self.url == $parent.media.subtitle.current, 4);
      color: $ui.colorSuccess;
    });
    
    // Track info
    widget(label, {
      caption: $self.title;
      style: "NavSelectedText";
    });
  });
});
```

### Focus Management

Coordinate focus between OSD pages:

```view
SidebarAction(_("Subtitle settings"),
              "skin://icons/ic_subtitles_48px.svg",
              {
                $clone.osdpage = 2;
                focus("osd_settings_subs");  // Move focus to settings page
              });
```

**Back Navigation**:
```view
onEvent(back, {
  $clone.osdpage = 1;
  focus("osd_main");  // Return focus to main menu
});
```

## Media Player UI

### Playdeck Architecture

Flat loads `playdecks/landscape/tracks.view` for audio; the advanced example overrides that one file and imports Flat's shared playdeck helper. Flat keeps its own video deck and media routing. The advanced example does not contain `playdeck_video.view`.

```view
// From advanced-skin/playdecks/landscape/tracks.view
#import "skin://playdecks/playdeck_include.view"
```

### Progress Bar

Seekable progress bar with time display:

```view
widget(slider_x, {
  height: 1em;
  focusable: true;
  bind($core.media.current.currenttime);
  max: $core.media.current.metadata.duration;
  widget(quad, { width: 1em; });
});

widget(container_x, {
  widget(label, {
    caption: value2duration($core.media.current.currenttime);
  });
  space(1);
  widget(label, {
    caption: value2duration($core.media.current.metadata.duration);
  });
});
```

### Control Buttons

The example calls `AdvancedPlaydeckButton`, defined in `playdecks/landscape/tracks.view`; these calls do not use the generic macro above:

```view
AdvancedPlaydeckButton("audio-previous",
                       "skin://icons/ic_skip_previous_48px.svg",
                       deliverEvent($core.media.current.eventSink, "PreviousTrack"));
AdvancedPlaydeckButton("audio-playpause",
                       translate($core.media.current.playstatus,
                                 "skin://icons/ic_pause_48px.svg",
                                 "pause",
                                 "skin://icons/ic_play_arrow_48px.svg"),
                       deliverEvent($core.media.current.eventSink, "PlayPause"));
AdvancedPlaydeckButton("audio-next",
                       "skin://icons/ic_skip_next_48px.svg",
                       deliverEvent($core.media.current.eventSink, "NextTrack"));
```

### Metadata Display

Show current media information:

```view
widget(container_y, {
  spacing: 0.25em;
  widget(label, {
    caption: $core.media.current.metadata.title;
    size: 1.25em;
    color: 1;
  });
  widget(label, {
    caption: $core.media.current.metadata.artist;
    size: 0.9em;
    color: $ui.color3;
    hidden: isVoid($core.media.current.metadata.artist);
  });
});
```

## Popup System

### Popup Architecture

Flat's universe loads popup files from the skin root. The minimal example uses this same dynamic path and a visible fallback:

```view
cloner($core.popups, loader, {
  alt: "skin://popups/unknown.view";
  source: "skin://popups/" + $self.type + ".view";
});
```

The advanced overlay overrides only `auth.view` and `message.view`; Flat supplies its other popup types.

### Authentication Dialog

This layout is not a complete popup by itself. The advanced example adds a `widget(popup, ...)` wrapper, Back and click handlers, and Flat's popup backdrop and button macros; use `popups/auth.view` as the working source.
The two actions below show the response contract:

```view
widget(container_z, {
  // Dimmed background
  widget(quad, {
    color: 0;
    alpha: 0.8;
  });
  
  // Dialog container
  widget(container_y, {
    align: center;
    
    widget(container_z, {
      width: 30em;
      
      CardShadow();
      
      widget(quad, {
        color: $ui.colorSurface;
      });
      
      widget(container_y, {
        padding: $ui.spacingXLarge;
        spacing: $ui.spacingLarge;
        
        // Title
        widget(label, {
          caption: _("Authentication Required");
          size: $ui.fontSizeXLarge;
        });
        
        // Username field
        widget(text, {
          bind($self.username);
          focusable: true;
        });
        
        // Password field
        widget(text, {
          bind($self.password);
          password: true;
          focusable: true;
        });
        
        // This layout fragment needs a popup wrapper and real responses.
        widget(container_x, {
          widget(container_z, {
            focusable: true;
            onEvent(activate, deliverEvent($self.eventSink, "Ok"));
            widget(label, { caption: _("OK"); });
          });
          widget(container_z, {
            focusable: true;
            onEvent(activate, deliverEvent($self.eventSink, "Cancel"));
            widget(label, { caption: _("Cancel"); });
          });
        });
      });
    });
  });
});
```

### Message Dialog

This is the dialog body pattern from `popups/message.view`. The real view also has the popup wrapper, Back handling, and Flat's `PopupBackdrop()`.

```view
onEvent(back, deliverEvent($self.eventSink, "cancel"));
widget(container_y, {
  widget(label, {
    caption: $self.title ?? _("Message");
    size: 1.5em;
    color: 1;
  });
  widget(label, {
    align: center;
    maxlines: 10;
    caption: $self.message;
    color: 1;
  });
  widget(container_x, {
    align: center;
    spacing: 1em;
    homogenous: true;
    popupButtonOK(deliverEvent($self.eventSink, "OK"), 0.5, !$self.ok);
    popupButtonCancel(deliverEvent($self.eventSink, "Cancel"), 1.0, !$self.cancel);
  });
});
```

## Notification System

The advanced overlay does not replace notification rendering; Flat's universe and notification views continue to handle it. Do not treat the following generic sketch as a file from `advanced-skin`.

### Toast Notifications

A notification view normally receives a node from the core and draws its text while that node is active:

```view
cloner($core.notifications.nodes, container_z, {
  height: 3em;
  
  widget(quad, {
    color: translate($self.type, $ui.colorBackground,
                    "info", $ui.color1,
                    "warning", $ui.colorWarning,
                    "error", $ui.colorError);
    alpha: 0.9;
  });
  
  widget(container_x, {
    padding: [$ui.spacingNormal, $ui.spacingLarge];
    spacing: $ui.spacingNormal;
    
    widget(icon, {
      width: 2em;
      source: translate($self.type, "skin://icons/ic_info_48px.svg",
                       "warning", "skin://icons/ic_error_48px.svg",
                       "error", "skin://icons/ic_error_48px.svg");
    });
    
    widget(label, {
      caption: $self.text;
    });
  });
});
```

### Progress Indicators

Show operation progress:

```view
cloner($core.clipboard.copyprogress, container_z, {
  height: 3em;
  
  widget(quad, {
    color: $ui.colorSurface;
    alpha: 0.9;
  });
  
  widget(container_x, {
    widget(bar, {
      color1: $ui.color1;
      color2: $ui.color2;
      fill: $self.completed / $self.total;
    });
  });
  
  widget(label, {
    caption: fmt(_("Copying %d files"), $self.files);
    align: center;
  });
});
```

## Component Architecture

### Component Loading Patterns

#### Static Loading

Load components that are always present:

```view
widget(loader, {
  source: "background.view";
});
```

#### Conditional Loading

Load components based on state:

```view
widget(loader, {
  autohide: true;
  source: select($ui.showSidebar, "components/sidebar.view", "");
});
```

#### Animated Loading

Add smooth transitions:

```view
widget(loader, {
  time: 0.1;
  effect: blend;
  alpha: iir($ui.showComponent, 4);
  source: "components/mycomponent.view";
});
```

#### Dynamic Loading

Load based on data:

```view
cloner($nav.pages, container_z, {
  widget(loader, {
    source: "skin://pages/" + $self.model.type + ".view";
  });
});
```

### Component Organization

The advanced directory is an overlay, so its tree lists only overrides and additions:

```
advanced-skin/
├── advanced.view
├── background.view
├── components/sidebar.view
├── osd/osd_main.view
├── pages/home.view
├── pages/directory.view
├── playdecks/landscape/tracks.view
├── popups/auth.view
└── popups/message.view
```

Flat supplies `universe.view`, `theme.view`, icon assets, loading, settings rows, and the media pages not listed here. `background.view` replaces Flat's backdrop with a solid blue quad.

## Traps we met

### Put overlays in a layer

A page loader and popup loader placed as siblings can draw in the wrong order. Put the page content and popup loader in a `layer`, as in the standalone example's `universe.view`.

Wrong:
```view
cloner($nav.pages, loader, { source: "skin://pages/" + $self.model.type + ".view"; });
cloner($core.popups, loader, { source: "skin://popups/" + $self.type + ".view"; });
```

Right:
```view
widget(layer, {
  cloner($nav.pages, loader, {
    source: "skin://pages/" + $self.model.type + ".view";
  });
  cloner($core.popups, loader, {
    source: "skin://popups/" + $self.type + ".view";
  });
});
```

### Keep a focus target behind a popup

If the underlying page has no focusable widget, a closed popup can remain drawn over it. Keep at least one real focusable target on the page; a service or directory row is enough.

Wrong:
```view
widget(container_y, {
  widget(label, { caption: _("Home"); });
});
```

Right:
```view
widget(container_z, {
  focusable: true;
  onEvent(activate, navOpen("page:home"));
  widget(label, { caption: _("Home"); });
});
```

### Pass navigation events directly

`navOpen()` is an event expression. Pass it directly to `onEvent()`; if an action block is required, wrap it in `fireEvent()`.

```view
onEvent(activate, navOpen($self.url, void, $self));

onEvent(activate, {
  fireEvent(navOpen($self.url, void, $self));
});
```

### Never use an unset modulo divisor

A missing or zero divisor can crash Movian. Do not derive the divisor from an optional value without ensuring it exists and is non-zero first.

Wrong:
```view
$clone.column = $clone.position % $self.columns;
```

Right, when the layout is four columns:
```view
$clone.column = $clone.position % 4;
```

### Do not nest dynamic styles

Issue [#301](https://github.com/Buksa/movian/issues/301) documents a crash when one style inherits another dynamic style and both have computed properties.

Wrong:
```view
style(NavText, { color: select(isNavFocused(), 1, 0.8); });
style(ActionText, { style: "NavText"; size: 1.2em; });
```

Right: define the needed dynamic values directly in one style:
```view
style(ActionText, {
  color: select(isNavFocused(), 1, 0.8);
  size: 1.2em;
});
```

## Best Practices

### Performance

1. **Minimize Nested Containers**: Flatten widget hierarchies
2. **Use filterConstraint**: Stop content from resizing its parent
3. **Optimize Animations**: Use `iir()` for smooth interpolation
4. **Lazy Loading**: Load components only when needed

### Maintainability

1. **Consistent Naming**: Use clear, descriptive names
2. **Macro Reuse**: Extract common patterns
3. **Component Organization**: Group related files
4. **Documentation**: Comment complex logic

### Accessibility

1. **Focus Management**: Ensure proper navigation
2. **Visual Feedback**: Provide clear hover/focus states
3. **Text Contrast**: Maintain readability
4. **Touch Targets**: Make interactive elements large enough

### Code Quality

1. **DRY Principle**: Don't repeat yourself - use macros
2. **Separation of Concerns**: Keep logic separate from presentation
3. **Consistent Styling**: Use global styles and variables
4. **Error Handling**: Handle missing data gracefully

> **📖 For comprehensive best practices**, see the [Skin Performance Best Practices Guide](../../guides/skin-performance-best-practices.md) which covers performance optimization, maintainability principles, resource management, animation best practices, and common pitfalls in detail.

## Conclusion

The advanced example reuses Flat's shared universe, assets, widgets, and media pages while replacing selected screens. It must be combined with Flat and is not a standalone skin.

For more information, see:

- [Minimal Skin Guide](minimal-skin-guide.md) - Basic skin concepts
- [OSD System Documentation](../../media/osd-system.md) - Detailed OSD reference
- [Macro Reference](macro-reference.md) - Complete macro documentation
