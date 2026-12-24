# Skin Architecture and Component System

!!! warning "Put `cloner(...)` inside a parent widget"
    Some examples show only a fragment that starts with `cloner(...)`. In a real view file it must stand inside a parent, for example `widget(list_y, { ... })`. At the top level of a view file it crashes the player.

## Overview

Movian's skin system is built on a sophisticated component architecture that enables complete UI customization through a modular, hierarchical structure. The skin architecture uses `universe.view` as the root entry point, which orchestrates the loading and management of all UI components including pages, popups, media players, and system overlays.

This document provides a comprehensive guide to understanding and working with Movian's skin architecture, component loading system, and the relationships between different UI elements.

## Root Entry Point: universe.view

### Purpose and Responsibility

The `universe.view` file serves as the **root container** and **orchestration layer** for the entire skin system. It is responsible for:

- **Global UI State Management**: Defining and managing UI-wide variables and settings
- **Component Lifecycle**: Loading and unloading UI components based on application state
- **System Integration**: Connecting to core Movian systems (navigation, audio, media, notifications)
- **Event Handling**: Managing global event handlers and user interactions
- **Layout Structure**: Establishing the fundamental z-order and spatial organization

**Source Reference**: `glwskins/flat/universe.view`

### Architectural Structure

```mermaid
graph TB
    A[universe.view Root] --> B[Background Layer]
    A --> C[Loading Indicator]
    A --> D[Main Content Area]
    A --> E[System Overlays]
    A --> F[Audio/Volume UI]
    A --> G[Info Displays]
    
    D --> D1[Page System]
    D --> D2[Popup System]
    D --> D3[Log Window]
    D --> D4[On-Screen Keyboard]
    D --> D5[Playdeck System]
    D --> D6[Notifications]
    
    D1 --> D1A[Page Cloner]
    D1A --> D1B[Dynamic Page Loading]
    
    E --> E1[Underscan Adjustment]
    E --> E2[Clock Display]
    
    G --> G1[Media Info]
    G --> G2[System Info]
```

### Root Container Structure

The root container uses a `container_z` widget to establish z-order layering:

```view
widget(container_z, {
  // Layer 1: Background (lowest z-order)
  widget(loader, { source: "background.view"; });
  
  // Layer 2: Loading indicator
  widget(loader, {
    hidden: iir($nav.currentpage.model.loading, 8) < 0.001;
    zoffset: -999;
    alpha: iir($nav.currentpage.model.loading, 8);
    source: selectedElement(vectorize($core.glw.views.standard.loading))
      ?? "loading.view";
  });
  
  // Layer 3: Main content area (pages, popups, etc.)
  widget(underscan, {
    widget(container_z, {
      // Main UI components...
    });
  });
  
  // Layer 4+: System overlays (audio, info displays, clock)
  // ...
});
```

**Key Architectural Patterns**:

1. **Z-Order Layering**: Components are stacked using `container_z` with explicit `zoffset` values
2. **Underscan Management**: Critical UI elements wrapped in `underscan` widgets for TV safety
3. **Conditional Visibility**: Components shown/hidden based on state variables
4. **Smooth Transitions**: `iir()` function used for smooth alpha and state transitions

## Component Loading System

### Loading Mechanisms

Movian provides three primary mechanisms for loading UI components:

#### 1. Static Loading

**Purpose**: Load components that are always present

**Pattern**:
```view
widget(loader, {
  source: "background.view";
});
```

**Characteristics**:

- Component loaded immediately when parent is created
- No conditional logic
- Used for essential, always-visible components
- Examples: background

**Use Cases**:

- Background layers
- Essential UI scaffolding

#### 2. Conditional Loading

**Purpose**: Load components based on runtime conditions

**Pattern**:
```view
widget(loader, {
  autohide: true;
  source: select($ui.logwindow, "log.view", "");
});
```

**Characteristics**:

- `autohide: true` enables automatic show/hide based on source
- `select()` function provides ternary conditional logic
- Empty string `""` means "load nothing"
- Component lifecycle managed automatically

**Use Cases**:

- Optional UI elements (log window, on-screen keyboard)
- State-dependent displays
- User preference-based components

**Advanced Conditional Pattern**:
```view
widget(loader, {
  autohide: true;
  source: translate($core.media.current.type, "",
    "tracks", "playdecks/" + $ui.orientation + "/tracks.view",
    "radio",  "playdecks/" + $ui.orientation + "/radio.view"
  );
});
```

The `translate()` function provides multi-way conditional loading:

- First parameter: value to match
- Second parameter: default value if no match
- Remaining parameters: pairs of (match_value, result_value)

#### 3. Animated Loading

**Purpose**: Load components with visual transitions

**Pattern**:
```view
widget(loader, {
  time: 0.1;
  effect: blend;
  autohide: true;
  source: select($ui.sysinfo, "sysinfo.view", "");
});
```

**Characteristics**:

- `time`: Transition duration in seconds
- `effect`: Transition type (`blend`, `flipHorizontal`, `flipVertical`, `slideHorizontal`, `slideVertical`)
- Smooth appearance/disappearance
- Combines with conditional loading

**Use Cases**:

- Overlay panels
- Information displays
- Modal dialogs
- Smooth UI state changes

### Dynamic Component Loading with Cloner

The `cloner()` function enables **data-driven component replication**:

```view
cloner($nav.pages, container_z, {
  widget(loader, {
    noInitialTransform: true;
    source: "skin://pages/" + $self.model.type + ".view";
  });
});
```

**How Cloner Works**:

1. **Data Source**: `$nav.pages` - array of page objects
2. **Container Type**: `container_z` - the widget created for each item; the surrounding widget arranges the clones
3. **Template**: Widget structure to replicate for each item
4. **Context**: Each clone has `$self` for its item; `$parent` refers to the `$self` from the view where `cloner()` is written

**Dynamic Path Construction**:
```view
source: "skin://pages/" + $self.model.type + ".view";
```

This pattern enables:

- Runtime determination of which view file to load
- Type-based component selection
- Flexible, extensible page system

**Common Cloner Patterns**:

```view
// Popup system
cloner($core.popups, loader, {
  source: "popups/" + $self.type + ".view";
});

// Notification system
cloner($core.notifications.nodes, container_z, {
  widget(quad, { color: 0; alpha: 0.6; });
  widget(label, {
    padding: [2em, 0.5em];
    caption: $self.text;
  });
});

// Progress indicators
cloner($core.clipboard.copyprogress, container_z, {
  // Progress bar UI...
});
```

## Page Management System

### Overview

The page management system manages navigation history, loads page views, and reports whether the current page is loading.

**Source Reference**: `glwskins/flat/universe.view` (lines 62-79)

### Complete Page System Architecture

The page system consists of three primary components working together:

```view
widget(layer, {
  filterConstraintY: true;
  alpha: iir(1 - $ui.screensaverActive, 8);
  
  widget(playfield, {
    noInitialTransform: true;
    alpha: 1 - iir(clamp(getLayer(), 0, 1), 7) * 0.66;
    
    cloner($nav.pages, container_z, {
      widget(loader, {
        noInitialTransform: true;
        source: "skin://pages/" + $self.model.type + ".view";
      });
    });
  });
});
```

### Navigation Pages: `cloner($nav.pages, container_z, { ... })`

#### Purpose and Functionality

The `cloner($nav.pages, container_z, { ... })` pattern creates one widget for each page item. The surrounding `playfield` controls which pages are drawn and transitions between them.

#### How It Works

**Data Source**: `$nav.pages`

- **Type**: Array of page objects maintained by Movian's core navigation system
- **Content**: Each element represents a page in the navigation stack
- **Order**: Index 0 is the oldest page; the last index is current
- **Dynamic**: Updated when the user navigates forward or backward

**Container Type**: `container_z`

- **Purpose**: Creates one widget for each page item
- **Arrangement**: The surrounding `playfield` manages page order and transitions
- **Visibility**: Pages remain in memory; only the current page is drawn except during a transition

**Template Structure**:
```view
cloner($nav.pages, container_z, {
  widget(loader, {
    noInitialTransform: true;
    source: "skin://pages/" + $self.model.type + ".view";
  });
});
```

#### Context Variables in Cloner

Within the cloner template, special variables provide access to page data:

**`$self` - Current Page Object**:
```view
$self.model.type          // Page type: "directory", "video", "settings", etc.
$self.model.metadata      // Page metadata (background, custom view)
$self.model.contents      // Content type: "tracks", "album", "images"
$self.model.loading       // 1 while the page is loading, otherwise 0
$self.url                 // Page URL
```

**`$parent` - Parent view context**: `$parent` is the `$self` value from the view where `cloner()` is written. For a page cloner in `universe.view`, it is not a page object and has no page `model` or `url` fields.

**`$clone` - Private storage for this clone**: use it for state you attach to the clone. To read the current position, call `cloneIndex()`.

#### Dynamic Page Loading

The page loader uses **runtime path construction** to load the appropriate view file:

```view
source: "skin://pages/" + $self.model.type + ".view";
```

**Example Resolution**:

- User opens a directory → `$self.model.type = "directory"` → loads `"skin://pages/directory.view"`
- User plays video → `$self.model.type = "video"` → loads `"skin://pages/video.view"`
- User opens settings → `$self.model.type = "settings"` → loads `"skin://pages/settings.view"`

**Fallback Mechanism**:
If the page view file does not exist, the loader shows a view load error. There is no fallback.

#### Navigation Stack Behavior

**Forward Navigation**:

1. User navigates to new page
2. New page object added to `$nav.pages` array
3. Cloner creates new widget for the page
4. The playfield cross-fades during the transition
5. The previous page remains in memory; only the current page is drawn except during the transition

**Backward Navigation**:

1. User presses back button
2. Current page removed from `$nav.pages` array
3. Cloner destroys current page widget
4. Playfield animates to previous page
5. The previous page becomes current and is drawn

**Stack Visualization**:
```
$nav.pages = [
  { type: "home", ... },        // kept in memory, not drawn
  { type: "directory", ... },   // kept in memory, not drawn
  { type: "video", ... }        // current page; drawn
]
```

### Loading States: `$nav.currentpage.model.loading`

#### Purpose

The `$nav.currentpage.model.loading` variable provides **real-time loading state** for the currently active page, enabling visual feedback during content loading operations.

#### Variable Details

**Full Path**: `$nav.currentpage.model.loading`

- **`$nav`**: Global navigation system object
- **`currentpage`**: Reference to the topmost page in `$nav.pages`
- **`model`**: Page's data model
- **`loading`**: Boolean or numeric loading state

**Type**: Integer (0 or 1)

- `0` - Page is not loading
- `1` - Page is loading

#### Loading Indicator Implementation

The loading indicator in `universe.view` demonstrates sophisticated use of this variable:

```view
widget(loader, {
  hidden: iir($nav.currentpage.model.loading, 8) < 0.001;
  zoffset: -999;
  alpha: iir($nav.currentpage.model.loading, 8);
  source: selectedElement(vectorize($core.glw.views.standard.loading))
    ?? "loading.view";
});
```

**Breakdown**:

1. **Visibility Control**:
    ```view
    hidden: iir($nav.currentpage.model.loading, 8) < 0.001;
    ```

    - `iir(..., 8)` - Smooth interpolation with divisor 8
    - `< 0.001` - Hidden when value nearly zero
    - **Effect**: Loading indicator fades out smoothly after loading completes

2. **Z-Order Positioning**:
    ```view
    zoffset: -999;
    ```

    - Places the loading indicator behind main content

3. **Opacity Animation**:
    ```view
    alpha: iir($nav.currentpage.model.loading, 8);
    ```

    - Alpha directly tied to loading state
    - Smooth fade in when loading starts
    - Smooth fade out when loading completes
    - Uses divisor 8

4. **Custom Loading View**:
    ```view
    source: selectedElement(vectorize($core.glw.views.standard.loading))
      ?? "loading.view";
    ```

    - `$core.glw.views.standard.loading` - System-defined loading view
    - `??` - Null coalescing operator
    - Falls back to `"loading.view"` if no custom view defined
    - Allows plugins to provide custom loading animations

#### Loading State Lifecycle

**State Transitions**:

```mermaid
stateDiagram-v2
  [*] --> Idle: loading = 0
  Idle --> Loading: loading = 1
  Loading --> Idle: loading = 0
```

**Illustrative timeline only; these timestamps are not runtime guarantees**:
```
t=0.0s: User activates a link
        $nav.currentpage.model.loading = 1
        Loading indicator alpha: 0 → 1 (smooth)

t=0.5s: Example loading state remains `1`
        $nav.currentpage.model.loading = 1
        Loading indicator visible

t=2.0s: Example loading state remains `1`
        $nav.currentpage.model.loading = 1
        Loading indicator still visible

t=2.5s: Example loading state changes to `0`
        $nav.currentpage.model.loading = 0
        Loading indicator alpha: 1 → 0 (smooth)

t=3.0s: Example transition has completed
        Loading indicator hidden
```

#### Usage Patterns

**In Page Views**:
```view
// Show a spinner while the page is loading
widget(throbber, {
  alpha: $self.model.loading;
});
```

**Conditional Content Display**:
```view
// Hide content while loading
widget(container_y, {
  hidden: $nav.currentpage.model.loading;
  // Content that should only show when loaded
});
```

**Progress Indication**:
```view
// Show a spinner while the page is loading
widget(throbber, {
  hidden: !$nav.currentpage.model.loading;
});
```

### Page Layer Management: `getLayer()`

#### Purpose and Functionality

`getLayer()` returns the number of visible layers from an enclosing `layer()` widget that are above this widget. It does not count navigation history.

#### Function Details

**Signature**: `getLayer()`

- **Parameters**: None
- **Returns**: Number of visible layers above this widget
    - `0` - Nothing is above this widget
    - `1` or more - It is covered by a popup, the log window, or the on-screen keyboard

**Context**: Must be called inside a widget below an enclosing `layer()` widget

#### Layer-Based Alpha Dimming

The Flat skin uses `getLayer()` to dim page content while a popup, log window, or on-screen keyboard covers it:

```view
widget(playfield, {
  noInitialTransform: true;
  alpha: 1 - iir(clamp(getLayer(), 0, 1), 7) * 0.66;
  
  cloner($nav.pages, container_z, {
    // Page widgets...
  });
});
```

**Formula Breakdown**:

```view
alpha: 1 - iir(clamp(getLayer(), 0, 1), 7) * 0.66;
```

