# Minimal Skin Creation Guide

!!! warning "Put `cloner(...)` inside a parent widget"
    Some examples show only a fragment that starts with `cloner(...)`. In a real view file it must stand inside a parent, for example `widget(list_y, { ... })`. At the top level of a view file it crashes the player.

This guide walks through creating a minimal but functional Movian skin, explaining each component and the essential patterns needed for skin development.

## Overview

A skin needs a `universe.view` entry point. This example is standalone and includes more than the minimum so that you can browse, open settings, play test media, and answer common dialogs:

1. `universe.view` - Routes page and popup types, loads the background and loading view, and draws the audio line and notifications.
2. `background.view` and `loading.view` - Backdrop and loading status.
3. `pages/` - Home, directory, settings, video, and unknown-page views.
4. `items/list/` - Short rows for setting and directory item types.
5. `popups/` - Message, text, auth, file picker, resume, and unknown popup views.

## File Structure

```
minimal-skin/
├── universe.view
├── background.view
├── loading.view
├── pages/
│   ├── home.view
│   ├── directory.view
│   ├── settings.view
│   ├── video.view
│   ├── openerror.view
│   └── unknown.view
├── items/list/
│   ├── action.view
│   ├── bool.view
│   ├── default.view
│   ├── info.view
│   ├── integer.view
│   ├── multiopt.view
│   ├── separator.view
│   └── string.view
└── popups/
    ├── auth.view
    ├── filepicker.view
    ├── message.view
    ├── resume.view
    ├── textDialog.view
    └── unknown.view
```

## Core Components

### 1. universe.view - The Entry Point

The `universe.view` file is the root of your skin. Movian loads this file first and it sets up the entire UI structure.

#### Key Responsibilities

**Global Configuration:**
```view
// UI sizing and layout
$ui.sizeOffset = 4;
$ui.color1 = "#4192ff";
$ui.color2 = "#306cbe";
$ui.color3 = "#c2ddff";
```

**Page and popup layers:** The standalone example puts both loaders inside a `layer`, so a popup is drawn above a page and can take focus. This is copied from `minimal-skin/universe.view`:

```view
cloner($nav.pages, loader, {
  noInitialTransform: true;
  alt: "skin://pages/unknown.view";
  source: "skin://pages/" + $self.model.type + ".view";
});

cloner($core.popups, loader, {
  alt: "skin://popups/unknown.view";
  source: "skin://popups/" + $self.type + ".view";
});
```

**Focus feedback:** A named style only affects a widget that uses `style: "Name"`. The minimal example uses a local quad in each focusable row instead of global styles. This is the real row pattern from `pages/home.view`:

```view
widget(container_z, {
  focusable: true;
  onEvent(activate, navOpen($self.url, void, $self));
  widget(quad, {
    color: $ui.color1;
    alpha: select(isNavFocused(), 0.8, 0.15);
  });
});
```

**Component Loading:**
```view
// Load background
widget(loader, {
  source: "background.view";
});

// Keep loading outside the page/popup focus layer.
widget(loader, {
  hidden: !$nav.currentpage.model.loading;
  source: "loading.view";
});
```

Place this loading loader before and outside the `widget(layer, ...)` below; the layer owns page and popup focus.

**Page System:**
```view
// The page system uses the unknown view when no matching page file exists.
widget(layer, {
  widget(playfield, {
    cloner($nav.pages, loader, {
      alt: "skin://pages/unknown.view";
      source: "skin://pages/" + $self.model.type + ".view";
    });
  });
  cloner($core.popups, loader, {
    alt: "skin://popups/unknown.view";
    source: "skin://popups/" + $self.type + ".view";
  });
});
```

### 2. Page and row views

The standalone example has no `theme.view`; it uses short files for page types, popup types, and settings rows. The directory and settings pages load a row file by item type and fall back to `default.view`:

```view
cloner($self.model.nodes, loader, {
  alt: "skin://items/list/default.view";
  source: "skin://items/list/" + $self.type + ".view";
});
```

A row that can be activated is a focusable `container_z` with a focus-colored quad. For example, `items/list/default.view` shows the item's title and opens its URL when one exists. Do not add a macro import just to use these rows; they are already selected by the page loader.

The separate advanced example has `advanced.view`, which imports Flat's `theme.view` and defines `AdvancedHeader()`, `AdvancedFocus()`, and `AdvancedSidebarAction()`. If you copy a macro from Flat, copy its imports and referenced assets too. In particular, a copied BackButton needs `skin://icons/ic_chevron_left_48px.svg` from Flat's `icons/` directory; `dataroot://res/svg/Left.svg` is not a valid asset here.

