# Minimal skin example

A small standalone Movian skin for learning the view-file layout. It has a home page, directory and settings lists, simple video and audio UI, and basic dialogs. It is intentionally plain: it has no full OSD, no advanced media controls, and no on-screen keyboard.

## Try it

Run these commands from the root of a checkout of this documentation repository. The destination must not already exist.

```sh
cp -a docs/ui/theming/examples/minimal-skin ./my-skin
movian --skin "$PWD/my-skin"
```

A custom skin is selected at startup with `--skin <path>`. It does not appear in Movian's Settings skin list; that list contains only the built-in Flat and Old skins. To use this example from the generator instead, see `docs/guides/skin-template-generator.md`.

## What each file does

- `universe.view` is the entry point. It loads the background, page views, popup views, loading view, audio line, and notifications. The `layer` keeps pages and popups in the right focus order.
- `background.view` draws the page's backdrop; `loading.view` shows loading status and optional bitrate details.
- `pages/home.view` lists services. `pages/directory.view` and `pages/settings.view` load a row view for each item type. `pages/video.view` displays video, title, progress, and a Play/Pause control. `pages/unknown.view` names an unsupported page and offers a Home action.
- `items/list/action.view`, `bool.view`, `default.view`, `multiopt.view`, `separator.view`, and `string.view` draw settings and directory rows. `default.view` is the fallback for an unfamiliar item type.
- `popups/message.view`, `textDialog.view`, `auth.view`, `filepicker.view`, and `resume.view` handle the corresponding core dialogs. `popups/unknown.view` keeps an unfamiliar dialog visible and dismissible.

## Make a first change

For a color, edit `$ui.color1` in `universe.view`. For a title, edit `caption: _("Home");` in `pages/home.view`. Press F5 to reload the UI or restart Movian with the same `--skin` path to see the change.

## Text input and limits

Text fields are focusable, but this skin does not include Flat's on-screen keyboard. In the tested remote-only flow, Activate focuses a text field but does not open a keyboard; the remote user cannot enter arbitrary new text through this skin. A hardware keyboard can still be used, or copy Flat's keyboard views and their dependencies into the skin.

## If a screen is empty

Open the log with F4 and read the first `GLW ... Error` line. It gives the failing view and line. Check that the named file exists and that the syntax matches a working view nearby; when asking an AI for help, include that exact log line and the small surrounding code block. After fixing it, press F5 or restart with `--skin`.