1. **`getLayer()`** - Get the number of visible layers above this widget
2. **`clamp(getLayer(), 0, 1)`** - Limit to range [0, 1]
    - No visible layer above (0) → 0
    - Covered by one or more visible layers (1+) → 1
3. **`iir(..., 7)`** - Smooth interpolation with divisor 7
    - Prevents abrupt alpha changes
    - Creates a smooth fade as an overlay opens or closes
4. **`* 0.66`** - Multiply by 66%
    - Covered page content is dimmed by 66%
5. **`1 - ...`** - Invert for alpha calculation
    - Uncovered content: `1 - 0 = 1.0`
    - Covered content: `1 - 0.66 = 0.34`

**Visual Effect**:

- **Uncovered content**: 100% opacity
- **Page area under an overlay**: 34% opacity while the overlay is visible
- **Transition**: The page area fades as a visible layer opens or closes

#### Global Style Application

The `getLayer()` function is also used in **global style definitions**:

```view
style(PageContainer, {
  alpha: 1 - iir(clamp(getLayer(), 0, 1), 4) * 0.9;
});
```

**Purpose**:

- Applies to widgets with the `PageContainer` style
- Dims covered page content; it does not dim navigation history
- Uses divisor 4 for the `iir()` expression

**Usage in Pages**:
```view
// In a page view, this container dims when a visible layer covers it
widget(container_y, {
  style: "PageContainer";
});
```

#### Effects for Covered Content

**Blur Covered Content**:
```view
widget(backdrop, {
  blur: select(getLayer() > 0, 5, 0);
  source: $self.model.metadata.background;
});
```

**Scale Covered Content**:
```view
widget(displacement, {
  scaling: [1, 1, 1] * (1 - clamp(getLayer(), 0, 1) * 0.1);
  widget(container_y, {
    widget(label, { caption: "Covered content"; });
  });
});
```

**Disable Interaction on Covered Content**:
```view
widget(container_y, {
  focusable: getLayer() == 0;  // Only uncovered content is focusable
  clickable: getLayer() == 0;
});
```

**Conditional Rendering**:
```view
widget(loader, {
  // Choose content based on whether a visible layer covers this widget
  source: select(getLayer() == 0, "detailed-view.view", "simple-view.view");
});
```

### Key Components

#### Layer Widget

**Purpose**: Tracks visible layers above the content inside it

**Attributes**:

- `filterConstraintY: true` - The parent ignores the height requested by this widget
- `alpha: iir(1 - $ui.screensaverActive, 8)` - Fades out during screensaver
    - Smooth transition when screensaver activates
    - Uses divisor 8

**Responsibilities**:

- Contains the entire page system
- Manages screensaver integration
- Provides the `getLayer()` context for tracking visible layers

#### Playfield Widget

**Purpose**: Hosts page content and provides its built-in cross-fade transition

**Attributes**:

- The cross-fade between pages is built into `playfield`
- `noInitialTransform: true` - Prevents the initial transform on newly loaded content
- `alpha: 1 - iir(clamp(getLayer(), 0, 1), 7) * 0.66` - Dims page content while another visible layer is above it

**Responsibilities**:

- Manages page transition animations
- Applies covered-content dimming
- The cross-fade between pages is built into `playfield`

### Page Types and Organization

Pages are organized in the `pages/` directory, with each page type having its own view file:

**Content Pages**:

- `directory.view` - Generic directory/list browsing
- `list.view` - List-based content display
- `grid.view` - Grid-based content display
- `home.view` - Home screen/dashboard

**Media Pages**:

- `video.view` - Video playback page
- `album.view` - Music album display
- `image.view` - Image viewer
- `slideshow.view` - Image slideshow mode

**Specialized Pages**:

- `settings.view` - Settings and configuration
- `searchresults.view` - Search results display
- `playqueue.view` - Media playback queue
- `openerror.view` - Error display page

**System Pages**:

- `about.view` - About/info page
- `upgrade.view` - Software update page
- `stpp.view` - STPP (Showtime Protocol) pages

### Page Loading Mechanism

**Dynamic Type Resolution**:

```view
source: "skin://pages/" + $self.model.type + ".view";
```

When a page is opened:

1. Movian core creates a page model with a `type` property
2. The cloner template constructs the path: `"skin://pages/" + type + ".view"`
3. The loader widget loads the corresponding view file
4. If the file does not exist, the loader shows a view load error. There is no fallback.

**Example Flow**:

- User navigates to a directory
- Core creates page model with `type = "directory"`
- Path becomes `"skin://pages/directory.view"`
- `directory.view` is loaded and rendered

### Page State Management

Pages have access to navigation state through `$nav` and `$self`:

```view
// Current page loading state
$nav.currentpage.model.loading

// Page metadata
$self.model.metadata.background
$self.model.metadata.glwview

// Page content type
$self.model.contents  // "tracks", "album", "images", etc.

// Page type
$self.model.type  // "directory", "video", "settings", etc.
```

## Popup and Overlay System

### Overview

Movian's popup and overlay system provides modal dialogs, system windows, and on-screen interfaces that appear on top of the main UI. The system is built on three primary mechanisms:

1. **Modal Popups** - Dynamic dialogs managed by `$core.popups`
2. **System Windows** - Conditional overlays like log window and on-screen keyboard
3. **Notification Overlays** - Non-modal status displays

**Source Reference**: `glwskins/flat/universe.view` (lines 79-81)

### Popup Architecture

#### Core Popup System: `cloner($core.popups, loader, { ... })`

The popup system uses a cloner to dynamically create modal dialogs based on system requests:

```view
cloner($core.popups, loader, {
  source: "popups/" + $self.type + ".view";
});
```

**Location in universe.view**:
```view
widget(layer, {
  filterConstraintY: true;
  alpha: iir(1 - $ui.screensaverActive, 8);
  
  widget(playfield, {
    // Page system...
  });
  
  // Popup system - appears above pages
  cloner($core.popups, loader, {
    source: "popups/" + $self.type + ".view";
  });
  
  // Other overlays...
});
```

#### How the Popup System Works

**Data Source**: `$core.popups`

- **Type**: Array of popup objects managed by Movian core
- **Content**: Each element represents an active popup dialog
- **Lifecycle**: Popups added when requested, removed when dismissed
- **Z-Order**: Rendered above page content in the layer hierarchy

**Dynamic Type Resolution**:
```view
source: "popups/" + $self.type + ".view";
```

When a popup is requested:

1. Core creates popup object with `type` property
2. Cloner template constructs path: `"popups/" + type + ".view"`
3. Loader widget loads the corresponding popup view file
4. Popup renders as modal overlay

**Example Flow**:

- Plugin requests authentication → Core adds popup with `type = "auth"`
- Path becomes `"popups/auth.view"`
- Authentication dialog loads and displays
- User enters credentials or cancels
- Popup removed from `$core.popups` array
- Dialog automatically disappears

#### Popup Context Variables

Within the popup cloner template, special variables provide access to popup data:

**`$self` - Current Popup Object**:
```view
$self.type              // Popup type: "message", "auth", "textDialog", etc.
$self.eventSink         // Event sink for communication back to requester
$self.message           // Message text (for message popups)
$self.ok                // Show OK button (boolean)
$self.cancel            // Show Cancel button (boolean)
$self.buttons           // Custom button array
$self.username          // Username field binding (auth popup)
$self.password          // Password field binding (auth popup)
$self.source            // Source identifier (auth popup)
$self.reason            // Reason text (auth popup)
```

### Popup Types and Implementation

#### Message Dialogs (`message.view`)

**Purpose**: Display messages with customizable buttons

**Source Reference**: `glwskins/flat/popups/message.view`

**Structure**:
```view
#import "common.view"

onEvent(cancel, deliverEvent($self.eventSink));
onEvent(back,   deliverEvent($self.eventSink, "cancel"));

widget(popup, {
  clickable: true;
  onEvent(click, deliverEvent($self.eventSink, "Cancel"), true, true, true);
  
  widget(container_z, {
    clickable: true;
    PopupBackdrop();
    
    widget(container_y, {
      padding: 1em;
      spacing: 2em;
      
      widget(label, {
        width: select($ui.aspect > 1, $ui.width / 2, $ui.width - 4em);
        align: center;
        maxlines: 10;
        caption: $self.message;
      });
      
      widget(container_x, {
        align: center;
        spacing: 1em;
        homogenous: true;
        
        cloner($self.buttons, container_z, {
          popupButton(deliverEvent($parent.eventSink, $self.action),
                      0.1, false, $self.title);
        });
        
        popupButtonOK(deliverEvent($self.eventSink, "OK"),
                      0.5, !$self.ok);
        popupButtonCancel(deliverEvent($self.eventSink, "Cancel"),
                          1.0, !$self.cancel);
      });
    });
  });
});
```

**Features**:

- Adaptive width based on screen aspect ratio
- Multi-line message support (up to 10 lines)
- Custom button arrays via `$self.buttons`
- Standard OK/Cancel buttons
- Click outside to cancel

#### Authentication Dialogs (`auth.view`)

**Purpose**: Username/password input for authentication

**Source Reference**: `glwskins/flat/popups/auth.view`

**Key Features**:
```view
widget(popup, {
  aspect: 2;
  clickable: true;
  
  widget(container_z, {
    filterConstraintX: true;
    PopupBackdrop();
    
    widget(container_y, {
      padding: [$ui.xmargin, 1em];
      spacing: 2em;
      
      widget(table, {
        widget(container_y, {
          spacing: 0.25em;
          
          // Header with lock icon and source
          widget(container_x, {
            tableMode: true;
            style: "popupRow";
            
            widget(icon, {
              source: "skin://icons/ic_lock_48px.svg";
              align: center;
              size: 2em;
            });
            
            widget(container_y, {
              filterConstraintX: true;
              widget(label, {
                align: left;
                caption: $self.source ?? $self.id;
              });
              widget(label, {
                align: left;
                caption: $self.reason;
              });
            });
          });
          
          // Username field
          widget(container_x, {
            tableMode: true;
            hidden: $self.disableUsername;
            style: "popupRow";
            
            widget(label, {
              caption: _("Username");
              align: right;
            });
            
            widget(container_z, {
              filterConstraintX: true;
              widget(quad, { style: "textBackdrop"; });
              widget(text, {
                style: "textInput";
                description: _("Username");
                id: "username";
                focusable: true;
                bind($self.username);
                onEvent(enter, deliverEvent($self.eventSink, "Ok"),
                        $self.username);
              });
            });
          });
          
          // Password field
          widget(container_x, {
            style: "popupRow";
            hidden: $self.disablePassword;
            tableMode: true;
            
            widget(label, {
              caption: _("Password");
              align: right;
            });
            
            widget(container_z, {
              filterConstraintX: true;
              widget(quad, { style: "textBackdrop"; });
              widget(text, {
                style: "textInput";
                description: _("Password");
                id: "password";
                focusable: true;
                password: true;
                bind($self.password);
                onEvent(enter, deliverEvent($self.eventSink, "Ok"),
                        $self.password);
              });
            });
          });
          
          // Domain field (optional)
          widget(container_x, {
            style: "popupRow";
            hidden: $self.disableDomain;
            tableMode: true;
            
            widget(label, {
              caption: _("Domain");
              align: right;
            });
            
            widget(container_z, {
              filterConstraintX: true;
              widget(quad, { style: "textBackdrop"; });
              widget(text, {
                style: "textInput";
                description: _("Domain");
                id: "domain";
                focusable: true;
                bind($self.domain);
                onEvent(enter, deliverEvent($self.eventSink, "Ok"),
                        $self.domain);
              });
            });
          });
          
          // Remember me checkbox
          widget(container_x, {
            style: "popupRow";
            hidden: !$self.canRemember;
            tableMode: true;
            
            focusable: true;
            onEvent(activate, { toggle($self.rememberMe); });
            
            widget(label, {
              caption: _("Remember me");
              align: right;
            });
            
            widget(container_z, {
              filterConstraintX: true;
              widget(quad, {
                padding: -0.1em;
                alpha: isNavFocused() + isHovered() * 0.2;
                color: 0.5;
              });
              
              widget(icon, {
                align: left;
                source: select($self.rememberMe,
                               "skin://icons/ic_check_box_48px.svg",
                               "skin://icons/ic_check_box_outline_blank_48px.svg");
              });
            });
          });
        });
      });
      
      widget(container_x, {
        align: center;
        spacing: 2em;
        homogenous: true;
        
        popupButtonOK(deliverEvent($self.eventSink, "OK"), true, false);
        popupButtonCancel(deliverEvent($self.eventSink, "Cancel"), true, false);
      });
    });
  });
});
```

**Features**:

- Lock icon header with source identification
- Conditional fields (username, password, domain)
- Password masking
- "Remember me" checkbox
- Enter key submits form
- Table layout for alignment

#### Other Popup Types

**File Picker** (`filepicker.view`):

- File/directory selection
- Browse filesystem
- Path selection
- Navigation controls

**Text Input** (`textDialog.view`):

- Text entry dialogs
- Search input
- Configuration input
- Single-line text entry

**Resume Dialog** (`resume.view`):

- Media playback resume
- Continue/restart options
- Playback state management

### Popup Component Pattern

Popups follow a consistent structure defined in `popups/common.view`:

**Source Reference**: `glwskins/flat/popups/common.view`

#### PopupBackdrop Macro

Creates the semi-transparent background and shadow effect:

```view
#define PopupBackdrop() {
  widget(container_x, {
    filterConstraintX: true;
    filterConstraintY: true;
    
    widget(quad, { width: 0.2em; color: 0; });
    
    widget(container_y, {
      widget(quad, { height: 0.2em; color: 0; });
      widget(backdrop, {
        source: "pixmap:gradient:40,40,40:60,60,60";
        alpha: 0.5;
      });
      widget(quad, { height: 0.2em; color: 0; });
    });
    
    widget(quad, { width: 0.2em; color: 0; });
  });
}
```

**Design Pattern**:

- Black quads create shadow borders (0.2em)
- Gradient backdrop provides depth
- 50% alpha for semi-transparency
- `filterConstraintX/Y` stop the parent from using this widget's requested size.

#### Popup Button Macros

**Generic Button**:
```view
#define popupButton(EVENT, ENABLED, HIDDEN, CAPTION) {
  widget(container_z, {
    height: 2em;
    GridItemBevel();
    GridItemHighlight();
    
    hidden: HIDDEN;
    focusable: ENABLED;
    onEvent(activate, EVENT);
    
    widget(label, {
      padding: [0.5em, 0];
      align: center;
      caption: CAPTION;
      color: !isNavFocused();
    });
  });
}
```