### 3. background.view - Visual Backdrop

The background component provides the visual backdrop for your skin:

```view
// From minimal-skin/background.view
widget(container_z, {
  widget(backdrop, {
    source: $nav.currentpage.model.metadata.background ??
      $nav.currentpage.glw.background ??
      $core.glw.background ??
      "pixmap:gradient:30,30,30:10,10,10";
    zoffset: -1500;
    alpha: iir(1 - $ui.fullwindow, 4);
    maxIntensity: 0.4;
  });
});
```

**Key Features:**

- **Fallback chain**: Uses page background, then global background, then gradient
- **Z-ordering**: `zoffset: -1500` ensures it's behind all content
- **Fade effect**: `alpha: iir(1 - $ui.fullwindow, 4)` fades out in fullscreen
- **Intensity limit**: `maxIntensity: 0.4` prevents overly bright backgrounds

### 4. loading.view - Loading State

The loading screen displays while content is being fetched:

```view
widget(container_y, {
  space(1);
  
  // Animated spinner
  widget(throbber, {
  });

  widget(container_y, {
    weight: 1;
    filterConstraintY: true;
    align: center;

    // Status text
    widget(label, {
      align: center;
      caption: $nav.currentpage.model.loadingStatus;
      bold: true;
    });

    // Bitrate info (if available)
    widget(container_x, {
      spacing: 0.5em;
      hidden: !$nav.currentpage.model.io.bitrateValid;

      widget(label, {
        filterConstraintX: true;
        align: right;
        color: 0.6;
        caption: _("Bitrate:");
      });

      widget(label, {
        filterConstraintX: true;
        caption: fmt(_("%d kb/s"), $nav.currentpage.model.io.bitrate);
      });
    });

    // Additional loading details, as in minimal-skin/loading.view
    cloner($nav.currentpage.model.io.infoNodes, container_x, {
      spacing: 0.5em;
      widget(label, { caption: $self.title + ":"; color: 0.6; });
      widget(label, { caption: $self.info; });
    });
  });
});
```

**Components:**

- **Throbber**: Animated loading spinner
- **Status text**: Shows what's being loaded
- **Bitrate display**: Shows network speed (when available)
- **Info nodes**: Additional loading information

### 5. pages/home.view - Content Page

The home page displays service titles in a vertical list. This is copied from `minimal-skin/pages/home.view`:

```view
widget(list_y, {
  id: "services";
  navWrap: true;
  cloner($core.services.stable, container_z, {
    height: 3em;
    focusable: true;
    onEvent(activate, navOpen($self.url, void, $self));
    widget(quad, {
      color: $ui.color1;
      alpha: select(isNavFocused(), 0.8, 0.15);
    });
    widget(label, { caption: $self.title ?? _("Service"); });
  });
});
```

**Patterns not used by this example:**

These generic fragments are not copied from the minimal skin. The example does use a data-bound `cloner` for services and typed item rows, but does not implement the grid layout or press effect shown below.

**Grid Layout:**
```view
widget(array, {
  childTilesX: $ui.aspect > 1 ? 5 : 2;  // 5 columns landscape, 2 portrait
  childTilesY: 4;
});
```

**Data Binding:**
```view
cloner($core.services.stable, container_z, {
  // Template for each service
});
```

**Press Effect:**
```view
widget(displacement, {
  scaling: [1,1,1] - [0.11,0.1,0] * iir(isPressed(), 4, true);
  // Content scales down when pressed
});
```

## Essential Patterns

### 1. Smooth Animations with iir()

The `iir()` function creates smooth interpolated animations:

```view
alpha: iir($condition, 4);
```

- **First parameter**: Target value (0 or 1, or any expression)
- **Second parameter**: Speed (lower values react faster; higher values react more slowly)
- **Third parameter** (optional): Spring mode (true rises immediately and falls smoothly)

**Examples:**
```view
// Lower value reacts faster
alpha: iir($view.visible, 2);

// Higher value reacts more slowly
color: iir(isHovered(), 8);

// Scaling belongs on a displacement widget.
widget(displacement, {
  scaling: [1,1,1] * (1 + 0.1 * iir(isNavFocused(), 4));
});
```

### 2. Conditional Display

**Using hidden:**
```view
widget(label, {
  hidden: !$condition;
  caption: "Visible when condition is true";
});
```

**Using select:**
```view
widget(label, {
  caption: select($condition, "True text", "False text");
});
```

**Using translate:**
```view
source: translate($type, "default.view",
                  "video", "video.view",
                  "audio", "audio.view");
```

### 3. Layout Containers

