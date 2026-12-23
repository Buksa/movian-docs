# Advanced Skin Example

This directory is a small overlay on Movian's stock Flat skin. It is not a standalone skin and it is not a second copy of Flat: Flat remains responsible for the root universe, shared styles and macros, icons, item rows, most popups, playback controls, and notification views. The files here replace or add selected screens so each change can be studied without carrying a full skin fork.

## Overview

The overlay demonstrates a few focused changes: a custom blue background, a small macro file, service and directory pages, a navigation sidebar, one video OSD main menu, an audio-track playdeck, and authentication and message popup overrides. The examples use Flat's existing models and controls rather than creating a separate settings, navigation, or media framework.

The example is useful when you want to change part of Flat while retaining its existing routes and fallback behavior. It is not suitable as a directory passed directly to `--skin`: without Flat's root `universe.view` and shared files, the overlay is incomplete.

## Try it by overlaying Flat

Run from the root of a checkout of this documentation repository. Set `MOVIAN_SOURCE` to a Movian source checkout that contains `glwskins/flat`; use a new destination directory.

```sh
MOVIAN_SOURCE=/path/to/movian-source
cp -a "$MOVIAN_SOURCE/glwskins/flat" ./my-skin
cp -a docs/ui/theming/examples/advanced-skin/. ./my-skin/
movian --skin "$PWD/my-skin"
```

A custom skin starts with `movian --skin <path>`. It cannot be selected in Settings: the built-in skin list contains Flat and Old only. The copy order matters: copy Flat first, then overlay this example's files.

The generator can do both copies when it receives the source path:

```sh
node tools/generate-skin-template.js my-skin --type=advanced --movian-source="$MOVIAN_SOURCE"
movian --skin "$PWD/generated-skins/my-skin"
```

The destination must be new or intentionally disposable. The second copy overlays the files from this directory onto the Flat tree. Do not reverse the order or the Flat files will replace the teaching views.

## File Structure

This tree is the complete set of files in the example directory. Every file below is an override or addition; all unlisted resources come from the Flat copy.

```text
advanced-skin/
├── README.md — this guide
├── advanced.view — Flat theme import and three teaching macros
├── background.view — solid blue page background
├── components/
│   └── sidebar.view — navigation, system/media info, and log actions
├── osd/
│   └── osd_main.view — custom main video OSD menu
├── pages/
│   ├── home.view — service list and sidebar entry point
│   └── directory.view — directory list using Flat rows and scrollbar
├── playdecks/
│   └── landscape/
│       └── tracks.view — audio-track playdeck override
└── popups/
    ├── auth.view — authentication popup override
    └── message.view — message popup override
```

There is no local `universe.view`, `theme.view`, `loading.view`, `pages/video.view`, or video playdeck in this directory. Flat supplies those paths and continues to handle every page, popup, or control that this overlay does not replace.

## Key Features

### 1. Extended Global Configuration

The historical heading is retained for anchor compatibility, but this overlay does not define an extended global configuration. It has no `universe.view` and does not set a new global color palette or animation variables. `advanced.view` imports Flat's `theme.view`; the header and background use local color literals, and the focus treatment uses Flat's `$ui.color1` value.

That is intentional. The example shows how to add a few local treatments without taking ownership of global defaults. If you want to change a shared Flat variable, inspect the Flat version and every consumer before changing it in the copied skin; the value may affect many screens outside this overlay.

### 2. Extended Macro Library

There is no 15-macro library here. `advanced.view` adds three macros on top of Flat's imported macros:

- `AdvancedHeader(TITLE)` draws a blue title band and uses Flat's `BackButton()` when navigation can go back.
- `AdvancedFocus()` draws the example's translucent focus quad using Flat's primary color and navigation focus state.
- `AdvancedSidebarAction(CAPTION, ICON, EVENT, HIDDEN)` gives sidebar actions a common height, icon/label layout, event handler, and focus treatment.

The first two are used by the home and directory pages. The sidebar macro is used for its navigation and system actions. Keep the import of `skin://theme.view`: the header depends on Flat's `BackButton()`, and the focus colors depend on Flat's theme values.

The existing focus macro is an example to copy when adding one consistent highlight. This excerpt is copied from `advanced.view`:

```view
#define AdvancedFocus() {
  widget(quad, {
    fhpSpill: true;
    color: $ui.color1;
    alpha: 0.12 * isHovered() + 0.32 * isNavFocused();
  });
}
```

Change the macro only after checking a live focused row. A hover-only change is not enough for remote navigation: verify that the alpha changes when controller focus moves.

### 3. OSD System

`osd/osd_main.view` replaces only the main video OSD menu. It presents subtitle selection, audio-track selection, and subtitle/audio/video settings actions. Those actions hand off to Flat's existing OSD pages and focus IDs; this overlay does not supply its own settings pages or track-list pages.

The OSD file imports Flat's theme and `menu/sidebar_include.view`, then builds the example menu around Flat's `SIDEBAR_ACTION` pattern. This is why the copied Flat tree must be present. If a track list does not appear, check the Flat page target and imported menu helper before adding another OSD file.

The buttons are connected to core media state through the existing Flat pages. For a real test, start a video, open the menu, choose an available subtitle or audio track, and confirm the selected track or playback result. A menu that merely renders its labels has not proved its event path.

### 4. Media Player UI

The only playdeck override in this directory is `playdecks/landscape/tracks.view`, which is loaded for the global audio track deck. It displays the current title and artist, album art or an audio icon, elapsed/duration values, a seek control, and previous/play-pause/next buttons.

The video page, video playdeck, playback core, and most OSD controls remain Flat's. Do not describe this file as a complete media player or copy it to a video path: it is specifically the landscape audio-track deck.

Its controls deliver `PreviousTrack`, `PlayPause`, and `NextTrack` to the current media event sink. Before changing an icon or event, inspect the active media type and test with actual audio tracks; a screenshot of a static empty deck does not prove playback works.

### 5. Popup System

`popups/auth.view` and `popups/message.view` replace those two popup types. Authentication presents the existing username/password fields and response actions. The message view displays the message text and its available buttons, delivering the selected response to the popup event sink.

Other popup types continue to use Flat. This directory has no file picker, resume, or generic text-dialog override. If one of those popups appears, that is expected: it is being drawn by the copied Flat skin, not by a missing file in this overlay.

When testing a popup, check both its visible text and what happens after Activate or Back. A button label can be visible while its response value is wrong; the popup should close through the core's expected response path.

### 6. Notification System

Notifications are supplied by Flat's universe and notification views. This overlay does not contain a notification component or define toast timing, progress behavior, or notification styling. A notification visible while this overlay is active is therefore evidence that Flat's base files remain in place, not an extra feature implemented here.

### 7. Advanced Animations

This overlay does not provide the old example's claimed set of smooth page and loading animations. It does not override `loading.view`, and it does not define animation speed variables. Keep the heading for older links, but do not treat an animation system as part of this example.

If animation is the goal, inspect the corresponding Flat view in the copied tree first and modify that implementation there. Then test both entry and exit states on the screen; an animated property that never becomes visible can parse without producing a meaningful transition.

## Installation

