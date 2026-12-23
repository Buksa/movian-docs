# Minimal Skin Example

This directory is a standalone Movian skin used to teach the page, list-row, popup, and playback view structure. It runs without copying Flat, but it deliberately keeps the visuals small and leaves several production features out.

## Overview

The example includes a home page, directory and settings lists, a basic video page, a compact audio status line, loading and background views, and a small set of popup views. `openerror.view` displays the failed route's `$self.model.error` text and an Activate action that sends Back. Its focus and event handling can be followed from each view file without first learning a shared macro library.

It is intentionally not a complete media-center interface. It has no full video OSD, no Flat-style log window, no on-screen keyboard, and no large shared theme. Use the advanced overlay when you want to customize Flat rather than build a standalone skin.

## Try it

Run these commands from the root of a checkout of this documentation repository. The destination must not already exist.

```sh
cp -a docs/ui/theming/examples/minimal-skin ./my-skin
movian --skin "$PWD/my-skin"
```

A custom skin is selected at startup with `--skin <path>`. It does not appear in Movian's Settings skin list; that list contains only the built-in Flat and Old skins. To use this example from the generator instead, see `docs/guides/skin-template-generator.md`.

## File Structure

Every listed path exists in this example. The `skin://` paths used from a view resolve relative to this directory.

```text
minimal-skin/
├── README.md — this guide
├── universe.view — standalone entry point and page/popup routing
├── background.view — page backdrop
├── loading.view — loading state and bitrate details
├── pages/
│   ├── home.view — service list
│   ├── directory.view — directory title and typed item rows
│   ├── settings.view — settings title and typed setting rows
│   ├── video.view — video widget and top-aligned title/control strip
│   ├── openerror.view — failed-navigation message and Back action
│   └── unknown.view — fallback for an unsupported page type
├── items/list/
│   ├── action.view — action row
│   ├── bool.view — boolean switch row
│   ├── default.view — fallback row for an unfamiliar item type
│   ├── info.view — informational setting description
│   ├── integer.view — bounded integer slider
│   ├── multiopt.view — choice row and option list
│   ├── separator.view — non-interactive section label
│   └── string.view — focusable text value
└── popups/
    ├── auth.view — authentication response
    ├── filepicker.view — file/directory picker response
    ├── message.view — message with response buttons
    ├── resume.view — resume or start-over choice
    ├── textDialog.view — text dialog response
    └── unknown.view — fallback for an unfamiliar popup type
```

`universe.view` selects the views. `pages/` contains one view for each page type handled here; `items/list/` contains a delegate for each row type; `popups/` contains the popup handlers. There is no `theme.view` in the directory.

`integer.view` displays the setting's current integer and binds a slider to `$self.value`; `info.view` displays `$self.description`. `string.view` binds `$self.value` and forwards the setting's `password`, `fileRequest`, and `dirRequest` metadata to the text widget.

## Key Concepts Demonstrated

### 1. Entry Point (`universe.view`)

The root `universe.view` sets the three example colors and size offset, loads `background.view`, and creates a layer for the navigation pages and popups. It loads the active page by combining the `skin://pages/` directory with the current page model's type. If that view is absent, `pages/unknown.view` is used.

The same entry point loads `popups/<type>.view`, with `popups/unknown.view` as the fallback. Popups are placed above pages, so they can receive focus until their response is sent. The entry point also shows loading state, the compact audio line, and notifications.

For a first debugging pass, follow a visible page from the page cloner in `universe.view` to its `pages/<type>.view`, then follow the next `loader` or `cloner` in that view. A file that is never reached by a loader will not affect the screen.

### 2. Macro System (`theme.view`)

This standalone skin has no `theme.view` and defines no shared `ListItemBevel()`, `PageHeader()`, or `BackButton()` macros. Its page and row views use explicit widget trees, so you can follow focus and Activate handling in one file.

That choice keeps the example focused on the core relationships: a row is a focusable widget, its visible quad reflects `isNavFocused()`, and its Activate handler performs one action. The settings row can be read without resolving macro parameters or imports.