**Convenience Macros**:
```view
#define popupButtonOK(EVENT, ENABLED, HIDDEN) {
  popupButton(EVENT, ENABLED, HIDDEN, _("Ok"));
}

#define popupButtonCancel(EVENT, ENABLED, HIDDEN) {
  popupButton(EVENT, ENABLED, HIDDEN, _("Cancel"));
}
```

**Features**:

- Consistent visual style (bevel and highlight)
- Conditional visibility and focusability
- Localized button text
- Focus-based color changes

#### Popup Styles

**Row Style**:
```view
style(popupRow, {
  padding: [0.5em, 0.25em];
  spacing: 1em;
});
```

**Text Backdrop Style**:
```view
style(textBackdrop, {
  color: 0;
  padding: [-0.1em, -0.1em];
});
```

**Group Container Macro**:
```view
#define popupGroup(BODY) {
  widget(container_z, {
    widget(quad, {
      color: 0;
      alpha: 0.9;
    });
    widget(container_x, {
      padding: 1em;
      BODY;
    });
  });
}
```

### Popup Event Handling

#### Event Sink Pattern

Popups use event sinks for bidirectional communication:

```view
onEvent(cancel, deliverEvent($self.eventSink));
onEvent(back,   deliverEvent($self.eventSink, "cancel"));

// Button click
popupButtonOK(deliverEvent($self.eventSink, "OK"), 0.5, !$self.ok);
popupButtonCancel(deliverEvent($self.eventSink, "Cancel"), 1.0, !$self.cancel);
```

**Event Flow**:

1. **Popup Creation**: Core creates popup with event sink
2. **User Interaction**: User clicks button or presses back
3. **Event Delivery**: `deliverEvent($self.eventSink, "action")` sends response
4. **Core Handling**: Event delivered to popup creator (plugin or core)
5. **Popup Removal**: Core removes popup from `$core.popups` array
6. **Automatic Cleanup**: Popup widget destroyed automatically

#### Click-Outside-to-Cancel Pattern

```view
widget(popup, {
  clickable: true;
  onEvent(click, deliverEvent($self.eventSink, "Cancel"), true, true, true);
  
  widget(container_z, {
    clickable: true;
    // Popup content - stops click propagation
  });
});
```

**How It Works**:

- Outer `popup` widget is clickable
- Click event delivers "Cancel" to event sink
- Inner `container_z` is also clickable (stops propagation)
- Clicking popup content doesn't trigger cancel
- Clicking outside popup content triggers cancel

#### Data Binding in Popups

```view
widget(text, {
  bind($self.username);
  onEvent(enter, deliverEvent($self.eventSink, "Ok"), $self.username);
});
```

**Binding Pattern**:

- `bind($self.username)` - Two-way data binding
- User input updates `$self.username`
- Changes reflected in popup object
- Event sink receives updated values
- Creator accesses final values after popup closes

## System Window Overlays

### Overview

System window overlays are conditional UI components that appear on demand, managed through state variables. Unlike modal popups, these windows can be toggled by user actions or system events and provide specialized functionality.

**Source Reference**: `glwskins/flat/universe.view` (lines 83-91)

### Log Window System

#### Purpose and Architecture

The log window provides real-time access to system logs and debug information, essential for troubleshooting and development.

**Source Reference**: `glwskins/flat/log.view`

#### Conditional Loading Pattern

```view
widget(loader, {
  autohide: true;
  source: select($ui.logwindow, "log.view", "");
});
```

**Location in universe.view**:
```view
widget(layer, {
  // Page system...
  // Popup system...
  
  // Log window overlay
  widget(loader, {
    autohide: true;
    source: select($ui.logwindow, "log.view", "");
  });
  
  // Other overlays...
});
```

**How It Works**:

1. **State Variable**: `$ui.logwindow` (boolean)
    - `true` - Log window visible
    - `false` - Log window hidden

2. **Conditional Source**: `select($ui.logwindow, "log.view", "")`
    - If `$ui.logwindow` is true → load `"log.view"`
    - If `$ui.logwindow` is false → load `""` (nothing)

3. **Autohide Attribute**: `autohide: true`
    - Automatically hides loader when source is empty
    - Automatically shows loader when source is valid
    - Manages widget lifecycle automatically

4. **Lifecycle**:
    - User triggers log window event
    - `$ui.logwindow` set to `true`
    - Loader loads `log.view`
    - Log window appears
    - User closes or presses back
    - `$ui.logwindow` set to `false`
    - Loader source becomes `""`
    - Log window automatically hidden and unloaded

#### Event Handling

**Toggle Activation**:
```view
onEvent(logwindow, {
  toggle($ui.logwindow);
});
```

- **Event**: `logwindow` (typically triggered by hotkey or menu)
- **Action**: `toggle($ui.logwindow)` - Flip boolean state
- **Effect**: Opens log window if closed, closes if open

**Back Button Handling**:
```view
onEvent(back, {
  $ui.logwindow = false;
}, $ui.logwindow);
```

- **Event**: `back` (back button or escape key)
- **Action**: `$ui.logwindow = false` - Close log window
- **Condition**: `$ui.logwindow` (third parameter)
    - Handler only active when log window is open
    - Prevents interfering with normal back navigation
    - Context-sensitive event handling

#### Log Window Implementation

**Complete Structure** (`log.view`):

```view
#import "skin://theme.view"

widget(container_z, {
  
  // Scrollable log content
  widget(container_x, {
    padding: [4, 0];
    widget(list_y, {
      id: "scrollable";
      bottomGravity: true;
      clipOffsetTop: 3em;
      scrollThresholdTop: 5em;
      scrollThresholdBottom: $ui.universeBottomHeight + 2em;
      clipOffsetBottom: $ui.universeBottomHeight;
      clipAlpha: 0.2;
      clipBlur: 1;
      
      cloner($core.logbuffer, label, {
        caption: $self.prefix + $self.message;
        ellipsize: true;
        font: "dataroot://res/fonts/UbuntuMono-Regular.ttf";
        size: 0.8em;
        
        color: translate($self.severity, [1,1,1],
                         "DEBUG", [0.5, 1, 0.5],
                         "INFO",  [1, 1, 0.5],
                         "ERROR", [1, 0.5, 0.5]);
      });
    });
  });
  
  // Scrollbar
  ScrollBar("scrollable", 3em, $ui.universeBottomHeight);
  
  // Header bar
  widget(container_y, {
    align: top;
    widget(container_z, {
      height: 3em;
      zoffset: 10;
      widget(quad, {
        color: 0;
        alpha: 0.2;
      });
      
      widget(container_x, {
        BackButton();
        
        widget(label, {
          filterConstraintX: true;
          padding: [4em, 0];
          align: center;
          caption: _("System log");
          size: 1.5em;
        });
      });
      
      widget(dummy, {
        width: 4em;
      });
    });
  });
});
```

**Key Features**:

1. **Data-Driven Log Display**:
    ```view
    cloner($core.logbuffer, label, {
      caption: $self.prefix + $self.message;
      color: translate($self.severity, [1,1,1],
                       "DEBUG", [0.5, 1, 0.5],
                       "INFO",  [1, 1, 0.5],
                       "ERROR", [1, 0.5, 0.5]);
    });
    ```

    - `$core.logbuffer` - Array of log entries from core
    - Each entry has `prefix`, `message`, and `severity`
    - Color-coded by severity (green=DEBUG, yellow=INFO, red=ERROR)
    - Monospace font for readability

2. **Bottom Gravity**:
    ```view
    bottomGravity: true;
    ```

    - New log entries appear at bottom
    - Auto-scrolls to latest entry
    - Similar to terminal/console behavior

3. **Clipping and Scrolling**:
    ```view
    clipOffsetTop: 3em;
    scrollThresholdTop: 5em;
    scrollThresholdBottom: $ui.universeBottomHeight + 2em;
    clipOffsetBottom: $ui.universeBottomHeight;
    clipAlpha: 0.2;
    clipBlur: 1;
    ```

    - Top clipping for header (3em)
    - Bottom clipping for playdeck area
    - Smooth fade at clip boundaries
    - Blur effect for visual polish

4. **Header with Back Button**:
    ```view
    BackButton();
    ```

    - Uses macro from `theme.view`
    - Closes log window when clicked
    - Consistent with other UI patterns

### On-Screen Keyboard (OSK)

#### Purpose and Architecture

The on-screen keyboard provides text input for devices without physical keyboards (TVs, set-top boxes, tablets).

**Source Reference**: `glwskins/flat/osk.view`

#### Conditional Loading Pattern

```view
widget(loader, {
  autohide: true;
  source: select($ui.osk.show, "osk.view", "");
});
```

**Location in universe.view**:
```view
widget(layer, {
  // Page system...
  // Popup system...
  // Log window...
  
  // On-screen keyboard overlay
  widget(loader, {
    autohide: true;
    source: select($ui.osk.show, "osk.view", "");
  });
});
```

**How It Works**:

1. **State Variable**: `$ui.osk.show` (boolean)
    - Managed automatically by Movian core
    - Set to `true` when the user activates a text widget (Enter/OK)
    - Set to `false` when keyboard dismissed

2. **Conditional Source**: `select($ui.osk.show, "osk.view", "")`
    - If `$ui.osk.show` is true → load `"osk.view"`
    - If `$ui.osk.show` is false → load `""` (nothing)

3. **Activation and Closing**:
    - The OSK opens when the user activates a text widget (Enter/OK)
    - Core sets `$ui.osk.show` to `true` while the OSK is open
    - The OSK closes when the user submits or cancels
    - Core sets `$ui.osk.show` to `false` when it closes

#### OSK State Management

**Global OSK Variables**:

The OSK view initializes and updates the shift state:

```view
$ui.osk.shift = 0;
$ui.osk.caps = 0;
$ui.osk.shifted = $ui.osk.shift ^^ $ui.osk.caps;
```

**State Variables**:

- `$ui.osk.show` - Keyboard visibility; the core sets this when it opens or closes the OSK
- `$ui.osk.shift` - Temporary shift state (next character only), maintained by the OSK view
- `$ui.osk.caps` - Caps lock state (persistent), maintained by the OSK view
- `$ui.osk.shifted` - Combined shift state (XOR of shift and caps), maintained by the OSK view
- `$ui.osk.title` - Title supplied by the core when opening the OSK
- `$ui.osk.text` - Input supplied by the core and updated by the text widget
- `$ui.osk.password` - Password mode supplied by the core
- `$ui.osk.eventSink` - Event sink supplied by the core for submit/cancel responses

#### OSK Implementation

**Complete Structure** (`osk.view`):

```view
#import "skin://osk/common.view"
#import "skin://popups/common.view"

// Initialize state
$ui.osk.shift = 0;
$ui.osk.caps = 0;
$ui.osk.shifted = $ui.osk.shift ^^ $ui.osk.caps;

// Keyboard layout selection
multiopt($view.path,
         $view.selopt,
         void,
         $core.glw.osk.userKeyboard,
         vectorize($core.glw.views.standard.osk),
         makeUri(_("Default"), "skin://osk/default.view")
         );

widget(popup, {
  clickable: true;
  onEvent(click, deliverEvent($ui.osk.eventSink, "Cancel"), true, true, true);
  
  widget(container_z, {
    clickable: true;
    PopupBackdrop();
    width: 30em;
    
    widget(container_y, {
      onEvent(cancel, deliverEvent($ui.osk.eventSink, "Cancel"));
      onEvent(back,   deliverEvent($ui.osk.eventSink, "Cancel"));
      navPositional: true;
      
      padding: 1em;
      spacing: 0.1em;
      
      // Title
      widget(label, {
        sizeScale: 1.5;
        caption: $ui.osk.title;
        shadow: true;
      });
      
      // Text input field with controls
      widget(container_x, {
        spacing: 0.1em;
        height: 2em;
        
        // Text input
        widget(container_z, {
          weight: 10;
          filterConstraintX: true;
          filterConstraintY: true;
          widget(quad, { color: 0; });
          widget(text, {
            password: $ui.osk.password;
            oskPassword: true;
            padding: [1em, 0];
            bind($ui.osk.text);
            sizeScale: 1.5;
            permanentCursor: true;
            id: "input";
          });
        });
        
        // Navigation buttons
        ACTION_ICON("skin://icons/ic_chevron_left_48px.svg",
                    targetedEvent("input", Left));
        
        ACTION_ICON("skin://icons/ic_chevron_right_48px.svg",
                    targetedEvent("input", Right));
        
        ACTION_ICON("skin://icons/ic_skip_previous_48px.svg", {
          $ui.osk.text = void;
        }, 1.5);
        
        ACTION_ICON("skin://icons/ic_cancel_48px.svg",
                    deliverEvent($ui.osk.eventSink, "Cancel"), 1.5);
        
        ACTION_ICON("skin://icons/ic_check_48px.svg",
                    deliverEvent($ui.osk.eventSink, "Ok"), 1.5);
      });
      
      // Keyboard layout loader
      widget(loader, {
        source: $view.path;
        time: 0;
      });
      
      // Layout selector
      widget(container_x, {
        height: 2em;
        spacing: 1em;
        
        space(6);
        
        ACTION("←", targetedEvent("opt", Decrease), 1, false, $view.canLayoutPrev);
        ACTION("→", targetedEvent("opt", Increase), 1, false, $view.canLayoutNext);
        
        widget(container_x, {
          weight: 6;
          filterConstraintX: true;
          widget(label, {
            caption: _("Keyboard layout:");
          });
          
          widget(deck, {
            $view.canLayoutPrev = canSelectPrevious();
            $view.canLayoutNext = canSelectNext();
            
            id: "opt";
            effect: blend;
            time: 0.1;
            
            cloner($view.selopt.options, label, {
              caption: $self.title;
            });
          });
        });
      });
    });
  });
});
```

**Key Features**:

1. **Text Input Field**:
    ```view
    widget(text, {
      password: $ui.osk.password;
      oskPassword: true;
      bind($ui.osk.text);
      permanentCursor: true;
    });
    ```

    - Bound to `$ui.osk.text` for two-way data flow
    - Password masking when `$ui.osk.password` is true
    - `oskPassword: true` - Special OSK mode
    - Permanent cursor for visibility