**Horizontal layout:**
```view
widget(container_x, {
  spacing: 0.5em;
  // Children arranged left to right
});
```

**Vertical layout:**
```view
widget(container_y, {
  spacing: 0.5em;
  // Children arranged top to bottom
});
```

**Stacked layout:**
```view
widget(container_z, {
  // Children stacked by z-order
});
```

### 4. Focus and Interaction

**Making widgets focusable:**
```view
widget(container_z, {
  focusable: true;
  onEvent(activate, navOpen($self.url));
});
```

**Focus indicators:**
```view
widget(quad, {
  alpha: 0.2 * isNavFocused();
});
```

**Hover effects:**
```view
widget(icon, {
  color: 0.5 + 0.5 * isHovered();
});
```

### 5. Data Binding with Cloner

The `cloner()` function creates instances from data:

```view
cloner($core.services.stable, container_z, {
  // $self refers to each service item
  widget(label, {
    caption: $self.title;
  });
});
```

**Common data sources:**

- `$core.services.stable` - Available services
- `$nav.pages` - Navigation pages
- `$core.notifications.nodes` - Notifications
- `$self.model.nodes` - Page-specific data

## Installation and Testing

### 1. Create Skin Directory

Create a folder anywhere and start Movian with its absolute path. From the documentation repository root, the example commands are:

```sh
cp -a docs/ui/theming/examples/minimal-skin ./my-skin
movian --skin "$PWD/my-skin"
```

The built-in Settings list contains Flat and Old only; a copied custom skin is not added there.

### 2. Copy Files

The command above copies the complete example, including its page, row, and popup views. Do not leave out `items/list/` or `popups/`: `universe.view` loads them by type.

### 3. Activate Skin

In C Movian, F5 reloads the UI after a view edit. If the platform does not deliver F5, restart Movian with the same `--skin` path.

### 4. Debugging

**Read the log:** This standalone skin does not load Flat's `log.view` and has no Log Window, so F4 does nothing here. For C Movian, start with `movian -d --skin "$PWD/my-skin"` and inspect `<cache-path>/log/movian-0.log`; the `-d` flag and path are C Movian behavior. Remote-only users can temporarily switch to Flat or the advanced overlay, open its sidebar or video OSD menu, and choose **Log Window**. Those menu routes are not present in minimal-skin. If the screen is empty, start with the first `GLW ... Error` line; it identifies a view file and line. Fix that error before changing unrelated layout. To print a container's layout while debugging, add `debug: true;` to that container and inspect the C Movian console output.

**Common issues:**

- **Syntax errors**: Check for missing braces, semicolons
- **Missing files**: Verify file paths and names
- **Layout issues**: Use `widget(linebox, {})` to draw a visible boundary

## Customization

### Changing Colors

The standalone example currently sets blue colors in `universe.view`. Change these values to a color you can recognize:
```view
$ui.color1 = "#ff4192";  // Pink
$ui.color2 = "#be3068";  // Dark pink
$ui.color3 = "#ffc2dd";  // Light pink
```

### Adding a Shared Macro

The standalone example has no `theme.view`. Its shared pattern is a view-local row; the advanced overlay keeps its small macros in `advanced.view` and imports Flat's theme macros. This is the actual focus macro from `advanced.view`:

```view
#define AdvancedFocus() {
  widget(quad, {
    fhpSpill: true;
    color: $ui.color1;
    alpha: 0.12 * isHovered() + 0.32 * isNavFocused();
  });
}
```

Use it only in a skin that also imports the advanced example's `advanced.view`; it is not available in the standalone minimal skin.

### Creating New Pages

Create `pages/<type>.view` only when the core sends that page type. For a directory-like page, copy the list and fallback pattern from `pages/directory.view`:

```view
widget(container_y, {
  padding: 1em;
  spacing: 0.5em;
  widget(label, {
    caption: $self.model.metadata.title ?? _("Directory");
    size: 1.5em;
  });
  widget(list_y, {
    id: "directory";
    navWrap: true;
    spacing: 0.2em;
    cloner($self.model.nodes, loader, {
      alt: "skin://items/list/default.view";
      source: "skin://items/list/" + $self.type + ".view";
    });
  });
});
```

Keep the `alt` fallback. If an item type has no matching row, Movian still shows its title through `items/list/default.view`; Activate opens the item when it has a URL.

## Next Steps

This example already has home, directory, settings, video, and common popup views. To extend it without confusing example code with the minimal implementation:

1. Add one page type only after checking the type from the current page model.
2. Reuse a row view or add one item-specific file under `items/list/`.
3. Overlay Flat's sidebar, icons, OSD, and playdeck when you need those features.
4. Add an on-screen keyboard only with the keyboard view and its related popup handling.
5. Use a shared macro file only after two or more views genuinely need the same behavior.
6. Keep a visible focus quad next to every navigable control.
7. Test the new page or control in Movian before documenting it as working.

## Follow one interaction from data to screen

The files are small on purpose. Trace one interaction before adding a new abstraction:

1. `universe.view` asks for `skin://pages/<type>.view`. The current page's `model.type` is the suffix.
2. `pages/directory.view` and `pages/settings.view` ask for a row view based on each node's `type`.
3. A focusable row paints a quad using `isNavFocused()` and handles Activate with `navOpen()` or a setting-specific event.
4. Popup views receive an `eventSink`; they send `"OK"`, `"Cancel"`, or another documented response back to the core.

For example, an item row opens the selected item's URL:

```view
focusable: true;
onEvent(activate, navOpen($self.url, void, $self));
```

A dialog action returns a response instead of navigating:

```view
focusable: true;
onEvent(activate, deliverEvent($self.eventSink, "OK"));
```

A popup also sends a cancellation response on Back:

```view
onEvent(back, deliverEvent($self.eventSink, "cancel"));
```

Keep these event names as they are in the core contract. Changing capitalization or replacing an event with a URL can make a dialog stay open even though the button looks pressed.

## Settings rows are small delegates

`pages/settings.view` does not implement every setting widget. It loads `items/list/<type>.view` and falls back to `items/list/default.view`. That keeps each row short and lets the same row be used in another list.

- `bool.view` binds the value and changes it when activated.
- `info.view` displays `$self.description` for an informational row.
- `integer.view` binds a slider to `$self.value`, within the setting's minimum, maximum, and step.
- `multiopt.view` opens the option list and sends the selected value to the setting.
- `string.view` binds a focusable text field and forwards password and file/folder request metadata.
- `action.view` runs an action rather than editing a value.
- `separator.view` is a label/divider and is not focusable.

When adding a row, copy the shape of the closest existing item view. Keep a focusable widget's visible quad and its Activate handler together; otherwise the remote can move to an item without showing what will activate.

## Popup and file request behavior

`universe.view` chooses a popup file from the core popup's `type`, just as it chooses a page from `model.type`. The `unknown.view` fallback helps distinguish an unsupported type from a missing route. `message.view`, `auth.view`, and `textDialog.view` all answer through their `eventSink`; they are not ordinary pages.

A file request is a core popup. To test a folder request, make a temporary copy of the skin and paste this widget after the Home label in `pages/home.view`:

```view
widget(container_y, {
  widget(label, { caption: _("Test folder request"); });
  widget(text, {
    id: "test-folder";
    focusable: true;
    dirRequest: true;
    bind($ui.testFolder);
  });
});
```

Focus the text field and press Activate to open the core picker. Focus a directory and press Right to descend; select a subfolder and confirm that its URL appears in the field. Remove the temporary widget after the check.

The minimal skin has no on-screen keyboard. In a remote-only session, Activate focuses an ordinary text field but does not bring up a keyboard; arbitrary text entry is therefore not available in this example. A file request is still usable with the remote because the core picker provides its own list and focus handling.

## Change and check one thing at a time

From the repository root, copy the example to a new directory and start Movian with that directory as the `--skin` path. Then:

1. Change one color in `universe.view` or one caption in the page you are testing.
2. In C Movian, press F5 to reload the UI. On other platforms, use the runtime's UI-reload control if available or restart Movian with the same `--skin` path.
3. Look at that same page and compare it with the previous result.
4. If it is blank, copy the first `GLW ... Error` line from the C Movian log at `<cache-path>/log/movian-0.log`. Minimal-skin cannot open that log in a popup; on a remote-only setup, temporarily switch to Flat or the advanced overlay and choose **Log Window** from its sidebar or video OSD menu.
5. Fix the named source file, reload, and check the same action again.

If asking an AI for help, provide the exact error line, the full path of the view that failed, and a small surrounding code block. Do not ask it to invent an API call from the error text alone; compare the call with a working view in this example or with the Flat source.

A screenshot proves what rendered, not that every control works. For a button or setting, also activate it and confirm the expected visible change or log response. For a popup, check both the visible state and its close/response path.
## Common screen symptoms

### The wrong page appears

Read the page title and inspect the type used by the page loader. The file name must match the type: `pages/directory.view` is selected for a page whose type is `directory`. If no file matches, `pages/unknown.view` is used deliberately. Do not rename the fallback to hide a bad route.

