# Advanced Skin Example

This directory is a small overlay on Movian's stock Flat skin. Copy Flat first, then copy these files over it. Flat continues to provide the root `universe.view`, shared theme and styles, icons, item rows, most popups, playback controls, and notification views.

Use this example when you want to change selected Flat screens without copying the complete skin. Each recipe below names the file to edit, gives the code to paste, describes the visible change, and tells you how to undo it.

## Overview

The checked-in overlay changes the Home and directory pages, background, sidebar, video OSD main menu, landscape audio-track playdeck, authentication popup, and message popup. It reuses Flat's existing routes, models, styles, assets, and controls.

The replacement directory is intentionally a plain list: it drops Flat's item context menu, grid and album layouts, paste action, and `metadata.glwview` handling. To get Flat's page back, copy it over the replacement: `cp "$MOVIAN_SOURCE/glwskins/flat/pages/directory.view" ./my-skin/pages/directory.view` (`MOVIAN_SOURCE` is explained in [Try it by overlaying Flat](#try-it-by-overlaying-flat)).

The overlay depends on the copied Flat tree. Do not launch this directory by itself with `--skin`: it does not contain Flat's `universe.view` or the shared files imported by its views.

## Try it by overlaying Flat

Run these commands from the root of a checkout of this documentation repository. Set `MOVIAN_SOURCE` to a Movian source checkout that contains `glwskins/flat`; use a new destination directory.

```sh
MOVIAN_SOURCE=/path/to/movian-source
cp -a "$MOVIAN_SOURCE/glwskins/flat" ./my-skin
cp -a docs/ui/theming/examples/advanced-skin/. ./my-skin/
movian --skin "$PWD/my-skin"
```

Copy Flat first and the overlay second. Reversing the order replaces the teaching views with Flat's originals.

The generator can perform both copies when it receives the source path:

```sh
node tools/generate-skin-template.js my-skin --type=advanced --movian-source="$MOVIAN_SOURCE"
movian --skin "$PWD/generated-skins/my-skin"
```

The destination must be new or intentionally disposable. For details about generator options, see `docs/guides/skin-template-generator.md`.

## File Structure

These are the checked-in files in the overlay. Flat supplies the root and any resource not listed here.

```text
advanced-skin/
├── README.md
├── advanced.view
├── background.view
├── components/
│   └── sidebar.view
├── osd/
│   └── osd_main.view
├── pages/
│   ├── home.view
│   └── directory.view
├── playdecks/
│   └── landscape/
│       └── tracks.view
└── popups/
    ├── auth.view
    └── message.view
```

`advanced.view` imports Flat's theme and defines the overlay's macros. The other files replace or add the matching Flat route. Flat supplies `loading.view`; the Animated Loading recipe below replaces that file in a copied skin.

## Key Features

### 1. Extended Global Configuration

The overlay imports Flat's `theme.view` from `advanced.view`. It does not replace Flat's global color variables. Its header and background use local color literals, and its focus macro reads `$ui.color1` from Flat. `background.view` fades the backdrop when Flat reports `$ui.fullwindow` and loads Flat's `screensaver.view` while the screensaver is active. Flat also supplies `items/list/integer.view` and `items/list/info.view`; the standalone minimal example includes its own versions of those setting rows.

This keeps a local color change limited to the example screens. Change a shared Flat variable only when you intend to recolor every Flat component that consumes it.

### 2. Extended Macro Library

`advanced.view` adds three macros:

- `AdvancedHeader(TITLE)` draws the title band and calls Flat's `BackButton()` when navigation can go back.
- `AdvancedFocus()` draws the hover and remote-navigation focus quad.
- `AdvancedSidebarAction(CAPTION, ICON, EVENT, HIDDEN)` makes a sidebar action focusable and connects its Activate event.

Home calls `AdvancedHeader()` and `AdvancedFocus()`; the directory calls `AdvancedHeader()` and keeps Flat's row focus treatment. The sidebar calls `AdvancedSidebarAction()`. Keep the import of `skin://theme.view`: `AdvancedHeader()` uses Flat's `BackButton()` and the focus treatment uses Flat theme values.

### 3. OSD System

`osd/osd_main.view` replaces the main video OSD menu. It offers subtitle and audio-track selection plus subtitle, audio, and video settings actions. The track lists and settings pages remain Flat's.

Start a video to use the menu. A visible menu item is only the start of the interaction: select an available track or settings action and confirm that the corresponding Flat view opens.

### 4. Media Player UI

`playdecks/landscape/tracks.view` replaces the landscape audio-track deck. It shows track metadata, album art or an audio icon, elapsed and duration values, a seek control, and previous, Play/Pause, and next actions.

The video page and video playback controls remain Flat's. The sidebar's Playback controls action is visible only for active tracks in landscape orientation. Keep this view at the audio `tracks` path; it is not a video playdeck.

### 5. Popup System

`popups/auth.view` and `popups/message.view` replace those popup types. The message popup displays its title and text, renders any custom buttons supplied by the popup model, and delivers OK or Cancel through the popup event sink. Authentication shows the Domain and Remember me controls only when the popup model enables them, alongside its existing username, password, and response actions.

Other popup types continue to use Flat. When editing a button, preserve the response string delivered to `$self.eventSink`; changing a caption alone does not change the response.

### 6. Notification System

Flat's universe and notification views continue to display notifications. The overlay does not add a notification component or change notification timing.

### 7. Advanced Animations

The checked-in overlay leaves Flat's loading screen in place. The recipes in [Customizing Animations](#customizing-animations) and [Animated Loading](#animated-loading) show how to add a smooth focus, fade the sidebar, and create a local loading overlay in a copied skin.

## Installation

Use the copy sequence in [Try it by overlaying Flat](#try-it-by-overlaying-flat), or generate an advanced output with a `MOVIAN_SOURCE` path. Start Movian with the final directory containing Flat's `universe.view` and the overlay files:

```sh
movian --skin "$PWD/my-skin"
```

A custom `--skin` path is selected at startup, not from the built-in Settings skin list. If a view import fails, check that the corresponding Flat file exists in the combined directory and that the overlay was copied last.

## Customization Guide

### Changing Colors

Change one value in each of these three locations in a copy of the skin.

In `advanced.view`, replace the color in `AdvancedHeader()`:

```view
widget(quad, { color: "#d23c4f"; alpha: 0.96; });
```

In `advanced.view`, replace the color in `AdvancedFocus()`:

```view
color: "#ffcf33";
```

In `background.view`, replace the full-screen quad color:

```view
widget(quad, { color: "#165e70"; });
```

The Home and directory screens have a red title band and teal background. Home services, the sidebar actions, and popup fields use the yellow focus color; directory rows retain Flat's own focus treatment.

To undo the recipe, restore `#203b5f` in `AdvancedHeader()`, restore `$ui.color1` in `AdvancedFocus()`, and restore `#253d60` in `background.view`.

### Adding Custom Macros

Add a small reusable label macro to `advanced.view`, after the existing `Advanced...` definitions:

```view
#define AdvancedBadge(CAPTION) {
  widget(label, {
    padding: [0.25em, 0.5em];
    caption: CAPTION;
    size: 0.8em;
    color: 1;
  });
}
```

Call it from `pages/home.view` just after the menu-button `container_x`:

```view
AdvancedBadge(_("MY SKIN"));
```

The Home page shows a small white `MY SKIN` label below the menu button, while its title and service list remain visible. To undo the change, remove the `AdvancedBadge()` call and its definition.

### Creating New Pages

The page type comes from the core page model or from a plugin's API v2 route. Flat's universe loads `pages/<type>.view` using `$self.model.type`; the view can replace the screen for a type the application already opens. Common types include `directory`, `video`, `image`, and `raw`; Flat also has `home` and `settings` routes. The API documents `audio`, but Flat does not include an audio page view.

For a plugin-owned route, set `"apiversion": 2` in the plugin manifest and add a route like this to its JavaScript entry point:

```javascript
var page = require("movian/page");
new page.Route("recipe:directory", function(page) {
  page.type = "directory";
  page.metadata.title = "Recipe directory";
  page.appendItem("page:home", "directory", { title: "Home" });
  page.loading = false;
});
```

This uses the existing `directory` page type and opens the matching skin view. The `Home` item opens Movian's built-in Home route.

To change how such pages look, open `pages/directory.view` and find this line:

```view
AdvancedHeader($self.model.metadata.title ?? _("Directory"));
```

Add this block directly below it:

```view
widget(label, {
  padding: [1em, 0.25em];
  caption: "Shown by my skin";
  color: $ui.color1;
});
```

Restart Movian and open `recipe:directory`. You see the title `Recipe directory`, the blue line `Shown by my skin` under it, and the `Home` row. The menu button, the scroll bar, and the search field (on pages that have one) stay. The line appears on every page of type `directory`, not only on yours. To undo the change, delete the block; to remove the route, delete the `page.Route()` registration.

A new `pages/<type>.view` file does not create a route by itself. The core or a plugin must open a page whose model type matches that filename.

### Customizing Animations

For a smoothly changing focus quad, edit the alpha expression inside `AdvancedFocus()` in `advanced.view`:

```view
alpha: iir(0.12 * isHovered() + 0.32 * isNavFocused(), 20);
```

This interpolates both hover and remote-navigation focus instead of switching alpha immediately. The second argument is the low-pass divisor, not a duration in seconds: at 25 fps, `20` takes about 2.3 seconds to reach 95% of a changed value, while `4` settles in a few frames.

`pages/home.view` uses the same slower fade on its sidebar loader and keeps the `hidden` condition:

```view
widget(loader, {
  hidden: !$clone.showSidebar;
  alpha: iir($clone.showSidebar, 20);
  source: "skin://components/sidebar.view";
});
```

Focus and sidebar opacity now change slowly enough to see; `hidden` still removes the closed sidebar immediately, so it cannot retain focus while invisible. To undo these changes, restore the original alpha expression and remove the loader's `alpha` line.

## Architecture Patterns

### Component Loading

`pages/home.view` and `pages/directory.view` import `skin://advanced.view` for their macros. Home loads the sidebar through a conditional loader:

```view
widget(loader, {
  hidden: !$clone.showSidebar;
  source: "skin://components/sidebar.view";
});
```

The local clone state controls whether the component is visible. Keep the source path rooted at `skin://` so it resolves from the combined skin root.

### Conditional Loading

The Home and directory page use `$clone.showSidebar` to show or hide the sidebar. In the sidebar, the Playback controls action is hidden unless the current media type is `tracks`.

When changing a conditional action, retain the condition on the action macro call and the focusable widget inside `AdvancedSidebarAction()`. Otherwise an action can be visible in the wrong media context or unreachable by remote navigation.

### Animated Loading

To override Flat's loading view in a copied skin, create `loading.view` at the root of the combined skin, replacing Flat's file in that copied output. Flat's universe loads that path when a page reports that it is loading. Paste this complete view:

```view
widget(container_z, {
  alpha: iir($nav.currentpage.model.loading, 8);
  widget(quad, { color: 0; alpha: 0.45; });
  widget(container_y, {
    align: center;
    widget(container_x, {
      width: 4em;
      height: 4em;
      align: center;
      widget(throbber, {});
    });
    widget(label, {
      align: center;
      caption: _("Loading...");
      bold: true;
    });
  });
});
```

While a directory is loading, the copy shows a centered throbber and `Loading...` over a dim background, then fades the overlay as loading completes. To undo this recipe, restore Flat's original file with `cp "$MOVIAN_SOURCE/glwskins/flat/loading.view" "$PWD/my-skin/loading.view"`.

### Data-Driven Components

`pages/directory.view` clones `$self.model.nodes` and selects a Flat row view from each node's type:

```view
cloner($self.model.nodes, loader, {
  alt: "skin://items/list/default.view";
  source: "skin://items/list/" + $self.type + ".view";
});
```

The `alt` path keeps an unfamiliar node type visible with the default row. When adding a custom row, keep the fallback and add a matching file under `items/list/` in the combined skin.

## Best Practices

- Copy Flat first and the overlay second, because the overlay imports and icon paths rely on the base tree.
- Keep `theme.view` in the combined skin, because `AdvancedHeader()` calls Flat's `BackButton()` and other macros use Flat theme variables.
- Put `focusable` and the visible focus quad on the same widget, because a decorative child cannot make its parent reachable.
- Keep the sidebar action macro inside the focusable list, because opening the sidebar alone does not make its buttons navigable.
- Retain the loader's `hidden` condition when adding a fade, because alpha zero does not remove an invisible component from focus handling.
- Preserve the directory row's `alt` fallback, because unfamiliar item types otherwise have no row view.
- Use a fresh media-file copy for playback checks, because Movian stores resume position and track choice in extended attributes.

### Deciding Whether to Override Flat

Find the current owner before adding a view:

- Use this overlay for Home, directory, sidebar, the video OSD main menu, the landscape audio deck, or the authentication and message popups.
- Edit the corresponding Flat file in the copied output for inherited behavior such as the video page, track-list pages, or another popup.
- Add a new `pages/<type>.view` only when the core or a plugin opens a page with that type.
- Keep the Flat base in the generated output so imports, icons, and fallback routes continue to resolve.

### Live Evidence Checklist

Use the same route and input sequence before and after a view change:

1. Open Home and move remote focus between two services.
2. Activate a service and check the directory title, rows, and focus movement.
3. Open Settings and activate a switch or choice if the screen is part of your change.
4. Open a popup and activate its buttons to check both the visible response and close path.
5. Open the sidebar, move through its actions, activate one, and close the sidebar.
6. For a media change, use a fresh media copy and test the matching audio or video action.
7. Read the first `GLW ... Error` line if a view is blank, then fix the named path before changing unrelated files.

## Advanced Topics

### Custom Event Handling

The Home view toggles local sidebar state when it receives the Menu event:

```view
onEvent(menu, { toggle($clone.showSidebar); });
```

Press Menu on Home to open the sidebar, then press Menu again to close it. This existing Home handler connects the key to sidebar state; keep it when changing unrelated actions.

An action that navigates or answers a popup needs the event sink or navigation helper expected by that widget. Keep the response string from the matching working Flat or overlay view.

### State Management

The Home page stores temporary sidebar visibility in `$clone.showSidebar` and its loader reads that same value:

```view
hidden: !$clone.showSidebar;
```

The sidebar appears only for the active page instance, so opening it does not add a global UI variable. To undo a new state-based component, remove the loader and the handler that changes its state together.

### Expression System

A service icon uses the model's icon when available and a folder icon otherwise:

```view
source: $self.icon ?? "skin://icons/ic_folder_48px.svg";
```

This is the current fallback expression in `pages/home.view`; it chooses an icon at runtime without changing the service model. To remove the fallback, change it to `source: $self.icon;`. To undo that change, restore the expression above.

### Style System

The directory view applies Flat's `PageContainer` style to its outer content container:

```view
widget(container_y, {
  style: "PageContainer";
  AdvancedHeader($self.model.metadata.title ?? _("Directory"));
});
```

`PageContainer` is defined in Flat's root `universe.view`, not in `theme.view`; `style_list.view` supplies list-related styles. To undo a local style experiment, remove the `style: "PageContainer";` property and retain the imported list helpers.

## Reference

- **Overlay source**: `docs/ui/theming/examples/advanced-skin/` contains the files listed in [File Structure](#file-structure).
- **Advanced guide**: `docs/ui/theming/advanced-skin-guide.md` explains how the overlay components fit together.
- **Skin structure**: `docs/ui/theming/skin-structure.md` explains root and routed view files.
- **Minimal comparison**: `docs/ui/theming/examples/minimal-skin/README.md` documents a standalone skin with its own `universe.view`.
- **Flat source**: `glwskins/flat/` is the base copied into the destination.
- **OSD documentation**: `docs/media/osd-system.md` describes the OSD system; this overlay replaces its main menu view.
- **Generator**: `docs/guides/skin-template-generator.md` documents generated minimal and advanced outputs.

The paths are repository-relative. A generated directory can have a different output name, but the source overlay and Flat base remain the same.

## Troubleshooting

### Skin Not Loading

**Symptom:** Movian shows a blank screen or reports missing imports.  
**Cause:** `--skin` points to the overlay directory rather than the combined output, or the overlay was copied before Flat.  
**Fix:** Copy Flat into a new destination, overlay these files second, and start Movian with that destination.

**Symptom:** A `skin://` import reports a missing file.  
**Cause:** The named shared file or asset is absent from the Flat base, or the path is misspelled.  
**Fix:** Check the exact path in the combined output and compare it with the matching path under `glwskins/flat/`.

### Components Not Displaying

**Symptom:** The sidebar loader exists but the sidebar is not visible.  
**Cause:** `$clone.showSidebar` is false or the loader source path does not match the component file.  
**Fix:** Check the Menu handler and use `skin://components/sidebar.view` as the source.

**Symptom:** Directory rows are blank.  
**Cause:** The row type path is missing and there is no usable fallback.  
**Fix:** Keep `alt: "skin://items/list/default.view";` and add a matching row file only for a type you need to customize.

### Navigation Issues

**Symptom:** The sidebar opens, but its buttons cannot be reached or activated.  
**Cause:** The actions are outside the focusable `list_y`, or the action container lacks `focusable` and `onEvent(activate, ...)`.  
**Fix:** Keep each `AdvancedSidebarAction()` call inside the list and keep the macro's focusable container and Activate handler together.

**Symptom:** A focus highlight appears only under the pointer.  
**Cause:** The quad reads hover state but not navigation focus, or the focus color has zero alpha.  
**Fix:** Include `isNavFocused()` in `AdvancedFocus()` and test with a remote-controlled focus move.

### Popup Response Issues

**Symptom:** A message popup displays buttons but stays open after Activate.  
**Cause:** The button event does not deliver the expected `OK` or `Cancel` response to `$self.eventSink`.  
**Fix:** Restore the matching `popupButtonOK()` or `popupButtonCancel()` call from `popups/message.view`.

### Loading Screen Issues

**Symptom:** The custom throbber never appears.  
**Cause:** `loading.view` is not at the combined skin root, or the current page is not in a loading state.  
**Fix:** Place the file beside `universe.view` and open a route that reports `model.loading` while content is fetched.

**Symptom:** The loader dims but does not fade away.  
**Cause:** The alpha expression is not bound to `$nav.currentpage.model.loading`.  
**Fix:** Use `alpha: iir($nav.currentpage.model.loading, 8);` and leave Flat's loader selection intact.

### Performance Problems

**Symptom:** The frame rate falls after a visual change.  
**Cause:** A new effect, image, or repeatedly loaded view adds work to the rendered screen.  
**Fix:** Revert one change at a time and compare the same route and media activity; do not infer a performance change from a single frame.

## Make a first change

For an immediate result, change the header, focus, and background colors in [Changing Colors](#changing-colors). For a title-only change, edit the caption passed to `AdvancedHeader()` in `pages/home.view`.

In C Movian, start with `movian -d --skin "$PWD/my-skin"` and read `<cache-path>/log/movian-0.log` if the screen is blank. The overlay can also open Flat's Log Window from the sidebar. After fixing an error, revisit the same route and input that exposed it.