Use the manual copy sequence in [Try it by overlaying Flat](#try-it-by-overlaying-flat), or use the generator command there with a `MOVIAN_SOURCE` path. The launcher must point to the final directory containing the copied Flat `universe.view` and the overlay files.

This folder by itself is not installable as a full skin. If the output directory lacks Flat's `universe.view`, theme, styles, icons, or routed files, the overlay's imports and `skin://` paths will fail. The stock Settings skin list only contains built-in choices, so start Movian with the final directory as the `--skin` argument.

For a clean comparison, use a new output directory for each source or generator run. When updating an existing overlay, copy the new Flat base first and this example second, then inspect the resulting files before launching.

## Customization Guide

### Changing Colors

The background color is a local literal in `background.view`. The title band has a separate local literal in `advanced.view` inside `AdvancedHeader()`. Change one value at a time, restart or reload, and compare the home or directory header with the prior screenshot.

`AdvancedFocus()` uses `$ui.color1` from Flat's theme. It does not define that variable. If you want the focus hue changed only in these views, change the macro's `color` expression; if you want the whole Flat skin recolored, inspect the base theme and all its consumers first.

The focus quad is also the visible proof of remote focus. After changing the color or alpha, move focus between two services, or between directory rows, and confirm the highlight follows the active row rather than remaining on the last hovered item.

### Adding Custom Macros

Place a shared teaching macro in `advanced.view`, next to the three existing `Advanced...` macros, and import `skin://advanced.view` from any overlay view that calls it. Keep the macro name specific enough to avoid colliding with a Flat macro. Use `AdvancedFocus()` as the source example rather than inventing widget properties.

A macro should remove repeated view structure, not conceal one-off page behavior. If only one view needs a layout, leave it in that view. When extracting a repeated header or action, change one call site first and confirm the resulting screen before migrating the rest.

Do not rename or remove `AdvancedHeader`, `AdvancedFocus`, or `AdvancedSidebarAction` without updating their existing callers in `pages/home.view`, `pages/directory.view`, and `components/sidebar.view`.

### Creating New Pages

Add `pages/<type>.view` only for a page type the core actually navigates to. Flat's universe resolves page types by name, so a correctly named view can replace a Flat page when that route is opened. A new file does not create a new route or register a new core page type.

Start from `pages/directory.view` when the new view is a list. It already uses Flat's `PageContainer`, `SearchBar`, and `ScrollBar` patterns and delegates each item to Flat's row views. Start from `pages/home.view` when the page should show services and an explicit sidebar entry point.

Import `skin://advanced.view` if the new page uses the example header or focus macro. Leave Flat's existing page fallback and dependencies in the copied tree. Then open the exact route and verify its title, focus movement, row activation, and Back behavior.

### Customizing Animations

There is no local animation recipe to tune in this overlay. `advanced.view` contains no animation speed configuration, and this directory does not replace Flat's loading screen or video page. The audio playdeck includes a seek slider, but that is not a general page-transition system.

For an animation change, first identify which Flat file owns the visible transition, make the change in the copied skin rather than this overlay's README example, and compare the start and settled states. Keep the source change limited to the target view and recheck ordinary navigation; transition code can affect how focus is handed off.

## Architecture Patterns

### Component Loading

`pages/home.view` and `pages/directory.view` import `skin://advanced.view` for their local macros. The home page loads the sidebar only when its local state says the sidebar is open. The loader points to the overlay file, while Flat continues to resolve other resources from the combined skin root.

The actual loader excerpt below is copied from `pages/home.view`:

```view
  widget(loader, {
    hidden: !$clone.showSidebar;
    source: "skin://components/sidebar.view";
  });
```

This is not an installation-time file copy: it is a view selected by Movian while the page is active. Check both that the source path exists in the final combined skin and that the `hidden` expression permits the loader to be shown.

### Conditional Loading

The home and directory page keep their sidebar loader hidden unless `$clone.showSidebar` is true. `components/sidebar.view` also conditionally hides its audio-deck shortcut unless the current media type is tracks. These conditions use properties already present in the source; do not replace them with an unverified global setting.

The audio action excerpt is copied from `components/sidebar.view`:

```view
    AdvancedSidebarAction(_("Playback controls"),
                  "skin://icons/ic_play_arrow_48px.svg",
                  { focus("audio-playpause"); },
                  $core.media.current.type != "tracks");
```

When changing a condition, test both states: no active track and an active track. A single screenshot cannot show that a conditional action appears and disappears correctly.

### Animated Loading

The overlay does not implement an animated loader. Flat's `loading.view` remains in control, and no local file in this directory changes the loading state. Avoid copying the earlier sample's `time`, `effect`, or animation variables as if they were verified properties for this overlay.

If you need a loading change, edit or replace the Flat `loading.view` in the combined output and test a real loading route. Keep that change separate from the overlay examples so the dependency is visible to the next reader.

### Data-Driven Components

`pages/directory.view` clones `$self.model.nodes` and selects an item view from each node's type. It supplies Flat's default row if a specific row type cannot be loaded. This keeps the directory page data-driven while allowing the overlay to leave the row library unchanged.

The routing excerpt is copied from `pages/directory.view`:

```view
      cloner($self.model.nodes, loader, {
        alt: "skin://items/list/default.view";
        source: "skin://items/list/" + $self.type + ".view";
      });
```

Keep the `alt` path when customizing the list. If a row disappears, check the type-specific path and the fallback before changing the cloner or the model collection.

## Best Practices

These practices follow the checked-in source and the live-tested behavior of the overlay:

- **Keep Flat as the base.** Copy its tree first and overlay these files second. The imports, icons, page rows, video controls, and unmodified popups depend on it.
- **Keep local responsibilities narrow.** The three macros are in `advanced.view`; the sidebar, OSD main menu, pages, audio deck, and popup overrides each have their own file.
- **Retain a fallback.** The directory view uses Flat's default row when there is no type-specific item view. Do not remove the fallback without testing unfamiliar content types.
- **Preserve focus and action wiring.** Sidebar entries and popup buttons have a focusable owner and an Activate response. A visible caption alone is not an interactive control.
- **Test both visibility states.** Open and close the sidebar; open the OSD and close it; test a media-dependent action with and without a matching track.
- **Check the complete route.** For a popup or menu, inspect the visible state and activate its buttons. For a page, move focus, activate a row, and return with Back.
- **Use source evidence for additions.** The old README claimed a full macro library, animation system, and complete video controls that this directory does not contain. Compare a proposed pattern against the actual view before documenting or copying it.

Do not claim performance wins from fewer files or nested containers without measuring them. This example is a teaching overlay, not a performance benchmark.

### Deciding Whether to Override Flat

Before adding another file, identify which layer currently owns the behavior:

- Use this directory when the change is a narrow example of a page, sidebar action, OSD main menu, audio deck, or one of the two popup types already listed.
- Use the copied Flat file when the behavior is inherited and the task is to change that shared behavior, such as the video page, loading screen, track-list page, or another popup.
- Keep an override out of this directory when it is only a local experiment in the generated output and is not part of the checked-in teaching example.
- Do not create a second file with a similar name to compensate for a missing route. Trace the `source:` or page type that Movian actually loads.

When asking an AI to help with a change, provide the final combined skin path, the exact view path that should load, the action you performed, and the first relevant log line. This prevents a suggestion for a standalone file from being mistaken for an overlay that depends on Flat.

The user-visible proof should match the ownership layer: a page title and row activation for a page override, a focused action and close path for a sidebar, a real response for a popup, or a selected track for an OSD action.

If a modified Flat dependency is not inside this example directory, say so when describing the resulting skin. The README's file tree intentionally lists only the ten checked-in overlay files.

### Live Evidence Checklist

A syntax check cannot show that a loader selected the right file or that the event reached the core. For a small change, check the screen that owns it:

1. Start from the completed Flat-plus-overlay directory, not the source overlay by itself.
2. Navigate to the page or popup whose route was changed.
3. Confirm the expected file's visible title, icon, focus treatment, and current data.
4. Activate the relevant control and verify its destination or response.
5. Use Back or the page's close action and confirm that focus returns to a sensible place.
6. For an OSD or playdeck change, start real media and test the matching track or playback action.
7. Recheck the same route after changing a shared Flat dependency, since that dependency may serve other screens.

Keep the screenshot and the action result together when recording a live check. The picture proves what was visible; the activation proves the control was not only decorative.

## Advanced Topics

### Custom Event Handling

The home and directory pages handle menu, Back, Cancel, and Left events to open or close their sidebar. Sidebar items use Activate handlers for navigation, system information, log display, and the audio-playback focus action. The message and authentication popups deliver their response through the popup's event sink.

The OSD main menu uses existing Flat action helpers to select track or settings pages and focus the matching Flat view. If you customize an event, preserve its target and response string from the existing source. A handler that runs but sends the wrong response can leave a popup open or focus a view that is not loaded.

To debug an event, name the exact view, event, and expected visible result. Then reproduce it with a remote or keyboard and observe whether the state changed. Do not infer a working handler from syntax checking alone.

### State Management

The overlay uses per-view clone state for temporary navigation: `$clone.showSidebar` controls sidebar visibility and `$clone.osdpage` is used by the video OSD menu. These states belong to their view instances; they are not a new global UI configuration.

The base theme and media models remain the source of shared color and playback data. Avoid adding a duplicate global variable for a value already supplied by Flat or the core. When a state field is changed, verify both the state transition and the view that reads it.

### Expression System

The files use expressions to choose a label, icon, visibility state, or row path from current model data. For example, the directory source is built from `$self.type` with an explicit fallback, and the sidebar action is hidden when the current media type is not tracks.

`AdvancedFocus()` also combines hover and navigation focus to vary alpha. When editing an expression, check each branch in a live state that reaches it. A value can be syntactically valid while the branch you care about is never selected.

### Style System

The directory view imports Flat's `styles/style_list.view` and uses the `PageContainer` style and Flat's search and scrollbar helpers. The overlay does not define a replacement global style sheet. This keeps its directory layout consistent with the copied base while the title and focus treatment remain local.

If changing a style in the copied Flat tree, check other callers of that style before changing a shared definition. If the change should affect only this example page, prefer a local widget or macro in the overlay instead.

## Reference

- **Overlay source**: `docs/ui/theming/examples/advanced-skin/` contains only the files listed above.
- **Advanced guide**: `docs/ui/theming/advanced-skin-guide.md` walks through the example and its live checks.
- **Skin structure**: `docs/ui/theming/skin-structure.md` explains the root and routed view files.
- **Minimal comparison**: `docs/ui/theming/examples/minimal-skin/README.md` documents a standalone skin with its own `universe.view`.
- **Flat source**: `glwskins/flat/` is the base copied into the destination. Inspect the exact Flat revision used by the Movian checkout you run.
- **OSD documentation**: `docs/media/osd-system.md` describes the broader OSD system; this overlay only replaces its main menu view.
- **Generator**: `docs/guides/skin-template-generator.md` documents creation of a generated advanced overlay.

The paths above are repository-relative. A generated directory may have a different output name, but the source directory and the Flat base remain the same.

## Troubleshooting

### Skin Not Loading

This directory cannot load by itself. Verify that the destination contains the Flat `universe.view`, then confirm that the overlay copy happened after the Flat copy. Starting Movian with the source example directory directly omits the base and is not the documented installation path.

If the skin launches but a view reports an import error, check the spelling of the `skin://` path and confirm the corresponding Flat resource exists in the exact checkout used for the run. Do not repair an import by adding a duplicate file with a different implementation until you know which base file is missing.

### Components Not Displaying

Follow the requesting view's `source:` path. The sidebar is `components/sidebar.view`; the custom OSD menu is `osd/osd_main.view`; the custom pages are the two files under `pages/`; and the audio deck is `playdecks/landscape/tracks.view`. Other component paths intentionally resolve to Flat.

If a loader is conditional, inspect the condition as well as the path. If a page uses an item model, confirm the model contains nodes and that the Flat row fallback is present. A successful syntax check only proves the file parses; it does not prove the intended source was selected.

### Navigation Issues

Check that the expected widget owns `focusable`, its highlight is visible under navigation focus, and Activate is handled at that same control. In the sidebar, actions are part of a wrapping vertical list; opening the sidebar alone does not prove that its buttons can be reached or activated.

For the home and directory pages, use the menu action or visible menu entry to open the sidebar, then move focus through it and activate Home or Settings. Use Back or the page's close handling to leave it. For the video OSD, open the main menu and select a real track or settings item, not just a heading.

### Performance Problems

The Flat System Info view can display `$ui.framerate`; the core updates this property from rendered frame timing. In this overlay, open the sidebar and choose **System Info** to see Flat's information panel. Treat that display as an observation of a running session, not a benchmark or proof that one widget change caused a performance difference.

Compare the same route and activity before and after a change, and check for a sustained difference rather than one frame. Do not add speculative layout constraints or remove nested containers solely because they look expensive; this example has no measured performance target.

## Make a first change

Change the header color or `AdvancedFocus()` treatment in `advanced.view`, or change the caption passed to `AdvancedHeader()` in `pages/home.view`. Restart Movian with the same `--skin` path, or press F5 to reload the UI.

In C Movian, F5 is the core UI-reload shortcut. The shortcut mapping is source-verified for C Movian; use restart with the same `--skin` path where that key is not delivered. For remote-only log access, open the Flat or advanced sidebar and choose **Log Window**; during video, the Flat/advanced OSD menu also exposes that action.

If the screen is empty, open the log with F4. Read the first `GLW ... Error` line: it names the view file and line that failed. Check that the referenced Flat file exists and that the view syntax matches the surrounding code before changing more files.

F4 is documented here for C Movian when using Flat or this overlay, because the overlay inherits Flat's log view. This overlay does not provide that log view itself. On a remote, use the menu route above; the C Movian key mapping and log path are not claims about Movian Go.

## License

This example is documentation source rather than a separately packaged skin. Follow the license notices that apply to this documentation repository and to the Flat files copied into the combined skin. This README does not grant rights beyond those notices, and the overlay does not replace the licensing terms of its dependencies.