2. **Action Icons**:
    ```view
    ACTION_ICON("skin://icons/ic_chevron_left_48px.svg",
                targetedEvent("input", Left));
    ACTION_ICON("skin://icons/ic_chevron_right_48px.svg",
                targetedEvent("input", Right));
    ACTION_ICON("skin://icons/ic_skip_previous_48px.svg", {
      $ui.osk.text = void;
    }, 1.5);
    ACTION_ICON("skin://icons/ic_cancel_48px.svg",
                deliverEvent($ui.osk.eventSink, "Cancel"), 1.5);
    ACTION_ICON("skin://icons/ic_check_48px.svg",
                deliverEvent($ui.osk.eventSink, "Ok"), 1.5);
    ```

    - Cursor navigation (left/right arrows)
    - Clear text (skip previous icon)
    - Cancel (X icon)
    - Submit (checkmark icon)

3. **Dynamic Keyboard Layout**:
    ```view
    widget(loader, {
      source: $view.path;
      time: 0;
    });
    ```

    - Loads keyboard layout from `$view.path`
    - Multiple layouts supported (QWERTY, AZERTY, etc.)
    - User can switch layouts
    - Custom layouts via `$core.glw.osk.userKeyboard`

4. **Layout Selection**:
    ```view
    multiopt($view.path,
             $view.selopt,
             void,
             $core.glw.osk.userKeyboard,
             vectorize($core.glw.views.standard.osk),
             makeUri(_("Default"), "skin://osk/default.view")
             );
    ```

    - `multiopt` - Multi-option selector
    - User keyboard preferences
    - Standard system keyboards
    - Default fallback

5. **Shift and Caps Lock**:
    ```view
    $ui.osk.shift = 0;
    $ui.osk.caps = 0;
    $ui.osk.shifted = $ui.osk.shift ^^ $ui.osk.caps;
    ```

    - `shift` - Temporary uppercase (next char only)
    - `caps` - Caps lock (persistent uppercase)
    - `shifted` - XOR combination (either but not both)

#### OSK Event Handling

**Submit and Cancel**:
```view
onEvent(cancel, deliverEvent($ui.osk.eventSink, "Cancel"));
onEvent(back,   deliverEvent($ui.osk.eventSink, "Cancel"));

ACTION_ICON("skin://icons/ic_cancel_48px.svg",
            deliverEvent($ui.osk.eventSink, "Cancel"), 1.5);
ACTION_ICON("skin://icons/ic_check_48px.svg",
            deliverEvent($ui.osk.eventSink, "Ok"), 1.5);
```

**Event Flow**:

1. User types text using keyboard
2. Text bound to `$ui.osk.text`
3. User clicks OK or Cancel
4. Event delivered to `$ui.osk.eventSink`
5. Core receives response with final text
6. `$ui.osk.show` set to `false`
7. Keyboard automatically closes

#### OSK Integration

**Activation and Closing**:

- The OSK opens when a text widget is activated with Enter/OK; focus or mouse click alone does not open it
- It closes when the user submits or cancels

**Manual Activation** (from plugins):
```javascript
var popup = require('native/popup');
var res = popup.textDialog('Enter search query', true, true);

if (res && !res.rejected) {
  var enteredText = res.input;
}
```

### System Window Characteristics

**Common Patterns**:

1. **Conditional Loading**:
    ```view
    widget(loader, {
      autohide: true;
      source: select($condition, "window.view", "");
    });
    ```

2. **State Variable Management**:
    - Boolean state variables (`$ui.logwindow`, `$ui.osk.show`)
    - Toggle functions for user control
    - Automatic management by core system

3. **Event-Based Control**:
    - Global events for activation
    - Context-sensitive back button handling
    - Event sinks for communication

4. **Z-Order Placement**:
    - Rendered in `layer` widget above pages
    - Below system overlays (volume, clock)
    - Proper stacking for modal behavior

5. **Autohide Attribute**:
    - Shows or hides the loader based on its source

## Playdeck System and Media Adaptation

### Overview

The **playdeck system** provides controls and information for active media playback. It selects a view by **media type** (tracks or radio) and **device orientation** (landscape or portrait).

**Source Reference**: `glwskins/flat/universe.view` (lines 106-112), `glwskins/flat/playdecks/`

### Core Architecture

#### Integration in universe.view

The playdeck system is integrated into the main UI hierarchy as a conditional overlay:

```view
widget(loader, {
  autohide: true;
  source: translate($core.media.current.type, "",
    "tracks", "playdecks/" + $ui.orientation + "/tracks.view",
    "radio",  "playdecks/" + $ui.orientation + "/radio.view"
  );
});
```

**Location in Hierarchy**:

- Positioned within the main `underscan` container
- Drawn after the layer that holds pages and popups, at the bottom of the screen

**Key Attributes**:

- `autohide: true` - Automatically shows/hides based on media playback state
- Dynamic source path construction based on media type and orientation
- Seamless appearance/disappearance when media starts/stops

### Multi-Dimensional Adaptation System

The playdeck system uses a **two-dimensional adaptation matrix** to select the appropriate UI:

```mermaid
graph TB
    A[Media Playback Active] --> B{Media Type?}
    B -->|tracks| C{Orientation?}
    B -->|radio| D{Orientation?}
    B -->|none/other| E[No Playdeck]
    
    C -->|landscape| F[playdecks/landscape/tracks.view]
    C -->|portrait| G[playdecks/portrait/tracks.view]
    
    D -->|landscape| H[playdecks/landscape/radio.view]
    D -->|portrait| I[playdecks/portrait/radio.view]
    
    F --> J[Full Controls + Seek]
    G --> J
    H --> K[Same buttons, no seek bar]
    I --> K
```

#### Dimension 1: Media Type Detection

**Media Type Variable**: `$core.media.current.type`

The `translate()` function provides multi-way conditional loading:

```view
translate($core.media.current.type, "",
  "tracks", "playdecks/" + $ui.orientation + "/tracks.view",
  "radio",  "playdecks/" + $ui.orientation + "/radio.view"
);
```

**Translation Function Syntax**:
```view
translate(value, default, match1, result1, match2, result2, ...)
```

**Parameters**:

- **`value`**: `$core.media.current.type` - Current media type from core system
- **`default`**: `""` (empty string) - No playdeck when no media playing
- **`match1, result1`**: `"tracks"`, `"playdecks/..." + "/tracks.view"` - Track playback
- **`match2, result2`**: `"radio"`, `"playdecks/..." + "/radio.view"` - Radio streaming

**Media Type Characteristics**:

**`"tracks"` - Audio Track Playback**:

- **Use Case**: Local files, streaming music, podcasts, audiobooks
- **Features**: Full playback controls with seeking capability
- **UI Elements**:
    - Seek bar with time display
    - Previous/next track buttons
    - Play/pause toggle
    - Shuffle and repeat controls
    - Album artwork display
    - Track metadata (artist, title, album)
    - Duration and current position

**`"radio"` - Radio Stream Playback**:

- **Use Case**: Internet radio, live streams, continuous broadcasts
- **Features**: The same button set as tracks, without a seek bar or time display
- **UI Elements**:
    - Play/pause toggle
    - Station information
    - Current program/song info
    - Album artwork (if available)
    - No seek bar (streams are live)

**`""` (empty) - No Media**:

- **Condition**: No active media playback
- **Behavior**: Playdeck hidden via `autohide: true`
- **Result**: Clean UI without media controls

#### Dimension 2: Orientation Detection

**Orientation Variable**: `$ui.orientation`

Defined in `universe.view` global configuration:

```view
$ui.orientation = select($ui.aspect > 1, "landscape", "portrait");
```

**Calculation Logic**:

- **`$ui.aspect`**: Screen aspect ratio (width ÷ height)
- **`> 1`**: Width greater than height → `"landscape"`
- **`≤ 1`**: Height greater than or equal to width → `"portrait"`

**Orientation Characteristics**:

**Landscape Mode** (`$ui.aspect > 1`):

- **Typical Devices**: TVs, desktop monitors, tablets in horizontal position
- **Screen Dimensions**: Wider than tall (e.g., 16:9, 21:9)
- **Layout Strategy**: Horizontal arrangement with controls on left, info on right
- **Space Utilization**: Maximize horizontal space for controls and metadata

**Portrait Mode** (`$ui.aspect ≤ 1`):

- **Typical Devices**: Smartphones, tablets in vertical position
- **Screen Dimensions**: Taller than wide (e.g., 9:16, 9:18)
- **Layout Strategy**: Vertical stacking with controls centered
- **Space Utilization**: Compact vertical layout with essential controls

### Directory Structure and File Organization

```
playdecks/
├── playdeck_include.view          # Shared macros and components
├── landscape/                     # Horizontal orientation layouts
│   ├── tracks.view               # Full track controls (landscape)
│   └── radio.view                # Radio controls (landscape)
└── portrait/                      # Vertical orientation layouts
    ├── tracks.view               # Full track controls (portrait)
    └── radio.view                # Radio controls (portrait)
```

**File Naming Convention**:

- **Directory**: Orientation name (`landscape/`, `portrait/`)
- **Filename**: Media type name (`tracks.view`, `radio.view`)
- **Shared**: Common components in root (`playdeck_include.view`)

### Shared Component System: playdeck_include.view

#### Purpose and Architecture

The `playdeck_include.view` file provides **reusable macros and components** shared across all playdeck variants, ensuring consistent behavior and reducing code duplication.

**Source Reference**: `glwskins/flat/playdecks/playdeck_include.view`

**Import Pattern**:
```view
#import "skin://playdecks/playdeck_include.view"
```

All playdeck view files import this shared component library.

#### Macro Definitions

**1. PLAYDECK_BUTTON - Standard Control Button**

```view
#define PLAYDECK_BUTTON(ICON, EVENT, ENABLED) {
  widget(container_z, {
    style: "playdeckButtonContainer";
    onEvent(activate, EVENT);
    clickable: ENABLED;

    GridItemHighlight2();

    widget(icon, {
      style: "playdeckButtonIcon";
      source: ICON;
      alpha: 0.7 * iir(ENABLED, 8) + 0.3;
    });
  });
}
```

**Parameters**:

- **`ICON`**: Icon file path (e.g., `"skin://icons/ic_play_arrow_48px.svg"`)
- **`EVENT`**: Action to perform on activation (e.g., `deliverEvent(...)`)
- **`ENABLED`**: Boolean condition for button availability

**Features**:

- **Visual Feedback**: `GridItemHighlight2()` macro for hover/focus states
- **Conditional Opacity**: Disabled buttons shown at 30% opacity, enabled fade to 100%
- **Smooth Transitions**: `iir(ENABLED, 8)` provides smooth enable/disable animation
- **Clickable State**: Button only responds to clicks when enabled

**Usage Example**:
```view
PLAYDECK_BUTTON("skin://icons/ic_skip_next_48px.svg",
                deliverEvent($core.media.current.eventSink, "NextTrack"),
                $core.media.current.canSkipForward);
```

**2. PLAYDECK_BUTTON2 - Alternative Button Style**

```view
#define PLAYDECK_BUTTON2(ICON, EVENT, ENABLED) {
  widget(container_z, {
    style: "playdeckButtonContainer";
    onEvent(activate, EVENT);
    clickable: ENABLED;

    GridItemHighlight2();

    widget(icon, {
      style: "playdeckButtonIcon";
      source: ICON;
      alpha: iir(ENABLED, 4);
    });
  });
}
```

**Differences from PLAYDECK_BUTTON**:

- **Faster Animation**: divisor 4 responds faster than divisor 8; smaller divisors transition faster
- **Binary Opacity**: Fully visible when enabled, fully hidden when disabled
- **No Minimum Opacity**: Disabled buttons completely invisible

**Use Case**: Buttons that should completely disappear when unavailable (e.g., "show more" button)

**3. PLAYDECK_BUTTON_TOGGLE - Toggle State Button**

```view
#define PLAYDECK_BUTTON_TOGGLE(ICON, VALUE, ENABLED) {
  widget(container_z, {
    style: "playdeckButtonContainer";
    onEvent(activate, {
      toggle(VALUE);
    });

    clickable: ENABLED;

    GridItemHighlight2();

    widget(icon, {
      style: "playdeckButtonIcon";
      source: ICON;
      color: select(VALUE, 1, 0.3);
      alpha: 0.7 * iir(ENABLED, 8) + 0.3;
    });
  });
}
```

**Parameters**:

- **`ICON`**: Icon file path
- **`VALUE`**: Boolean variable to toggle (e.g., `$core.media.current.repeat`)
- **`ENABLED`**: Whether toggle is available

**Features**:

- **Automatic Toggle**: `toggle(VALUE)` flips boolean state on activation
- **Visual State Indication**: 
    - Active (VALUE = true): Full color (color: 1)
    - Inactive (VALUE = false): Dimmed (color: 0.3)
- **Conditional Availability**: Respects ENABLED parameter

**Usage Example**:
```view
PLAYDECK_BUTTON_TOGGLE("dataroot://res/svg/Repeat.svg",
                       $core.media.current.repeat,
                       $core.media.current.canRepeat);
```

**4. PLAYDECK_BUTTON_ROW - Complete Control Set**

```view
#define PLAYDECK_BUTTON_ROW() {
  PLAYDECK_BUTTON("skin://icons/ic_list_48px.svg",
                  navOpen("playqueue:"),
                  $core.playqueue.active);

  PLAYDECK_BUTTON("skin://icons/ic_skip_previous_48px.svg",
                  deliverEvent($core.media.current.eventSink, "PreviousTrack"),
                  $core.media.current.canSkipBackward);

  PLAYDECK_BUTTON(translate($core.media.current.playstatus,
                            "skin://icons/ic_pause_48px.svg",
                            "pause",
                            "skin://icons/ic_play_arrow_48px.svg"),
                  deliverEvent($core.media.current.eventSink, "PlayPause"),
                  $core.media.current.canPause);

  PLAYDECK_BUTTON("skin://icons/ic_skip_next_48px.svg",
                  deliverEvent($core.media.current.eventSink, "NextTrack"),
                  $core.media.current.canSkipForward);

  PLAYDECK_BUTTON_TOGGLE("dataroot://res/svg/Repeat.svg",
                         $core.media.current.repeat,
                         $core.media.current.canRepeat);

  PLAYDECK_BUTTON_TOGGLE("dataroot://res/svg/Shuffle.svg",
                         $core.media.current.shuffle,
                         $core.media.current.canShuffle);
}
```

**Complete Control Set**:

1. **Play Queue Button**:
    - Opens playback queue view
    - Enabled when queue is active
    - Icon: List icon