### The list is empty

Check that the page uses the model it owns. In a page view, `$self.model.nodes` is the collection to clone. Check that the page has a loader for each row type and that its `alt` path points to `items/list/default.view`. A missing row type should still show the fallback title.

### Activate does nothing

Find the focused row and read its `onEvent(activate, ...)` handler. For a directory item, the example uses `navOpen($self.url, void, $self)`. For a setting, copy the event used by the matching row in `items/list/`; do not substitute a navigation event.

### The popup stays open

The popup's buttons must deliver a response to `$self.eventSink`. A label that says “OK” is not an action by itself. Keep the core response string from the matching popup type, then press Back and confirm the cancellation response too.

### The focus is hard to see

The row that owns focus should draw the focus quad in the same container as the `focusable` property. Use `isNavFocused()` on the quad and check the focused state in the live picture. A mouse hover color is not proof that remote focus is visible.

### A file chooser does not appear

The `text` widget needs `dirRequest: true` or `fileRequest: true`, and it must receive focus before Activate. The picker is opened by the core; it is not the same as an ordinary string field. Test it in a temporary copy so the tutorial's home screen stays small.

## A short live checklist

Use a remote control and check the screen, not only the syntax checker:

1. Open Home and move focus between two services; the highlight must move with it.
2. Activate a service and confirm the directory page has a title and selectable rows.
3. Open Settings and change a boolean or choice; confirm the displayed value changes.
4. Open a message and use both OK and Cancel; check that each closes the popup.
5. Open a text dialog and note that this example has no on-screen keyboard.
6. Start video with subtitles and check that the video image and subtitle remain visible below the top-aligned control strip.
7. Press Back from a nested page and confirm that navigation returns to the previous page.
8. In C Movian, inspect `<cache-path>/log/movian-0.log` for `GLW ... Error` after visiting the routes. The minimal skin has no F4 log window; remote-only users can use Flat or advanced-skin's **Log Window** menu action.

`mdev check views` checks syntax only. It does not prove that a loader selected the intended file, that a control has visible focus, or that the response returned to Movian.
## Video close and page loading

`pages/video.view` must close its page when playback stops and expose the media's loading state to `universe.view`:

```view
$self.close = $self.media.playstatus == "stop";
$self.model.loading = $self.media.loading;
```

Keep the `loading.view` loader outside `widget(layer, ...)`, as a sibling before that layer. The page and its rows then retain navigation focus while the loader displays its indicator. Back still closes the video immediately.

The minimal skin is standalone: its `universe.view` selects its own pages and popups. The advanced skin is an overlay and must be copied over Flat, whose universe and shared resources remain in place. Do not import `skin://theme.view` into the standalone example unless you also add its dependencies.
## Open folders from a directory picker

`popups/filepicker.view` already opens the focused item on Activate. Add a guarded Right handler to the directory row so remote users can descend without opening a new page:

```view
onEvent(right, navOpen($self.url, void, void, void, "descend"), $self.dir);
```

`$self.dir` disables the handler on files. On a directory, Right opens the picker at that folder and keeps its navigation context. Use a temporary `dirRequest` field from the recipe above, focus a subfolder, and press Right to check the behavior.
## Integer, info, and open-error views

`items/list/integer.view` displays the setting title and current integer, then binds a slider to `$self.value` within `$self.min`, `$self.max`, and `$self.step`. Activate the setting and move the slider to confirm the shown value changes.

`items/list/info.view` uses `$self.description`, because an info row has no ordinary setting title or editable value. `pages/openerror.view` renders `$self.model.error` and gives the user a focused Back action when navigation fails.
## Reference

- **Full example**: See `movian-docs/docs/ui/theming/examples/minimal-skin/`
- **Complete skin**: Study `movian/glwskins/flat/` for advanced patterns
- **Best practices**: See [Skin Performance Best Practices Guide](../../guides/skin-performance-best-practices.md)


## Summary

The engine starts from `universe.view`; this standalone example also supplies background and loading views, page and popup fallbacks, and typed list rows. Start it with `movian --skin <path>`. The skin is small enough to explore one view at a time, but it deliberately leaves the on-screen keyboard and full OSD to the reader.

1. **universe.view** - Entry point with global configuration
2. **No theme.view here** - The standalone example uses row-local widgets; advanced-skin imports Flat's theme.view
3. **background.view** - Visual backdrop
4. **loading.view** - Loading state indicator
5. **pages/** - Home, directory, settings, video, and unknown-page views

These components form a standalone teaching skin. It has page routing, dialogs, focus feedback, and binding, but no shared macro library or on-screen keyboard.