If several new pages begin repeating the same header or button, a shared macro may then be useful. First verify one explicit implementation in the target screen; only then extract it into a new helper view and import that helper from the pages that use it. The advanced overlay shows a separate macro example in `advanced.view`; do not import it into this standalone skin without also copying its Flat dependencies.

### 3. Component Loading

The `loader` widget selects a view file at runtime. In `universe.view`, the background has a fixed source. For directory and settings rows, the source is assembled from the item's type, and the `alt` value points to `items/list/default.view`.

That fallback matters: an item with an unfamiliar type still gets a readable row instead of disappearing. When adding a row, put it under `items/list/` and match its filename to the type Movian supplies. Keep the default fallback so unfamiliar items remain visible.

Popup views use the same pattern at the popup level. The core popup type selects `popups/<type>.view`; `unknown.view` provides a visible fallback when no matching file exists. A popup that appears but does not close usually has a response event mismatch, not a loader problem.

### 4. Page System

The root view clones the navigation page collection. Each cloned page chooses `pages/<type>.view` from its model type, so `pages/home.view`, `pages/directory.view`, and `pages/settings.view` are selected by the core page model rather than by the visible title.

`pages/directory.view` clones `$self.model.nodes` and chooses an item-row view for each node. `pages/settings.view` uses the same routing pattern for settings. `pages/home.view` instead clones the stable service collection and opens the selected service URL.

To add a page, use a page type that the core actually navigates to and create the correspondingly named `pages/<type>.view`. A new file alone does not register a new core page type. Keep `pages/unknown.view` available so an unsupported route remains diagnosable.

## Installation

