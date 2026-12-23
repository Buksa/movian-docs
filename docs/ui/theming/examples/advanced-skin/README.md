# Advanced skin example

This directory is an overlay on Movian's stock Flat skin, not a standalone skin. Flat supplies `universe.view`, shared macros and styles, icons, loading, settings rows, and the rest of the base files. The files here replace or add focused examples: a header and focus macro, home and directory pages, a sidebar, an OSD menu, an audio-track playdeck, and authentication and message popups.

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

## Files in this overlay

- `advanced.view` imports Flat's `theme.view` and defines the example's header, focus treatment, and sidebar action.
- `pages/home.view` lists services; `pages/directory.view` uses Flat's item rows and scrollbar.
- `components/sidebar.view` adds a small navigation sidebar.
- `osd/osd_main.view` adds a video menu while Flat keeps responsibility for playback and track pages.
- `playdecks/landscape/tracks.view` draws the audio deck and track controls.
- `popups/auth.view` and `popups/message.view` customize two popup types. Other popup types continue to use Flat.
- `background.view` replaces Flat's background with a solid blue quad.

This is a teaching overlay, not a complete new skin. It depends on files and assets from Flat, and it does not include its own `universe.view`, icons, item-row library, on-screen keyboard, or every OSD and popup view. Keep the Flat files in the destination.

## Make a first change

Change the header color or `AdvancedFocus()` treatment in `advanced.view`, or change the caption passed to `AdvancedHeader()` in `pages/home.view`. Restart Movian with the same `--skin` path, or press F5 to reload the UI.

If the screen is empty, open the log with F4. Read the first `GLW ... Error` line: it names the view file and line that failed. Check that the referenced Flat file exists and that the view syntax matches the surrounding code before changing more files.