2. **Previous Track Button**:
    - Skips to previous track
    - Enabled when backward skip available
    - Icon: Skip previous icon

3. **Play/Pause Button**:
    - Toggles playback state
    - **Dynamic Icon**: Shows pause icon when playing, play icon when paused
    - Uses `translate()` to switch icons based on `$core.media.current.playstatus`
    - Enabled when pause capability available

4. **Next Track Button**:
    - Skips to next track
    - Enabled when forward skip available
    - Icon: Skip next icon

5. **Repeat Toggle**:
    - Turns repeat on and off
    - Visual indication of active state
    - Icon: Repeat symbol

6. **Shuffle Toggle**:
    - Enables/disables shuffle mode
    - Visual indication of active state
    - Icon: Shuffle symbol

**5. PLAYDECK_BUTTONS - Expandable Button Container**

```view
#define PLAYDECK_BUTTONS() {
  widget(deck, {
    PLAYDECK_BUTTON2("skin://icons/ic_more_horiz_48px.svg",
                     {
                       $ui.showAllPlaydeckButtons = 1;
                     }, $ui.showTopIcons);

    widget(container_x, {
      PLAYDECK_BUTTON_ROW();
    });

    page: $ui.showAllPlaydeckButtons;
  });
}
```

**Deck Widget Behavior**:

- **Page 0**: Shows "more" button (collapsed state)
- **Page 1**: Shows full button row (expanded state)
- **Page Control**: `$ui.showAllPlaydeckButtons` variable

**Interaction Flow**:

1. **Initial State**: Deck shows page 0 (more button)
2. **User Clicks More**: `$ui.showAllPlaydeckButtons = 1`
3. **Deck Switches**: Animates to page 1 (full controls)
4. **User Clicks Label**: `$ui.showAllPlaydeckButtons = 0` (in playdeck views)
5. **Deck Returns**: Animates back to page 0

**Purpose**: Space-saving design for compact layouts

### Media System Integration

#### Core Media Variables

The playdeck system integrates with Movian's core media system through the `$core.media.current` object:

**Playback State**:
```view
$core.media.current.type              // Media type: "tracks", "radio", etc.
$core.media.current.playstatus        // "play", "pause", "stop"
$core.media.current.currenttime       // Current position (seconds)
```

**Capabilities**:
```view
$core.media.current.canPause          // Can pause playback
$core.media.current.canSeek           // Can seek within media
$core.media.current.canSkipForward    // Can skip to next
$core.media.current.canSkipBackward   // Can skip to previous
$core.media.current.canRepeat         // Repeat mode available
$core.media.current.canShuffle        // Shuffle mode available
```

**Metadata**:
```view
$core.media.current.metadata.title         // Track/stream title
$core.media.current.metadata.artist        // Artist name
$core.media.current.metadata.album         // Album name
$core.media.current.metadata.album_art     // Album artwork URL
$core.media.current.metadata.duration      // Total duration (seconds)
```

**Control Interface**:
```view
$core.media.current.eventSink         // Event delivery target
$core.media.current.repeat            // Repeat mode state (boolean)
$core.media.current.shuffle           // Shuffle mode state (boolean)
```

**Radio-Specific**:
```view
$core.media.current.radioinfo         // Current program/song info
```

**Play Queue**:
```view
$core.playqueue.active                // Play queue available
```

#### Event Delivery System

**deliverEvent() Function**:
```view
deliverEvent($core.media.current.eventSink, "EventName")
```

**Common Media Events**:

- **`"PlayPause"`**: Toggle play/pause state
- **`"NextTrack"`**: Skip to next track
- **`"PreviousTrack"`**: Skip to previous track
- **`"Stop"`**: Stop playback
- **`"SeekForward"` / `"SeekReverse"`**: Move the seek position without a parameter

**Example Usage**:
```view
onEvent(activate, deliverEvent($core.media.current.eventSink, "PlayPause"));
```

### Landscape Layout Implementation

#### Tracks View (Landscape)

**Source Reference**: `glwskins/flat/playdecks/landscape/tracks.view`

**Layout Strategy**: Horizontal bar at bottom of screen with controls on left, metadata in center, seek bar, and album art on right.

**Complete Structure**:
```view
#import "skin://playdecks/playdeck_include.view"

style(playdeckButtonContainer, {
  width: 2em;
});

widget(container_z, {
  widget(quad, {
    color: 0;
    alpha: 0.8;
  });

  widget(container_x, {
    height: 2em;
    padding: [0.5em, 0, 2em, 1];

    PLAYDECK_BUTTONS();

    widget(dummy, {
      width: 0.5em;
    });

    widget(label, {
      clickable: true;
      focusOnClick: false;
      onEvent(activate, {
        $ui.showAllPlaydeckButtons = 0;
      });

      maxWidth: $ui.width / 3;
      caption: join(" • ",
                    $core.media.current.metadata.artist,
                    $core.media.current.metadata.title);
      style: "playdeckText";
    });

    widget(label, {
      hidden: !$core.media.current.canSeek;
      width: 4em;
      caption: value2duration($view.tentativeSeekPosition ??
                              $core.media.current.currenttime);
      align: right;
      padding:[0,0,0.5em,0];
    });

    widget(container_z, {
      hidden: !$core.media.current.canSeek;
      widget(container_y, {
        align: center;
        widget(container_z, {
          height: 3;
          widget(container_y, {
            padding: 1;
            widget(quad, {
              alpha: 0.3;
              additive: true;
            });
          });
        });
      });

      widget(slider_x, {
        knobOverEdges: true;
        tentative: $view.tentativeSeekPosition;
        alwaysGrabKnob: true;
        clickable: true;
        bind($core.media.current.currenttime);
        max: $core.media.current.metadata.duration;
        widget(icon, {
          source: "skin://icons/dot.png";
        });
        widget(container_y, {
          space(1);
          widget(quad, {
            height: 3;
            alpha: 0.9;
            additive: true;
          });
          space(1);
        });
      });
    });

    widget(label, {
      hidden: !$core.media.current.canSeek;
      width: 3em;
      caption: value2duration($core.media.current.metadata.duration);
      padding:[0.5em,0,0,0];
    });

    widget(container_x, {
      hidden: isVoid($core.media.current.metadata.album_art);
      width: 5em;
      padding: [0, -4em, 0, 0];
      widget(image, {
        zoffset: 100;
        source: $core.media.current.metadata.album_art;
      });
    });
  });
});
```

**Component Breakdown**:

1. **Background Layer**:
    ```view
    widget(quad, {
      color: 0;      // Black
      alpha: 0.8;    // 80% opacity
    });
    ```

    - Semi-transparent black background
    - Ensures text readability over any content

2. **Control Buttons** (Left):
    ```view
    PLAYDECK_BUTTONS();
    ```

    - Expandable button deck
    - Compact "more" button or full control row

3. **Metadata Display** (Center-Left):
    ```view
    widget(label, {
      maxWidth: $ui.width / 3;
      caption: join(" • ", artist, title);
    });
    ```

    - Artist and title separated by bullet
    - Clickable to collapse button deck
    - Limited to 1/3 screen width

4. **Current Time** (Center):
    ```view
    widget(label, {
      hidden: !$core.media.current.canSeek;
      caption: value2duration($view.tentativeSeekPosition ?? currenttime);
    });
    ```

    - Shows current playback position
    - Updates during seeking (tentative position)
    - Hidden for non-seekable media

5. **Seek Bar** (Center):
    ```view
    widget(slider_x, {
      bind($core.media.current.currenttime);
      max: $core.media.current.metadata.duration;
      tentative: $view.tentativeSeekPosition;
    });
    ```

    - Interactive seek control
    - Bound to current time
    - Tentative position preview during drag

6. **Total Duration** (Center-Right):
    ```view
    widget(label, {
      caption: value2duration(duration);
    });
    ```

    - Total track duration
    - Fixed position on right of seek bar

7. **Album Artwork** (Right):
    ```view
    widget(image, {
      zoffset: 100;
      source: $core.media.current.metadata.album_art;
    });
    ```

    - Elevated z-order (appears above other elements)
    - Hidden if no artwork available
    - Negative padding creates overlap effect

#### Radio View (Landscape)

**Source Reference**: `glwskins/flat/playdecks/landscape/radio.view`

**Differences from Tracks View**:

- **No Seek Bar**: Radio streams are live, seeking not applicable
- **Simplified Metadata**: Title and radio info instead of artist/title
- **Lighter Background**: `alpha: 0.2` vs. `0.8` for less intrusive appearance
- **No Time Display**: Current time and duration not relevant for streams

**Key Sections**:
```view
widget(label, {
  caption: join(" • ",
                $core.media.current.metadata.title,
                $core.media.current.radioinfo),
});
```

### Portrait Layout Implementation

#### Tracks View (Portrait)

**Source Reference**: `glwskins/flat/playdecks/portrait/tracks.view`

**Layout Strategy**: Vertical stacking with background artwork, centered controls, and metadata overlay.

**Key Differences from Landscape**:

1. **Background Artwork**:
    ```view
    widget(image, {
      aspectConstraint: true;
      alpha: 0.5;
      source: $core.media.current.metadata.album_art;
    });
    ```

    - Background image on the left, keeping its aspect ratio
    - 50% opacity for subtle effect
    - Aspect ratio maintained

2. **Vertical Layout**:
    ```view
    widget(container_y, {
      align: center;
      height: 4em;
     
      // Controls row
      widget(container_x, {
        PLAYDECK_BUTTON_ROW();
      });
     
      // Metadata label
      widget(label, { ... });
     
      // Seek bar and times
      widget(container_x, { ... });
    });
    ```

3. **Centered Controls**:
    - Buttons arranged horizontally in center
    - Metadata below controls
    - Seek bar at bottom

4. **Text Shadows**:
    ```view
    widget(label, {
      shadow: true;
    });
    ```

    - Ensures readability over background artwork

5. **Compact Button Sizing**:
    ```view
    style(playdeckButtonContainer, {
      width: 2em;
      height: 2em;
    });
   
    style(playdeckButtonIcon, {
      size: 1.2em;
    });
    ```

    - Smaller buttons for limited horizontal space

#### Radio View (Portrait)

**Source Reference**: `glwskins/flat/playdecks/portrait/radio.view`

**Similar to Portrait Tracks** but:

- No seek bar or time displays
- Simplified metadata (title + radio info)
- Same background artwork treatment
- Same vertical layout strategy

### Adaptation Patterns and Best Practices

#### Responsive Design Principles

**1. Conditional Element Visibility**:
```view
hidden: !$core.media.current.canSeek;
hidden: isVoid($core.media.current.metadata.album_art);
```

- Show/hide elements based on capabilities
- Graceful degradation for missing data

**2. Dynamic Sizing**:
```view
maxWidth: $ui.width / 3;
width: select($ui.aspect > 1, $ui.width / 2, $ui.width - 4em);
```

- Proportional sizing based on screen dimensions
- Aspect ratio-aware calculations

**3. Orientation-Specific Styling**:
```view
// In landscape/tracks.view
style(playdeckButtonContainer, {
  width: 2em;
});

// In portrait/tracks.view
style(playdeckButtonContainer, {
  width: 2em;
  height: 2em;
});
```

- Override styles per orientation
- Optimize for available space

**4. Smooth State Transitions**:
```view
alpha: iir($core.media.current.canSeek, 8);
alpha: 0.7 * iir(ENABLED, 8) + 0.3;
```

- Use `iir()` for smooth animations
- Prevent jarring state changes

#### Common Customization Patterns

**Adding Custom Controls**:
```view
// Add this control inside PLAYDECK_BUTTON_ROW() in playdeck_include.view
PLAYDECK_BUTTON("skin://icons/ic_stop_48px.svg",
                deliverEvent($core.media.current.eventSink, "Stop"),
                true);
```

**Alternative Metadata Display**:
```view
widget(container_y, {
  widget(label, {
    caption: $core.media.current.metadata.title;
    style: "playdeckTitleLarge";
  });
  widget(label, {
    caption: $core.media.current.metadata.artist;
    style: "playdeckArtistSmall";
  });
});
```

**Custom Seek Bar Styling**:
```view
widget(slider_x, {
  bind($core.media.current.currenttime);
  max: $core.media.current.metadata.duration;
  
  // The first child is the knob.
  widget(icon, {
    source: "skin://icons/dot.png";
  });
  
  // The second child is the track.
  widget(container_y, {
    space(1);
    widget(quad, {
      color: $ui.color1;
      height: 5;
    });
    space(1);
  });
});
```

**Conditional Layout Switching**:
```view
widget(deck, {
  // Compact layout
  widget(container_x, {
    // Minimal controls
  });
  
  // Expanded layout
  widget(container_y, {
    // Full controls with metadata
  });
  
  page: $ui.playdeckExpanded;
});
```

### Performance Considerations

**Update Patterns**:

- Bind directly to media variables: `bind($core.media.current.currenttime)`
- Use `iir()` for smooth changes
- Use `hidden` for an existing component that should remain loaded; use a loader for conditional source selection

**Resource Management**:

- Album artwork loaded on-demand
- Automatic cleanup when media stops (via `autohide`)
- Shared macros reduce code duplication

**Layout and Rendering Attributes**:

- `filterConstraintX/Y` changes how parent layout constraints are applied; it is not a speed setting


## Notification System

### Overview

The notification system provides **non-intrusive user feedback** through messages placed in the bottom column. Core notification properties include text, type, and an optional icon; automatic removal depends on the delay supplied by the caller.

**Source Reference**: `glwskins/flat/universe.view` (lines 114-145)

### Notification Architecture: `cloner($core.notifications.nodes, container_z, { ... })`

#### Core Implementation

```view
widget(container_y, {
  cloner($core.notifications.nodes, container_z, {
    widget(quad, {
      color: 0;
      alpha: 0.6;
    });

    widget(label, {
      padding: [2em, 0.5em];
      caption: $self.text;
    });
  });
});
```

#### How the Notification System Works

**Data Source**: `$core.notifications.nodes`

- **Type**: Array of notification objects managed by Movian core
- **Content**: Each element represents an active notification message
- **Lifecycle**: Core adds and removes notifications; a nonzero delay supplied by the caller sets the removal timer
- **Location**: Notifications occupy the bottom column within underscan

**Per-item container**: `container_z`

- **Purpose**: Contains one notification's background and text
- **Parent container**: `container_y` stacks notification items vertically
- **Ordering**: New items are appended at the bottom