Use the `--skin` startup argument shown in [Try it](#try-it). The path should name the directory containing `universe.view`, not the `pages/` directory. The skin is not added to the built-in Settings selector, so changing it there will not activate this copy.

For a repeated test, copy the example to a fresh destination or remove the old destination first; `cp -a` should not merge the example into an unrelated skin. A clean launch also makes it clear which file tree Movian is loading.

The skin-template generator can copy this standalone folder or create an advanced overlay on Flat. See `docs/guides/skin-template-generator.md` for its inputs and output locations.

## Customization

### Changing Colors

Open `universe.view` and change `$ui.color1`, `$ui.color2`, or `$ui.color3`. The first color is used by the visible focus quads and bar; the other two are available to the simple rows and controls. Restart or reload, then move remote focus between two rows to confirm the focus treatment changed, rather than relying on the static color alone.

### Changing the Home Page

In `pages/home.view`, the heading caption is `Home`, and the service rows come from `$core.services.stable`. Change the heading text to see a predictable title change. Do not replace the service collection if the goal is only to change the page appearance; the source collection is what keeps the visible service list current.

Each service row is focusable and opens its URL on Activate. The colored quad in the row uses `isNavFocused()`, so the highlight follows controller focus. If you change row spacing or height, verify that focus remains on the same row after scrolling.

### Changing Directory Rows

Open the matching file under `items/list/`. `bool.view` toggles a boolean, `multiopt.view` opens a list of options, `action.view` invokes an action, and `string.view` displays a text value. `default.view` is the fallback; change it only if you want a different display for unfamiliar item types too.

Keep a row's `focusable`, `onEvent(activate, ...)`, and focus quad together. A caption can render correctly while the row remains unusable if the event handler or focus owner is moved to a different container.

### Changing Video Controls

`pages/video.view` hosts the primary video widget and a compact title, seek display, and Play/Pause control strip. The strip is aligned at the top so bottom-positioned subtitle overlays remain unobstructed. Change the strip's height or spacing in that file, then play a video with subtitles and check both the text and control focus.

The minimal view is intentionally not a full OSD. If you need the stock video menu, track chooser, seek controls, or richer playback actions, use Flat or start from the advanced overlay instead of adding untested controls here.

### Changing Popups

`popups/message.view` draws the message and its available buttons. Each button responds through the popup's event sink. Make a temporary test popup with both OK and Cancel, activate each button, and confirm the popup closes with the expected response before changing the shared popup layout.

The other popup files are type-specific. Check the corresponding current file before changing response strings; a visual label is not itself the response that the core expects.

## Make a first change

For a color, edit `$ui.color1` in `universe.view`. For a title, edit `caption: _("Home");` in `pages/home.view`. Press F5 to reload the UI or restart Movian with the same `--skin` path to see the change.

In C Movian, F5 reloads the UI. If the current platform does not deliver F5, restart Movian with the same `--skin` path.

## Text input and limits

Text fields are focusable, but this skin does not include Flat's on-screen keyboard. With a remote, Activate focuses a text field but does not open a keyboard, so arbitrary text entry is unavailable. Use a hardware keyboard or copy Flat's keyboard views and their dependencies into the skin.

The file picker is different from ordinary text entry. It is a core popup and can be navigated with the remote, but it does not provide arbitrary keyboard text entry.

## If a screen is empty

This standalone skin does not load Flat's `log.view`, so F4 does nothing here. For C Movian, start with `movian -d --skin "$PWD/my-skin"` and inspect `<cache-path>/log/movian-0.log`. Remote-only users can temporarily switch to Flat or the advanced overlay, open its sidebar or video OSD menu, and choose **Log Window**.

Read the first `GLW ... Error` line. It identifies a view file and line. Check that the named file exists and that its spelling and relative location match the loader that requested it. Fix that error before changing unrelated layout; several unrelated changes make the first failure harder to isolate.

If the error names a macro, inspect the view's imports and the macro definition it relies on. This example has no shared macro file, while the advanced overlay imports Flat's theme and defines its own additions in `advanced.view`.

After fixing a view, press F5 in C Movian or restart with the same `--skin` path. Revisit the same screen and activate the same control. A syntax check can pass even when a loader never selects the file or when focus is not visible.

## Next Steps

1. Read `docs/ui/theming/minimal-skin-guide.md` alongside the files named in each step. Its live checklist covers page selection, focus, settings, popups, and video.
2. Compare `pages/directory.view` with the row selected from `items/list/`; this is the smallest useful example of a page delegating its rows.
3. Compare `universe.view` with Flat's `glwskins/flat/universe.view` only when you need to understand a production entry point. Do not copy Flat imports without copying their dependencies.
4. If the goal is to customize a few Flat screens rather than own the entire entry point, move to `docs/ui/theming/examples/advanced-skin/README.md` and keep Flat as the base.
5. If the goal is a repeatable generated starter, see `docs/guides/skin-template-generator.md`. Confirm the generated file tree before assuming it matches this hand-written example.

## Reference

- **This example**: `docs/ui/theming/examples/minimal-skin/` contains the entry point, pages, typed rows, and popup handlers described above.
- **Walkthrough**: `docs/ui/theming/minimal-skin-guide.md` gives the longer build-and-test sequence.
- **Skin structure**: `docs/ui/theming/skin-structure.md` describes the role of the root and routed views.
- **Macro reference**: `docs/ui/theming/macro-reference.md` documents the wider GLW macro system; the minimal example itself defines no shared macros.
- **Flat reference**: `glwskins/flat/` is a complete skin for deeper comparisons, not a file-for-file dependency of this standalone example.
- **Advanced comparison**: `docs/ui/theming/examples/advanced-skin/README.md` explains a small overlay on Flat.

## Summary

The engine starts from `universe.view`; that file supplies this standalone skin's colors and routes page, popup, loading, background, audio-line, and notification views. Page views delegate rows to `items/list/`, which keeps each item type explicit and gives unfamiliar types a fallback.

The example is intentionally smaller than Flat: no shared `theme.view`, no on-screen keyboard, and no full video OSD. Run it with `--skin <path>`, inspect one loader path at a time, and confirm the visible result and event response on the screen being changed.