#### Notification Context Variables

Within the notification cloner template, the `$self` variable provides access to notification data:

**`$self` - Current Notification Object**:
```text
$self.text              // Notification message text (string)
$self.icon              // Optional icon path
$self.type              // Notification type: "info", "warning", or "error"
```

**Primary Property**: `$self.text`

- Contains the notification message to display
- Supports localized strings
- Can include dynamic content (file names, counts, etc.)

#### Visual Design and Styling

**Background Layer**:
```view
widget(quad, {
  color: 0;        // Black background
  alpha: 0.6;      // 60% opacity for semi-transparency
});
```

**Design Rationale**:

- **Semi-transparent**: Allows underlying content to remain partially visible
- **Dark background**: Ensures text readability on any content
- **Subtle presence**: Non-intrusive, doesn't block important UI elements

**Text Layer**:
```view
widget(label, {
  padding: [2em, 0.5em];    // [horizontal, vertical] padding
  caption: $self.text;       // Notification message
});
```

**Text Characteristics**:

- **Padding**: Generous padding for readability and touch targets
- **Alignment**: Default left alignment (can be customized)
- **Color**: Inherits default text color (typically white)
- **Font**: Uses default UI font
- **Wrapping**: Automatically wraps long messages

#### Notification Lifecycle

**Creation Flow**:
```mermaid
sequenceDiagram
    participant Core as Movian Core
    participant Array as $core.notifications.nodes
    participant Cloner as Notification Cloner
    participant UI as Screen Display
    
    Core->>Array: Add notification object
    Array->>Cloner: Trigger cloner update
    Cloner->>UI: Create notification widget
    UI->>UI: Display notification
    Note over UI: Removal timer exists only when a nonzero delay was supplied
    Core->>Array: Remove notification object
    Array->>Cloner: Trigger cloner update
    Cloner->>UI: Destroy notification widget
```

**Timeline Example**:
```
t=0.0s: Caller adds a notification to $core.notifications.nodes
        Cloner creates a widget
        The caller may supply a nonzero delay in seconds

t=caller-supplied delay: Core removes the notification from the array
        Cloner destroys the widget
```

#### Notification Use Cases

**Status Messages**:
```
"Settings saved successfully"
"Playlist updated"
"Bookmark added"
```

**Error Notifications**:
```
"Failed to connect to server"
"File not found"
"Invalid format"
```

**System Alerts**:
```
"Low disk space"
"Update available"
"Network connection lost"
```

**Progress Updates**:
```
"Downloading metadata..."
"Scanning library..."
"Processing files..."
```

#### Customization Patterns

**Enhanced Notification with Icon**:
```view
cloner($core.notifications.nodes, container_z, {
  widget(container_z, {
    widget(quad, {
      color: 0;
      alpha: 0.6;
    });
    
    widget(container_x, {
      padding: [1em, 0.5em];
      spacing: 1em;
      
      // Icon (if provided)
      widget(icon, {
        hidden: !$self.icon;
        source: $self.icon;
        size: 2em;
        color: 1;
      });
      
      // Message text
      widget(label, {
        padding: [1em, 0];
        caption: $self.text;
      });
    });
  });
});
```

**Type-Based Styling**:
```view
cloner($core.notifications.nodes, container_z, {
  widget(container_z, {
    widget(quad, {
      color: translate($self.type, 0,
                       "error", [1, 0, 0],
                       "warning", [1, 1, 0]);
      alpha: 0.6;
    });
    
    widget(label, {
      padding: [2em, 0.5em];
      caption: $self.text;
    });
  });
});
```

**Optional Alpha Styling**:
This expression changes only the transparency; it does not animate the notification.
```view
cloner($core.notifications.nodes, container_z, {
  widget(container_z, {
    alpha: iir(1, 8);  // Smooth fade-in
    
    widget(quad, {
      color: 0;
      alpha: 0.6;
    });
    
    widget(label, {
      padding: [2em, 0.5em];
      caption: $self.text;
    });
  });
});
```

#### Integration in universe.view

**Location in Hierarchy**:
```view
widget(underscan, {
  widget(container_z, {
    // Pages and main content...
    
    // One container_z per notification; this container_y stacks them
    cloner($core.notifications.nodes, container_z, {
      // Notification implementation...
    });
    
    // One container_z per copy operation; this container_y stacks them
    cloner($core.clipboard.copyprogress, container_z, {
      // Progress implementation...
    });
  });
});
```

**Z-Order Positioning**:

- Notifications and clipboard progress are in the bottom column, below the playdeck
- That bottom column follows the layer containing pages, popups, log, and keyboard in `universe.view`
- Multiple notifications stack vertically in the parent `container_y`
- The column is aligned at the bottom of the underscan area

## Progress Indicator System

### Overview

The progress indicator system provides **real-time visual feedback** for long-running operations through progress bars and status messages. Unlike notifications, progress indicators remain visible throughout the operation and update dynamically as work progresses.

**Source Reference**: `glwskins/flat/universe.view` (lines 128-154)

### Clipboard Progress: `cloner($core.clipboard.copyprogress, container_z, { ... })`

#### Core Implementation

```view
widget(container_y, {
  cloner($core.clipboard.copyprogress, container_z, {
    widget(quad, {
      color: 0;
      alpha: 0.6;
    });
    
    widget(container_x, {
      padding: [2em, 0.5em]; // [horizontal, vertical]
      spacing: 2em;

      widget(label, {
        caption: fmt(_("Copying %d files"), $self.files);
      });

      widget(container_y, {
        space(1);
        widget(container_z, {
          widget(quad, { color: 0; });
          widget(bar, {
            fill: $self.completed / $self.total;
            color1: 1;
            color2: 1;
          });
        });
        space(1);
      });
    });
  });
});
```

#### How the Progress System Works

**Data Source**: `$core.clipboard.copyprogress`

- **Type**: Array of active clipboard file-copy operations managed by Movian core
- **Content**: Each element represents one copy operation
- **Lifecycle**: Added when a copy starts, removed when it completes
- **Updates**: `completed` and `total` contain byte counts; `completed` advances as chunks are copied

**Per-item container**: `container_z`

- **Purpose**: Contains one progress bar
- **Parent container**: `container_y` stacks progress items vertically
- **Ordering**: New items are appended at the bottom

#### Progress Context Variables

Within the progress cloner template, the `$self` variable provides access to operation data:

**`$self` - Current Progress Object**:
```text
$self.files             // Total number of files
$self.completed         // Bytes copied so far
$self.total             // Total bytes to copy
```

**Primary Properties**:

- **`$self.files`**: Used for status message ("Copying X files")
- **`$self.completed`**: Numerator for progress calculation
- **`$self.total`**: Denominator for progress calculation

#### Visual Structure and Components

**1. Background Container**:
```view
quad({
  color: 0;        // Black background
  alpha: 0.6;      // 60% opacity
});
```

**Purpose**: Provides contrast for text and progress bar visibility

**2. Horizontal Layout Container**:
```view
hbox({
  margin: [2em, 0.5em];    // [horizontal, vertical] margin
  spacing: 2em;             // Space between label and progress bar
  // ...
});
```

**Layout**:

- **Left side**: Status label with file count
- **Right side**: Progress bar
- **Spacing**: 2em gap between components

**3. Status Label**:
```view
label({
  caption: fmt(_("Copying %d files"), $self.files);
});
```

**Features**:

- **Localization**: `_()` function for translation support
- **Dynamic Content**: `fmt()` function for string formatting
- **File Count**: Shows total number of files being copied
- **Updates**: Automatically updates if `$self.files` changes

**4. Progress Bar Container**:
```view
vbox({
  space(1);              // Vertical centering (top spacer)
  zbox({
    quad({ color: 0; }); // Progress bar background
    bar({
      fill: $self.completed / $self.total;
      color1: 1;
      color2: 1;
    });
  });
  space(1);              // Vertical centering (bottom spacer)
});
```

**Structure**:

- **Vertical box**: Centers progress bar vertically
- **Z-box**: Layers background and fill bar
- **Background quad**: Dark background for unfilled portion
- **Bar widget**: Animated fill indicator

#### Progress Bar Calculation

**Fill Formula**:
```view
fill: $self.completed / $self.total;
```

**Calculation Details**:

- **`fill`**: Bar fill percentage (0.0 to 1.0)
- **`$self.completed`**: Number of bytes copied so far
- **`$self.total`**: Total number of bytes to copy
- **Result**: Decimal value representing completion percentage

**Example Calculations**:
```
Illustrative byte-count examples; transfer durations vary:
- 50 MB of 100 MB copied: `fill = 0.5` (50%)
- 750 MB of 1000 MB copied: `fill = 0.75` (75%)
- 1 MB of 500 MB copied: `fill = 0.002` (0.2%)
- 999 MB of 1000 MB copied: `fill = 0.999` (99.9%)
```

**Bar Colors**:
```view
color1: 1;    // Start color (white)
color2: 1;    // End color (white)
```

- Solid white fill (no gradient)
- Can be customized to use theme colors: `color1: $ui.color1; color2: $ui.color2;`

#### Progress Lifecycle

**Operation Flow**:
```mermaid
sequenceDiagram
    participant User as User Action
    participant Core as Movian Core
    participant Array as $core.clipboard.copyprogress
    participant Cloner as Progress Cloner
    participant UI as Screen Display
    
    User->>Core: Initiate copy operation
    Core->>Array: Add progress object
    Array->>Cloner: Trigger cloner update
    Cloner->>UI: Create progress widget
    UI->>UI: Display progress bar (0%)
    
    loop File Copy Loop
        Core->>Array: Update $self.completed
        Array->>UI: Update progress bar fill
        UI->>UI: Animate bar fill
    end
    
    Core->>Array: Remove progress object (complete)
    Array->>Cloner: Trigger cloner update
    Cloner->>UI: Destroy progress widget
```

**Illustrative Progress Timeline**:
```
t=0.0s: A copy begins (illustrative)
        Core adds progress object to array
        Progress bar appears: "Copying 10 files" [0%]

t=0.5s: First file copied (10 MB of 100 MB)
        $self.completed = 10000000
        $self.total = 100000000
        Progress bar: [10%]

t=2.0s: Half complete (50 MB of 100 MB)
        $self.completed = 50000000
        Progress bar: [50%]

t=4.0s: Nearly complete (95 MB of 100 MB)
        $self.completed = 95000000
        Progress bar: [95%]

t=caller-defined: Operation completes
        Core removes progress object
        Progress bar disappears
```

#### Customization Patterns

**Progress with Byte Counts**:
```view
cloner($core.clipboard.copyprogress, container_z, {
  widget(container_z, {
    widget(quad, { color: 0; alpha: 0.6; });
    
    widget(container_y, {
      padding: [1em, 2em];
      spacing: 0.5em;
      
      // Status line
      widget(label, {
        caption: fmt(_("Copying %d files"), $self.files);
      });
      
      // Progress bar
      widget(container_z, {
        height: 1em;
        widget(quad, { color: 0; });
        widget(bar, {
          fill: $self.completed / $self.total;
          color1: $ui.color1;
          color2: $ui.color2;
        });
      });
      
      // Details line
      widget(container_x, {
        spacing: 2em;
        
        widget(label, {
          caption: fmt(_("%d of %d MB"),
                      int($self.completed / 1048576),
                      int($self.total / 1048576));
        });
        
      });
    });
  });
});
```

**Themed Progress Bar**:
```view
cloner($core.clipboard.copyprogress, container_z, {
  widget(container_z, {
    widget(quad, { color: 0; alpha: 0.8; });
    
    widget(container_x, {
      padding: [1em, 2em];
      spacing: 2em;
      
      widget(label, {
        caption: fmt(_("Copying %d files"), $self.files);
      });
      
      widget(container_z, {
        filterConstraintX: true;
        height: 1.5em;
        
        widget(quad, { color: 0.2; });  // Dark background
        
        widget(bar, {
          fill: $self.completed / $self.total;
          color1: $ui.color1;  // Theme primary color
          color2: $ui.color2;  // Theme secondary color
        });
        
        widget(border, {
          color: $ui.color3;  // Theme accent color
          border: 1;
        });
      });
    });
  });
});
```

**Percentage Display**:
```view
cloner($core.clipboard.copyprogress, container_z, {
  widget(container_z, {
    widget(quad, { color: 0; alpha: 0.6; });
    
    widget(container_x, {
      padding: [1em, 2em];
      spacing: 2em;
      
      widget(label, {
        caption: fmt(_("Copying %d files"), $self.files);
      });
      
      widget(container_z, {
        filterConstraintX: true;
        
        widget(quad, { color: 0; });
        widget(bar, {
          fill: $self.completed / $self.total;
          color1: 1;
          color2: 1;
        });
        
        // Percentage overlay
        widget(label, {
          align: center;
          caption: fmt("%d%%", int(($self.completed * 100) / $self.total));
          shadow: true;
        });
      });
    });
  });
});
```

#### Integration in universe.view

**Location in Hierarchy**:
```view
widget(underscan, {
  widget(container_z, {
    // Pages and main content...
    
    // Notifications
    cloner($core.notifications.nodes, container_z, {
      // ...
    });
    
    // Progress indicators appear after notifications
    cloner($core.clipboard.copyprogress, container_z, {
      // Progress implementation...
    });
  });
});
```

**Positioning**:

- The parent `container_y` stacks progress entries vertically
- The bottom column is drawn after the layer containing pages, popups, log, and keyboard
- Multiple progress entries appear at the bottom of that column

#### Plugin-Defined Progress Example

The core publishes no generic progress properties for downloads, library indexing, or uploads. A plugin can publish its own nodes under `prop.global.<pluginName>`; a skin reads them as `$core.<pluginName>`. The example uses `docsdemo` / `$core.docsdemo`; `BASE` is a placeholder for your own HTTP server that serves `big.bin`.

The plugin's `main.js` creates one node per transfer and updates `completed` as it copies chunks with `native/fs`:

```javascript
var prop = require('movian/prop');
var fs = require('native/fs');
var BASE = 'http://127.0.0.1:18931';
var CHUNK = 65536;
var root = prop.global.docsdemo;

fs.mkdirs(Core.storagePath);

function bytes(n) {
    return Duktape.Buffer ? new Duktape.Buffer(n).valueOf() : new ArrayBuffer(n);
}

function transfer(title, total) {
    var node = prop.createRoot();
    node.title = title;
    node.total = total;
    node.completed = 0;
    prop.setParent(node, root.transfers);
    return node;
}

function download(name, done) {
    var src = fs.open(BASE + '/' + name, 'r');
    var total = fs.fsize(src);
    var node = transfer('Downloading ' + name, total);
    var fd = fs.open(Core.storagePath + '/' + name, 'w');
    var buf = bytes(CHUNK);
    var pos = 0;

    function next() {
        var n = fs.read(src, buf, 0, Math.min(CHUNK, total - pos), pos);
        fs.write(fd, buf, 0, n, pos);
        pos += n;
        node.completed = pos;
        if (n > 0 && pos < total) { setTimeout(next, 0); return; }
        Core.resourceDestroy(fd);
        Core.resourceDestroy(src);
        try {
            done(name, node);
        } finally {
            prop.destroy(node);
        }
    }
    next();
}

setTimeout(function () {
    download('big.bin', function () { console.log('download done'); });
}, 3000);
```

Opening an HTTP URL through `native/fs` requires `"entitlements": {"bypassFileACLRead": true}` in `plugin.json`. `native/fs.read` blocks the plugin while it waits; the sample schedules the next chunk with `setTimeout` so other plugin work can run between reads. For uploads, POST file chunks with `movian/http` and advance `completed` only after each successful response. For a scan, a plugin can count only its own items; core library indexing has no progress property.

In `universe.view`, a `cloner` renders the transfer nodes under `$core.docsdemo.transfers`:

```view
widget(container_y, {
  cloner($core.docsdemo.transfers, container_x, {
    height: 34;
    spacing: 20;
    widget(label, {
      width: 420;
      caption: fmt("%s: %d of %d", $self.title, int($self.completed), int($self.total));
    });
    widget(bar, {
      fill: $self.completed / $self.total;
      color1: [0.2, 0.9, 0.4];
      color2: [0.2, 0.9, 0.4];
    });
  });
});
```

## System Overlays

**IIR interpolation note**: In `iir(value, divisor, spring)`, a larger divisor is slower. With `spring: true`, values rise immediately and fall smoothly.

### Audio Volume Display

**Purpose**: Visual feedback for volume changes

```view
widget(container_x, {
  alpha: iir(changed($core.audio.mastervolume, 2, true), 7);
  align: center;
  
  widget(container_z, {
    width: $ui.width / 2;
    
    widget(quad, { color: 0; alpha: 0.8; });
    
    widget(border, {
      color: $ui.color3;
      border: 1;
      margin: -1;
    });
    
    widget(container_x, {
      padding: 1;
      widget(bar, {
        color1: $ui.color1;
        color2: $ui.color2;
        fill: ($core.audio.mastervolume + 75) / 87;
      });
    });
    
    widget(label, {
      caption: fmt(_("Master volume: %d dB"), $core.audio.mastervolume);
      align: center;
    });
  });
});
```

**Auto-Hide Mechanism**:
```view
alpha: iir(changed($core.audio.mastervolume, 2, true), 7);
```

- `changed(value, seconds, suppressFirst)` returns 1 while the value is considered changed, then 0 after the supplied seconds
- With `suppressFirst: true`, the initial value is not treated as a change
- `2` is the delay selected by this example, not a default
- `iir(..., 7)` uses divisor 7; larger divisors are slower

### Mute Indicator

```view
widget(container_x, {
  alpha: iir($core.audio.mastermute, 7);
  padding: [2em, 0];
  
  widget(container_z, {
    widget(quad, { color: 0; alpha: 0.8; });
    widget(label, {
      padding: [1em, 0];
      caption: _("Audio muted");
      align: center;
    });
  });
});
```

**State-Based Visibility**:

- `$core.audio.mastermute` - Boolean mute state
- `iir()` - Smooth fade in/out
- Shown when muted, hidden when unmuted

### Clock Display

```view
widget(underscan, {
  widget(container_y, {
    widget(label, {
      alpha: iir(!$ui.showTopIcons && !$ui.hideClock, 4);
      padding: [1em, 0];
      height: 3em;
      align: right;
      caption: $core.clock.localtimeofday;
      shadow: true;
    });
  });
});
```

**Conditional Display**:
```view
alpha: iir(!$ui.showTopIcons && !$ui.hideClock, 4);
```

- Hidden when top icons are shown
- Hidden if user preference `$ui.hideClock` is true
- Smooth fade with `iir()`

## Information Displays

### Media Info Overlay

```view
widget(loader, {
  time: 0.1;
  effect: blend;
  autohide: true;
  source: select($ui.mediainfo, "mediainfo.view", "");
});
```

**Activation**:
```view
onEvent(mediastats, {
  toggle($ui.mediainfo);
});
```

**Purpose**:

- Display detailed media information
- Codec details
- Bitrate and format
- Stream information

### System Info Overlay

```view
widget(loader, {
  time: 0.1;
  effect: blend;
  autohide: true;
  source: select($ui.sysinfo, "sysinfo.view", "");
});
```

**Activation**:
```view
onEvent(sysinfo, {
  toggle($ui.sysinfo);
});
```

**Purpose**:

- System statistics
- Performance metrics
- Debug information
- Version details

## Underscan and Screen Safety

### Underscan System

**Purpose**: Ensure UI elements are visible on all displays, especially TVs

```view
widget(underscan, {
  widget(container_z, {
    // Main UI content...
  });
});
```

**Underscan Adjustment UI**:

```view
widget(container_z, {
  hidden: !changed($ui.underscan_changes, 5, true);
  
  widget(linebox, {});
  
  widget(container_z, {
    // Directional arrows showing screen edges
    widget(container_x, {
      widget(icon, {
        source: "skin://icons/ic_chevron_left_48px.svg";
        size: 5em;
        align: left;
      });
      space(1);
      widget(icon, {
        source: "skin://icons/ic_chevron_right_48px.svg";
        size: 5em;
        align: right;
      });
    });
    
    // Vertical arrows...
    
    widget(container_y, {
      space(4);
      widget(container_x, {
        space(0.3);
        widget(container_z, {
          widget(quad, { color: 0; alpha: 0.8; });
          widget(label, {
            padding: 0.5em;
            align: center;
            maxlines: 2;
            caption: _("Overscan adjustment\nPosition border at screen edges");
          });
        });
        space(0.3);
      });
      space(1);
    });
  });
});
```

**Auto-Hide**:
```view
hidden: !changed($ui.underscan_changes, 5, true);
```

- Shows for 5 seconds when underscan is adjusted
- Provides visual feedback for adjustment
- Automatically hides after timeout

## Component Communication Patterns

### Event-Based Communication

**Global Events**:
```view
onEvent(sysinfo, { toggle($ui.sysinfo); });
onEvent(mediastats, { toggle($ui.mediainfo); });
onEvent(logwindow, { toggle($ui.logwindow); });
```

**Conditional Event Handlers**:
```view
onEvent(back, {
  $ui.logwindow = false;
}, $ui.logwindow);
```

- Third parameter: condition for handler activation
- Handler only active when condition is true
- Enables context-sensitive event handling

### State Variables

**UI State** (`$ui.*`):

- `$ui.logwindow` - Log window visibility
- `$ui.mediainfo` - Media info overlay state
- `$ui.sysinfo` - System info overlay state
- `$ui.showTopIcons` - Top icon bar visibility
- `$ui.orientation` - Screen orientation

**Core State** (`$core.*`):

- `$core.audio.mastervolume` - System volume
- `$core.audio.mastermute` - Mute state
- `$core.media.current.type` - Current media type
- `$core.popups` - Active popup array
- `$core.notifications.nodes` - Notification array

**Navigation State** (`$nav.*`):

- `$nav.pages` - Page stack
- `$nav.currentpage` - Current page object
- `$nav.canGoBack` - Back navigation availability

### Data Flow Patterns

**Top-Down Data Flow**:
```view
cloner($nav.pages, container_z, {
  // $self refers to current page
  widget(loader, {
    source: "skin://pages/" + $self.model.type + ".view";
  });
});
```

**Bottom-Up Event Flow**:
```view
onEvent(activate, deliverEvent($self.eventSink, "OK"));
```

**Bidirectional Binding**:
```view
bind($view.searchQuery);
```

## Layout and Interpolation Patterns

### Layout Constraints

```view
widget(layer, {
  filterConstraintX: true;
  filterConstraintY: true;
  // ...
});
```

**Purpose**:

- The parent ignores this widget's requested width when `filterConstraintX` is set and requested height when `filterConstraintY` is set
- These attributes affect layout; they are not speed settings

### Smooth Interpolation

```view
alpha: iir($nav.currentpage.model.loading, 8);
```

**`iir()` Function**:

- Infinite Impulse Response filter
- Parameters: `iir(value, divisor, spring)`
- A larger divisor produces a slower transition
- With `spring: true`, values rise immediately and fall smoothly

### Conditional Rendering

```view
widget(loader, {
  autohide: true;
  source: select($condition, "component.view", "");
});
```

**Notes**:

- The source expression selects a component path or an empty string

### No Initial Transform

```view
widget(loader, {
  noInitialTransform: true;
  source: "page.view";
});
```

**Purpose**:

- Skip the loader's initial transform


## Best Practices

### Component Organization

1. **Separate Concerns**: Keep pages, popups, and overlays in separate directories
2. **Shared Components**: Use `common.view` files for shared UI elements
3. **Macro Libraries**: Define reusable macros in `theme.view`
4. **Consistent Naming**: Use descriptive, consistent file names

### Loading Strategy

1. **Static for Essential**: Use static loading for always-needed components
2. **Conditional for Optional**: Use conditional loading for optional features
3. **Animated for Overlays**: Use animated loading for user-facing transitions
4. **Cloner for Collections**: Use cloner for data-driven UI

### State Management

1. **Centralize State**: Use `$ui.*` for UI state, `$core.*` for system state
2. **Minimize Global State**: Keep state as local as possible
3. **Clear Naming**: Use descriptive variable names
4. **Document State**: Comment state variable purposes

### Performance

1. **Use Layout Filters**: Apply `filterConstraintX/Y` only when the parent should ignore the requested dimension
2. **Smooth Transitions**: Use `iir()` for all animated values
3. **Lazy Loading**: Load components only when needed
4. **Optimize Cloners**: Minimize complexity in cloner templates

### Event Handling

1. **Specific Handlers**: Use conditional event handlers for context
2. **Event Sinks**: Use event sinks for popup communication
3. **Clear Actions**: Make event handler actions obvious
4. **Error Handling**: Handle edge cases in event handlers

## Troubleshooting

### Component Not Loading

**Check**:

1. File path correctness (case-sensitive on some platforms)
2. `skin://` protocol usage
3. Conditional logic in `select()` or `translate()`
4. Console logs for errors

**Debug Pattern**:
```view
widget(label, {
  caption: "Loading: " + $self.model.type;
});
```

### State Not Updating

**Check**:

1. Variable scope (`$ui.*`, `$self.*`, `$clone.*`)
2. Binding vs assignment (`:=` vs `=`)
3. Event handler conditions
4. `iir()` divisor (a larger divisor produces a slower transition)

**Debug Pattern**:
```view
widget(label, {
  caption: fmt("State: %s", $ui.someState);
});
```

### Performance Issues

**Check**:

1. Whether the parent layout should ignore a requested dimension
2. Complex expressions in frequently-updated properties
3. Too many active cloners
4. Large images without size constraints

**Layout and subscription example**:
```view
widget(container_y, {
  filterConstraintY: true;  // Parent ignores this widget's requested height
  expediteSubscriptions: true;  // Give property updates higher priority
  // ...
});
```

## Notification Systems

### Overview

Movian notifications provide **non-modal messages** for system and plugin events. A caller may specify a nonzero delay in seconds; otherwise the notification is not removed automatically.

The notification system consists of two primary components:

1. **User Notifications** - General system messages and event notifications
2. **Progress Indicators** - Visual feedback for long-running operations

**Source Reference**: `glwskins/flat/universe.view` (lines 114-145)

### Architecture and Integration

#### Location in UI Hierarchy

The flat skin's bottom column is ordered as playdeck, notifications, and clipboard copy progress. In the source hierarchy, this column follows the layer containing pages, popups, log, and keyboard.

```view
widget(container_y, {
  space(1);
  widget(container_y, {
    delta($ui.universeBottomHeight, getHeight());
    expediteSubscriptions: true;
    
    // Playdeck system
    widget(loader, {
      autohide: true;
      source: translate($core.media.current.type, "",
                        "tracks", "playdecks/" + $ui.orientation + "/tracks.view",
                        "radio", "playdecks/" + $ui.orientation + "/radio.view");
    });
    
    // User notifications
    cloner($core.notifications.nodes, container_z, {
      // Notification UI...
    });
    
    // Progress indicators
    cloner($core.clipboard.copyprogress, container_z, {
      // Progress UI...
    });
  });
});
```

**Positioning Strategy**:

- **Bottom Alignment**: The column is placed at the bottom of the underscan area
- **Bottom-column order**: Playdeck, notifications, then clipboard copy progress
- **Dynamic Height**: `delta($ui.universeBottomHeight, getHeight())` tracks total height

**Drawing order (bottom to top)**:
```
1. Background
2. Pages
3. Popups, log, and keyboard layer
4. Bottom column: playdeck, notifications, clipboard copy progress
5. Volume, information displays, and clock
```

### User Notifications: `cloner($core.notifications.nodes, ...)`

#### Purpose and Functionality

User notifications provide **non-modal messages** for system events, plugin notifications, and status updates. A nonzero caller-supplied delay schedules removal; there is no default duration.

**Source Reference**: `glwskins/flat/universe.view` (lines 114-123)

#### Implementation

```view
widget(container_y, {
  cloner($core.notifications.nodes, container_z, {
    widget(quad, {
      color: 0;
      alpha: 0.6;
    });

    widget(label, {
      padding: [2em, 0.5em]; // [horizontal, vertical]
      caption: $self.text;
    });
  });
});
```

#### How It Works

**Data Source**: `$core.notifications.nodes`

- **Type**: Array of notification objects managed by Movian core
- **Content**: Each element represents an active notification
- **Lifecycle**: Core removes a notification after a nonzero caller-supplied delay; a notification without a delay is not automatically timed out
- **Automatic Management**: Core manages the timer when a nonzero delay is supplied

**Notification Object Properties**:
```text
$self.text              // Notification message text
$self.type              // Notification type (info, warning, or error)
$self.icon              // Optional icon, present when supplied
```

**Visual Structure**:

1. **Background Layer**:
    ```view
    widget(quad, {
      color: 0;      // Black background
      alpha: 0.6;    // 60% opacity
    });
    ```

    - Semi-transparent black backdrop
    - Ensures text readability
    - Consistent with other overlay elements

2. **Message Text**:
    ```view
    widget(label, {
      padding: [2em, 0.5em];    // Horizontal: 2em, Vertical: 0.5em
      caption: $self.text;
    });
    ```

    - Generous padding for readability
    - Simple text display
    - No interaction required

#### Notification Lifecycle

**Timeline Example**:
```
t=0.0s: Caller adds a notification to $core.notifications.nodes
        The caller may supply a nonzero delay in seconds
        Cloner creates the notification widget

t=caller-supplied delay: Core removes the notification from the array
        Cloner removes the corresponding widget
```
If no delay is given, the notification is not removed automatically.

**State Diagram**:
```mermaid
stateDiagram-v2
    [*] --> Created: Event triggers
    Created --> Visible: Added to array
    Visible --> Removed: Nonzero caller-supplied delay elapses
    Removed --> [*]: Widget destroyed
```

#### Notification Types and Use Cases

**System Notifications**:

- **File Operations**: "File saved", "File deleted", "Copy complete"
- **Network Events**: "Connected to network", "Connection lost"
- **Plugin Events**: "Plugin loaded", "Plugin error"
- **Settings Changes**: "Settings saved", "Configuration updated"

**User Feedback**:

- **Action Confirmation**: "Item added to favorites", "Bookmark created"
- **Status Updates**: "Scanning library", "Updating metadata"
- **Warnings**: "Low disk space", "Unsupported format"
- **Errors**: "Failed to load", "Network error"

**Plugin Notifications** (from JavaScript):
```javascript
// notify(text, delaySeconds[, icon]); this API creates info notifications
var popup = require('movian/popup');
popup.notify("Download complete: " + filename, 3);
popup.notify("Error: " + errorMessage, 5);
```

#### Multiple Notification Handling

Each cloner item is a `container_z`; the parent `container_y` stacks notification items vertically:

```view
widget(container_y, {
  cloner($core.notifications.nodes, container_z, {
    widget(label, {
      caption: $self.text;
    });
  });
});
```

**Stacking Behavior**:

- **Newest at Bottom**: New notifications are appended below older ones
- **Automatic Layout**: Parent `container_y` handles vertical spacing
- **Independent Lifecycle**: Each notification has its own caller-supplied delay
- **Transitions**: No appearance animation is guaranteed

**Visual Example**:
```
┌─────────────────────────────────┐
│ Connected to network            │  ← Oldest
└─────────────────────────────────┘
┌─────────────────────────────────┐
│ File saved successfully         │  ← Older
└─────────────────────────────────┘
┌─────────────────────────────────┐
│ Download complete: video.mp4    │  ← Newest
└─────────────────────────────────┘
```

### Progress Indicators: `cloner($core.clipboard.copyprogress, ...)`

#### Purpose and Functionality

Progress indicators provide **visual feedback for long-running operations**, showing both progress percentage and operation details. Unlike simple notifications, progress indicators remain visible until the operation completes.

**Source Reference**: `glwskins/flat/universe.view` (lines 125-145)

#### Implementation

```view
widget(container_y, {
  cloner($core.clipboard.copyprogress, container_z, {
    quad({
      color: 0;
      alpha: 0.6;
    });

    hbox({
      margin: [2em, 0.5em]; // [horizontal, vertical]
      spacing: 2em;

      label({
        caption: fmt(_("Copying %d files"), $self.files);
      });

      vbox({
        space(1);
        zbox({
          quad({
            color: 0;
          });
          bar({
            fill: $self.completed / $self.total;
            color1: 1;
            color2: 1;
          });
        });
        space(1);
      });
    });
  });
});
```

#### How It Works

**Data Source**: `$core.clipboard.copyprogress`

- **Type**: Array of active clipboard file-copy operations
- **Content**: Each element represents a copy operation
- **Lifecycle**: Added when a copy starts, removed when it completes
- **Updates**: `completed` and `total` contain byte counts; `completed` advances as chunks are copied

**Progress Object Properties**:
```text
$self.files             // Number of files being copied
$self.completed         // Bytes copied so far
$self.total             // Total bytes to copy
```

**Visual Structure**:

1. **Background Layer**:
    ```view
    quad({
      color: 0;      // Black background
      alpha: 0.6;    // 60% opacity
    });
    ```

    - Consistent with notification styling
    - Semi-transparent backdrop

2. **Horizontal Layout** (`hbox`):
    ```view
    hbox({
      margin: [2em, 0.5em];
      spacing: 2em;
      // ...
    });
    ```

    - Left side: Operation description
    - Right side: Progress bar
    - 2em spacing between elements

3. **Operation Description**:
    ```view
    label({
      caption: fmt(_("Copying %d files"), $self.files);
    });
    ```

    - Localized text with file count
    - `fmt()` function for string formatting
    - `_()` function for translation

4. **Progress Bar Container** (`vbox`):
    ```view
    vbox({
      space(1);
      zbox({
        // Progress bar...
      });
      space(1);
    });
    ```

    - Vertical centering with `space(1)` above and below
    - `zbox` for layered progress bar

5. **Progress Bar**:
    ```view
    zbox({
      quad({
        color: 0;    // Background track
      });
      bar({
        fill: $self.completed / $self.total;
        color1: 1;
        color2: 1;
      });
    });
    ```

    - **Background Track**: Black quad for unfilled portion
    - **Fill Bar**: White bar showing progress
    - **Fill Calculation**: `completed / total` (0.0 to 1.0)
    - **Dynamic Update**: Automatically updates as progress changes

#### Progress Calculation

**Fill Value**:
```view
fill: $self.completed / $self.total;
```

**Examples**:

- 0 bytes of 1000 bytes → `0 / 1000 = 0.0` → 0% filled
- 250 bytes of 1000 bytes → `250 / 1000 = 0.25` → 25% filled
- 500 bytes of 1000 bytes → `500 / 1000 = 0.5` → 50% filled
- 1000 bytes of 1000 bytes → `1000 / 1000 = 1.0` → 100% filled

**Real-time Updates**:

- `$self.completed` updates continuously during operation
- The `fill` expression reads the current byte counts

#### Progress Indicator Lifecycle

**Example timeline**:
```
t=0.0s: User initiates file copy operation
        Core creates progress object
        Object added to $core.clipboard.copyprogress array
        Cloner creates progress indicator widget
        Progress bar appears at 0%

t=0.5s: Copy operation in progress
        $self.completed = 100, $self.total = 1000
        Progress bar shows 10%

t=2.0s: Copy operation continuing
        $self.completed = 500, $self.total = 1000
        Progress bar shows 50%

t=4.0s: Copy operation nearly complete
        $self.completed = 950, $self.total = 1000
        Progress bar shows 95%

t=4.5s: Copy operation complete
        $self.completed = 1000, $self.total = 1000
        Progress bar shows 100%
        Core removes object from array
        Progress indicator disappears
```

**State Diagram**:
```mermaid
stateDiagram-v2
    [*] --> Started: Operation begins
    Started --> InProgress: 0% < progress < 100%
    InProgress --> InProgress: Progress updates
    InProgress --> Complete: progress = 100%
    Complete --> [*]: Widget removed
```

#### Other Progress Indicator Use Cases

The core `$core.clipboard.copyprogress` property tracks clipboard file-copy operations. Other progress indicators require plugin-owned properties; the core does not provide generic download, upload, scan, sync, or backup progress fields. (The plugin-defined example above demonstrates one way to publish custom progress properties.)

#### Multiple Progress Indicators

Each cloner item is a `container_z`; the parent `container_y` stacks progress items:

```view
widget(container_y, {
  cloner($core.clipboard.copyprogress, container_z, {
    widget(bar, {
      fill: $self.completed / $self.total;
      color1: 1;
      color2: 1;
    });
  });
});
```

**Stacking Behavior**:

- **Independent Operations**: Each has its own progress tracking
- **Vertical Stacking**: New operations are appended at the bottom of the parent `container_y`
- **Simultaneous Display**: Multiple operations visible at once
- **Individual Completion**: Each disappears when its operation completes

**Visual Example**:
```
┌────────────────────────────────────────────┐
│ Copying 5 files  [████████░░░░░░] 60%     │  ← Operation 1
└────────────────────────────────────────────┘
┌────────────────────────────────────────────┐
│ Copying 3 files  [██████████████] 95%     │  ← Operation 2
└────────────────────────────────────────────┘
```

### Notification System Characteristics

#### Design Principles

1. **Non-Intrusive**: Don't block user workflow
2. **Caller-Supplied Delay**: A nonzero delay schedules removal; there is no default duration
3. **Informative**: Provide clear, concise messages
4. **Consistent**: Use standard styling and positioning
5. **Stackable**: Support multiple simultaneous notifications

#### Visual Consistency

**Shared Styling**:

- **Background**: Black quad with 60% opacity
- **Text Color**: White (default)
- **Padding**: Generous spacing for readability
- **Position**: Bottom column, with playdeck before notifications and clipboard progress
- **Drawing order**: the bottom column is drawn over pages, popups, the log window and the keyboard

**Differentiation**:

- **Notifications**: Simple text message
- **Progress**: Clipboard file count, byte counts, and progress bar

#### Performance Considerations

**Property Update Priority**:
```view
expediteSubscriptions: true;
```

- Applied to a widget whose property updates should have higher priority
- This is a scheduling priority, not a measured rendering optimization

**Automatic Cleanup**:

- Core manages notification lifecycle
- Widgets automatically destroyed when removed from array
- No manual cleanup required


#### Integration with Core System

**Core Responsibilities**:

- Create notification/progress objects
- Add to appropriate array (`$core.notifications.nodes` or `$core.clipboard.copyprogress`)
- Update progress values in real-time
- Remove notifications after a nonzero caller-supplied delay and progress objects when copy operations finish
- Use caller-supplied delays; no default notification duration is described here

**Skin Responsibilities**:

- Define visual appearance
- Layout and positioning
- Text formatting and styling
- Progress bar visualization
- Stacking and spacing

### Customization Patterns

#### Custom Notification Styling

**Color-Coded Notifications** (by type):
```view
cloner($core.notifications.nodes, container_z, {
  widget(quad, {
    color: translate($self.type, 0,
                     "info", 0,
                     "warning", [1, 0.5, 0],
                     "error", [1, 0, 0]);
    alpha: 0.6;
  });
  
  widget(label, {
    padding: [2em, 0.5em];
    caption: $self.text;
  });
});
```

**With Icons**:
```view
cloner($core.notifications.nodes, container_z, {
  widget(quad, {
    color: 0;
    alpha: 0.6;
  });
  
  widget(container_x, {
    padding: [2em, 0.5em];
    spacing: 1em;
    
    widget(icon, {
      source: translate($self.type, "",
                        "info", "skin://icons/ic_info_48px.svg",
                        "warning", "skin://icons/ic_error_48px.svg",
                        "error", "skin://icons/ic_error_48px.svg");
      size: 1.5em;
    });
    
    widget(label, {
      caption: $self.text;
    });
  });
});
```

#### Enhanced Progress Indicators

**With Percentage Display**:
```view
cloner($core.clipboard.copyprogress, container_z, {
  quad({ color: 0; alpha: 0.6; });
  
  hbox({
    margin: [2em, 0.5em];
    spacing: 2em;
    
    label({
      caption: fmt(_("Copying %d files"), $self.files);
    });
    
    vbox({
      space(1);
      zbox({
        quad({ color: 0; });
        bar({
          fill: $self.completed / $self.total;
          color1: $ui.color1;
          color2: $ui.color2;
        });
      });
      space(1);
    });
    
    label({
      caption: fmt("%d%%", int(($self.completed * 100) / $self.total));
      width: 3em;
      align: right;
    });
  });
});
```

**Progress Summary**:
```view
cloner($core.clipboard.copyprogress, container_z, {
  quad({ color: 0; alpha: 0.6; });
  
  vbox({
    margin: [2em, 0.5em];
    spacing: 0.5em;
    
    label({
      caption: fmt(_("Copying %d files"), $self.files);
    });
    
    label({
      caption: fmt(_("%d of %d MB"),
                   int($self.completed / 1048576),
                   int($self.total / 1048576));
      alpha: 0.7;
      maxlines: 1;
      ellipsize: true;
    });
    
    zbox({
      quad({ color: 0; });
      bar({
        fill: $self.completed / $self.total;
        color1: 1;
        color2: 1;
      });
    });
  });
});
```

### Best Practices

#### Notification Design

1. **Keep Messages Brief**: Short, clear text
2. **Use Localization**: Wrap text in `_()` for translation
3. **Provide Context**: Include details available from the notification or plugin-owned properties
4. **Avoid Overuse**: Don't spam users with notifications
5. **Appropriate Duration**: Choose a caller-supplied delay; there is no default duration

#### Progress Indicator Design

1. **Show Progress**: Always include visual progress bar
2. **Provide Details**: Show available data, such as clipboard copy file count or plugin-owned details
3. **Update from Source Data**: Publish the available progress values as they change
4. **Complete Feedback**: Brief notification when operation completes
5. **Error Handling**: Show error notifications if operation fails

#### Performance

1. **Update Priority**: `expediteSubscriptions: true` gives this widget's property updates higher priority. It changes update priority only.
2. **Minimize Complexity**: Keep notification UI simple
3. **Efficient Updates**: Avoid expensive operations in notification widgets
4. **Automatic Cleanup**: Rely on core for lifecycle management

## Summary

Movian's skin architecture provides a system for UI customization:

- **universe.view** serves as the root orchestrator
- **Component loading** supports static, conditional, and animated patterns
- **Page system** enables dynamic, type-based content display
- **Popup system** provides modal dialogs and user interaction
- **Playdeck system** adapts media controls to orientation and media type
- **Notification system** offers non-modal user feedback, with clipboard file-copy progress indicators
- **System overlays** provide audio, info, and status displays


These examples cover the main parts of the flat skin architecture.

## See Also

- [Global Configuration](global-configuration.md) - UI variables and system integration
- [Macro Reference](macro-reference.md) - Reusable UI component macros
- [Skin Structure](skin-structure.md) - Directory organization and file structure
- [Theme Variables](theme-variables.md) - Color and styling system
- [View File Syntax](../view-files/syntax-reference.md) - View file language reference
- [Widget Reference](../widgets/container.md) - Available widget types
