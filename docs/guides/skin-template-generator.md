# Skin Template Generator

!!! warning "Put `cloner(...)` inside a parent widget"
    Some examples show only a fragment that starts with `cloner(...)`. In a real view file it must stand inside a parent, for example `widget(list_y, { ... })`. At the top level of a view file it crashes the player.

The Movian Skin Template Generator copies one of the checked-in skin examples into a new directory. It does not synthesize a new `universe.view`, edit colors, or add files beyond the selected example and, for an advanced overlay, the Flat skin.

## Overview

The generator copies one of two examples:

- **Minimal** copies the standalone `docs/ui/theming/examples/minimal-skin/` directory. It includes a small but working set of page, row, and popup views; it has no `theme.view` or on-screen keyboard.
- **Advanced** first copies `glwskins/flat/` from a Movian source checkout, then overlays `docs/ui/theming/examples/advanced-skin/`. The overlay supplies selected home, directory, sidebar, OSD, audio-playdeck, and popup views. Flat supplies the rest.

Neither option generates files from form fields or color options. The copied example files are the source of truth.

## Installation

The generator is included in the Movian documentation repository under `tools/generate-skin-template.js`.

### Requirements

- Node.js available as `node`
- A checkout of this documentation repository

### Verify Installation

From the documentation repository root, inspect the available options:

```bash
node tools/generate-skin-template.js --help
```

The shell and PowerShell wrappers pass their arguments through unchanged. For example, `./tools/generate-skin.sh my-skin --type=advanced --movian-source=/path/to/movian-source` uses the same options on Linux/macOS.

## Usage

### Basic Syntax

```bash
node tools/generate-skin-template.js <skin-name> [options]
```

### Quick Start Examples

**Generate a minimal skin:**
```bash
node tools/generate-skin-template.js my-custom-skin
```

**Generate an advanced overlay:** set `MOVIAN_SOURCE` to a source checkout containing `glwskins/flat` and pass it to the generator.
```bash
node tools/generate-skin-template.js my-advanced-skin --type=advanced --movian-source="$MOVIAN_SOURCE"
```

**Choose the parent directory:** `--output` is a parent path; the generator creates a new child directory named after the skin.
```bash
node tools/generate-skin-template.js my-skin --output=../my-skins/
```

**Change a color:** the generator has no color flags. Edit the copied example's `$ui.color1` value in `universe.view` (minimal) or the actual color in `advanced.view` (advanced).

### Using Shell Wrappers

For convenience, shell wrappers are provided:

**Linux/macOS:**
```bash
chmod +x tools/generate-skin.sh
./tools/generate-skin.sh my-custom-skin
```

**Windows (PowerShell):**
```powershell
.\tools\generate-skin.ps1 my-custom-skin
```

## Command-Line Options

### Required Arguments

| Argument | Description |
|----------|-------------|
| `<skin-name>` | Name of the skin to generate (letters, numbers, hyphens, and underscores only) |

### Optional Flags

| Option | Description | Default |
|--------|-------------|---------|
| `--type=TYPE` | Copy `minimal` or `advanced` | `minimal` |
| `--output=PATH` | Parent directory for the new skin | `./generated-skins` |
| `--movian-source=PATH` | Source root containing `glwskins/flat`; required for advanced | none |
| `--help`, `-h` | Print usage and exit without generating files | - |

The generator resolves a relative `--output` path from the directory where the command runs. The skin name is one directory name: letters, digits, underscores, and hyphens are accepted, but spaces and dots are rejected. The destination must not already exist; the parent directory is created when needed.
Do not pass `--movian-source` for a minimal output; the generator rejects that combination.

## Template Types

### Minimal Template

The minimal template includes:

```
my-skin/
├── README.md
├── universe.view
├── background.view
├── loading.view
├── pages/                 # home, directory, settings, video, openerror, unknown
├── items/list/            # action, bool, default, info, integer, multiopt, separator, string
└── popups/                # auth, filepicker, message, resume, textDialog, unknown
```

**Best for:**

- Learning how pages, rows, and popup views fit together
- Starting a small skin with an existing set of screens
- Exploring one real view at a time

**Limits:**

- No shared `theme.view` macro library or on-screen keyboard
- Does not include every Movian page or OSD screen
- Start a custom skin with `movian --skin <path>`; it is not added to Settings' built-in skin list

### Advanced Template

The advanced template is not built on top of the minimal template. It copies Flat and then overlays only the files in `advanced-skin/`:

```
my-skin/
├── universe.view          # Copied from Flat
├── theme.view             # Copied from Flat
├── icons/                 # Copied from Flat
├── pages/                 # Flat pages plus home.view and directory.view overrides
├── items/                 # Flat row views
├── popups/                # Flat popups plus auth.view and message.view overrides
├── playdecks/             # Flat decks plus landscape/tracks.view override
├── osd/                   # Flat OSD plus osd_main.view override
└── components/sidebar.view
```

**Best for:**

- Studying how a small overlay reuses Flat's existing views and assets
- Replacing selected pages and dialogs without copying their implementations by hand
- Exploring an audio-track playdeck and the main OSD menu

**Limits:**

- It is an overlay, not a standalone skin; keep the copied Flat files
- It does not provide every OSD, playdeck, popup, or row view
- Do not describe it as production-ready without testing your own changes

## Generated Files

### universe.view

The main entry point that sets up:

- **Global Configuration**: UI sizing and color values
- **Routing**: page and popup loaders select views by the current model type
- **Component Loading**: background, loading indicator, pages, and popups
- **Core UI**: audio line and notification handling
- **Fallbacks**: unknown page and popup views

**Key Features:**
```view
// From minimal-skin/universe.view
$ui.color1 = "#4192ff";
$ui.color2 = "#306cbe";
$ui.color3 = "#c2ddff";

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

### theme.view

The minimal example does not include `theme.view`; its page and row files contain their own widgets. The advanced overlay's `advanced.view` imports Flat's `theme.view` and defines `AdvancedHeader()`, `AdvancedFocus()`, and `AdvancedSidebarAction()`. Its OSD uses Flat macros, and `OSD_SETTINGS_MENU()` belongs to Flat's `osd/osd_settings.view`, not to the example's macro file.

### background.view

The minimal example uses the current page's backdrop when present and falls back to a gradient; the advanced overlay replaces Flat's background with a solid blue quad. These are the actual opening lines from the standalone view:

```view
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

### loading.view

The standalone example uses Movian's `throbber` widget and displays the current loading status, bitrate, and optional I/O details. This abbreviated excerpt is copied from `minimal-skin/loading.view`:

```view
widget(throbber, {
});

widget(label, {
  align: center;
  caption: $nav.currentpage.model.loadingStatus;
  bold: true;
});

cloner($nav.currentpage.model.io.infoNodes, container_x, {
  spacing: 0.5em;
  widget(label, { caption: $self.title + ":"; });
  widget(label, { caption: $self.info; });
});
```

### README.md

The generator copies the README from the selected example along with its views. The minimal README documents a standalone folder; the advanced README explains the Flat overlay and the source checkout it needs. Neither README is synthesized from generator options.

## Workflow

### 1. Generate Skin

```bash
# Minimal: copies the standalone example
node tools/generate-skin-template.js my-skin --type=minimal

# Advanced: requires a Movian source checkout with glwskins/flat
node tools/generate-skin-template.js my-skin --type=advanced --movian-source=/path/to/movian-source
```

### 2. Review Generated Files

```bash
cd generated-skins/my-skin
ls -la
```

Check the structure and review the generated files.

### 3. Customize

**Edit an existing color or title first.** In the minimal copy, change a color in `universe.view` or the Home caption in `pages/home.view`; these lines are from the example:

```view
$ui.color1 = "#4192ff";
caption: _("Home");
```

Then press F5 in Movian. For the advanced overlay, change the literal header color in `advanced.view` or the caption passed to `AdvancedHeader()` from `pages/home.view`.

To add a page, copy the nearest working file and its row-loader pattern. The minimal directory page uses this exact routing pattern:

```view
cloner($self.model.nodes, loader, {
  alt: "skin://items/list/default.view";
  source: "skin://items/list/" + $self.type + ".view";
});
```

Do not create an empty page file and assume it will be reachable: the core must open that page type, and the universe must load a matching `pages/<type>.view`.

### 4. Test in Movian

A custom skin is not installed through a skins directory or selected from Settings. Start the generated folder directly:

```bash
movian --skin "$PWD/generated-skins/my-skin"
```

For an advanced skin, the folder must contain both Flat and the overlay; the generator does both copies when `--movian-source` is provided.

### 5. Iterate

After changing a view, restart Movian with the same `--skin` path; in C Movian you can instead press F5 (`ReloadUI`). If a page is blank, start C Movian with `movian -d --skin "$PWD/generated-skins/my-skin"` and read the first `GLW ... Error` line from `<cache-path>/log/movian-0.log`. F4 opens the Log Window only in Flat and advanced outputs that load Flat's `log.view`.

## Customization Guide

### Changing Colors

Edit the color variables in `universe.view`:

```view
// Existing values from minimal-skin/universe.view.
// Change one value, press F5, and look at the same page.
$ui.color1 = "#4192ff";
$ui.color2 = "#306cbe";
$ui.color3 = "#c2ddff";
```

### Adding Custom Macros

The minimal example has no `theme.view`. If working on the advanced overlay, its `advanced.view` defines this focus treatment:

```view
#define AdvancedFocus() {
  widget(quad, {
    fhpSpill: true;
    color: $ui.color1;
    alpha: 0.12 * isHovered() + 0.32 * isNavFocused();
  });
}
```

Use the macro inside a focusable widget, as the example does. Do not copy it alone without its import of Flat's `theme.view` and the assets needed by the rest of the overlay.

### Creating New Pages

Create a new file in `pages/` directory:

```view
// From minimal-skin/pages/directory.view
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

### Adding Images and Icons

A `skin://` path is relative to the skin root. The minimal example does not include an `icons/` or `images/` directory, so copy the asset into the generated folder before referencing it. The advanced output contains Flat's icons because the generator copies Flat first. Check the exact filename under `icons/`; a syntactically valid view can still reference a missing image.

### Customizing Animations

Adjust animation speeds using the `iir()` function:

```view
// From minimal-skin/background.view
alpha: iir(1 - $ui.fullwindow, 4);
```

`iir()` smooths a changing value. Start with the expression already used in the copied skin and adjust only the second argument after observing the result.

## Troubleshooting

### Generator Issues

**Error: Node.js not found**
```bash
# Install Node.js from https://nodejs.org/
# Or use package manager:
# Ubuntu/Debian
sudo apt install nodejs

# macOS
brew install node

# Windows
# Download installer from nodejs.org
```

**Error: Output already exists**

The generator refuses to overwrite an existing skin directory. Choose another skin name or another output parent; inspect any old output before removing it.

```bash
node tools/generate-skin-template.js my-skin-v2
node tools/generate-skin-template.js my-skin --output=./other-skins
```

**Error: Invalid skin name**
```bash
# Use only letters, numbers, hyphens, and underscores
node tools/generate-skin-template.js my_custom_skin  # ✓ Valid
node tools/generate-skin-template.js my-custom-skin  # ✓ Valid
node tools/generate-skin-template.js "my skin"       # ✗ Invalid (spaces)
node tools/generate-skin-template.js my.skin         # ✗ Invalid (dots)
```

### Starting and debugging the skin

**Movian still shows a built-in skin**

A custom skin is not added to the Settings skin list. Start the exact output folder with `movian --skin /full/path/to/skin`. Confirm that the folder contains `universe.view`; an advanced output must also contain the Flat files it overlays.

**The screen is empty or a popup is missing**

1. In C Movian, read the first `GLW ... Error` line from `<cache-path>/log/movian-0.log`; F4 is available only in Flat and advanced outputs with Flat's `log.view`.
2. Check that the named file and its imports exist in the output.
3. Compare the failed view with the corresponding example or Flat view.
4. Restart Movian with the same `--skin` path, or press F5 in C Movian, and repeat the same navigation action.

**A color change is not visible**

Check that you edited a value actually used by the current page. Minimal uses the values in `universe.view`; the advanced header/background also contain literal colors in their own view files.

## Advanced Usage

### Batch Generation

Generate separate copies by choosing a different skin name each time. The generator does not accept color values, and both outputs start byte-for-byte identical.

```bash
node tools/generate-skin-template.js blue-minimal
node tools/generate-skin-template.js green-minimal
```

After generation, open `generated-skins/blue-minimal/universe.view` and set `$ui.color1` to `"#306cbe"`. In `generated-skins/green-minimal/universe.view`, set the same property to `"#3b8f5a"`. Restart each output to see the different focus colors.

### Custom Template Modifications

The examples are the source of truth, so customize the example files rather than editing a generated string in the generator. A change to `docs/ui/theming/examples/minimal-skin/` affects minimal output; a change to `advanced-skin/` affects the overlay output. Keep the generator's copy behavior small and add or update a test when changing it.

### Integration with Build Systems

The documentation repository has no `package.json`. In your own project, if you keep `tools/generate-skin-template.js` and `docs/ui/theming/examples/` at the expected paths, add this to `package.json`:

```json
{
  "scripts": {
    "generate-skin": "node tools/generate-skin-template.js"
  }
}
```

In that project, run the script with npm's argument separator:
```bash
npm run generate-skin -- my-skin --type=minimal
```

## Best Practices

### Naming Conventions

- Use lowercase with hyphens: `my-custom-skin`
- Be descriptive: `dark-blue-minimal` instead of `skin1`
- Avoid special characters and spaces
- Keep names short but meaningful

### File Organization

- Keep related components together
- Use subdirectories for organization (pages/, popups/, osd/)
- Name files descriptively: `video.view` not `v.view`
- Keep minimal-skin row patterns in their typed `items/list/` files; its source has no `theme.view`

### Color Schemes

- Minimal-skin's blue values are in `universe.view`
- Advanced-skin's header and background use literal colors in `advanced.view` and `background.view`
- Test colors on different displays
- Consider accessibility (contrast ratios)

### Testing

- Test on target devices (TV, desktop, mobile)
- Verify all page types load correctly
- Check navigation flow
- Test with different content types
- Verify popup dialogs work

### Documentation

- Update README.md with customizations
- Document custom macros
- Note any dependencies or requirements
- Include screenshots if sharing

## Examples

### Example 1: Copy the standalone example

```bash
node tools/generate-skin-template.js my-skin --type=minimal
movian --skin "$PWD/generated-skins/my-skin"
```

### Example 2: Copy Flat and overlay the advanced example

```bash
node tools/generate-skin-template.js my-overlay \
  --type=advanced --movian-source=/path/to/movian-source
movian --skin "$PWD/generated-skins/my-overlay"
```

### Example 3: Choose another output parent

```bash
node tools/generate-skin-template.js my-skin --output=../my-skins
movian --skin "$PWD/../my-skins/my-skin"
```

## Verify the copied skin

The generator copies files; it does not prove that Movian can load them. Use both the repository test and a live run:

1. Run `make test` from the documentation repository root. This includes the generator's template-copy test.
2. Start the output with `movian --skin <absolute-path>`.
3. Visit Home, open a directory, and open a popup. A passing parser check alone does not prove these screens render.
4. If the screen is blank, start C Movian with `movian -d --skin "$PWD/generated-skins/my-skin"` and use the first `GLW ... Error` line in `<cache-path>/log/movian-0.log` to find the view or import that failed. F4 opens that log only in Flat or advanced outputs with Flat's `log.view`.

Minimal output can run without a Movian source tree. Advanced output requires the matching source tree so the Flat base files are present.

## Choose and edit the generated output

The generator copies the selected example and does not synthesize a different README or view tree. Output-specific instructions and source files are copied into the root of the generated skin.

A minimal output is ready to run by itself. Its root contains `universe.view`, `background.view`, and `loading.view`; its `pages/`, `items/list/`, and `popups/` directories contain the standalone routes and delegates.

An advanced output includes Flat's complete base and then overlays the selected advanced files. Keep the copied `universe.view`, theme, styles, icons, and inherited views: the overlay imports and routes through those files.

The two output types are not interchangeable. Use minimal when the skin needs its own entry point and a small set of explicitly supplied files; use advanced when the desired change is one of the overlay screens and the remaining behavior should stay Flat.

The generated root is `<output-parent>/<skin-name>`. The `README.md` at that root is copied from the chosen source example: `docs/ui/theming/examples/minimal-skin/README.md` or `docs/ui/theming/examples/advanced-skin/README.md`. It describes that example, not a customized file tree after you edit the generated copy.

Start Movian with the generated path itself:

```bash
movian --skin "$PWD/generated-skins/my-skin"
```

A custom `--skin` path does not appear in Movian's built-in Settings skin list. If Movian starts with Flat, verify that `universe.view` exists at the root of the path passed to `--skin`.

## What the copy test checks

The `scripts/test_templates.js` checks that minimal output matches its source and that advanced output overlays its files on the Flat base. The Flat fixture contains an explicit list of files the overlay imports or names, including its icons; it does not create an arbitrary missing reference just because a view mentions it.

The reference check inspects `#import`, `source`, and `alt` paths in the combined output. It rejects missing `skin://` targets and relative paths, including a deliberately misspelled Flat import in a scratch copy. A separate regression check rejects a destination nested inside a source directory before copying begins.

The explicit Flat fixture currently supplies:

- `theme.view`, `screensaver.view`, and `styles/style_list.view`.
- `menu/sidebar_include.view` and `menu/sidebar_common.view` for the OSD.
- `playdecks/playdeck_include.view` and `popups/common.view`.
- `items/list/default.view` for the dynamic row fallback.
- Every icon path named by the sidebar, OSD, Home, audio deck, and authentication popup.

When an overlay adds a `skin://` reference, confirm that exact path exists in Flat before adding it to the fixture list. A misspelled or nonexistent Flat path must remain absent so the reference test fails.

Run the repository's test target after changing the generator, its wrappers, or either example:

```bash
make test
```

Do not replace this check with `mdev check views` alone. That command checks parsing, not which view is loaded or whether a popup action responds.

## Ask for help with evidence

If a generated screen is empty, do not start by rewriting the whole view. In C Movian, start with `movian -d --skin "$PWD/generated-skins/my-skin"` and copy the first `GLW ... Error` line from `<cache-path>/log/movian-0.log`; F4 opens the Log Window only in Flat or advanced outputs with Flat's `log.view`. The line usually identifies the exact view and line that failed. Then inspect the output copy and the matching source file under `docs/ui/theming/examples/`; for an advanced skin, also check the Flat file or asset named by the error.

When asking an AI for help, include:

1. The exact first `GLW ... Error` line.
2. The full path to the generated view file and a short surrounding code block.
3. The generator command you ran and whether you selected `minimal` or `advanced`.
4. The screen and action that produced the error.

This keeps a missing copied file separate from a parser error or a route that never selected the view.

## Routed files and updated minimal controls

The minimal output routes a page by `model.type`. The filename must match the type, so a directory uses `pages/directory.view` and an unsupported page uses `pages/unknown.view`.

```view
cloner($nav.pages, loader, {
  alt: "skin://pages/unknown.view";
  source: "skin://pages/" + $self.model.type + ".view";
});
```

The directory and settings pages select an item view by its type. Keep the default row fallback so an unfamiliar item remains readable.

```view
cloner($self.model.nodes, loader, {
  alt: "skin://items/list/default.view";
  source: "skin://items/list/" + $self.type + ".view";
});
```

`integer.view` binds a slider to the current setting value and its minimum, maximum, and step. `info.view` displays `$self.description`. `string.view` forwards password, file-request, and directory-request metadata to the bound text widget.

In the file picker, Activate opens an item and Right descends into a directory:

```view
onEvent(right, navOpen($self.url, void, void, void, "descend"), $self.dir);
```

A failed navigation opens `pages/openerror.view` with `$self.model.error` and a Back action. The video page closes on stopped media and sets `$self.model.loading` so its loading view can appear. The advanced output differs: it keeps Flat's universe and overlays selected files without adding a second page router.

## Check the copied directory

Use a clean parent directory for an example run. The generator refuses to overwrite a child path that already exists.

```bash
mkdir -p generated-skins
node tools/generate-skin-template.js sample-minimal \
  --output=./generated-skins
test -f ./generated-skins/sample-minimal/universe.view
```

For an advanced output, verify both the Flat base and an overlay file exist:

```bash
node tools/generate-skin-template.js sample-advanced \
  --type=advanced --movian-source=/path/to/movian-source \
  --output=./generated-skins
test -f ./generated-skins/sample-advanced/universe.view
test -f ./generated-skins/sample-advanced/components/sidebar.view
```

Replace `/path/to/movian-source` with a source checkout containing `glwskins/flat`. The generator copies Flat first, then copies the overlay over it. The copied README is at `generated-skins/sample-advanced/README.md`; its source is `docs/ui/theming/examples/advanced-skin/README.md`. The minimal copy has the analogous `generated-skins/sample-minimal/README.md` and source path `docs/ui/theming/examples/minimal-skin/README.md`.

## Resources

- [Movian Skin Architecture](../ui/theming/skin-architecture.md)
- [Macro System Reference](../ui/theming/macro-reference.md)
- [View File Syntax](../ui/view-files/syntax-reference.md)
- [Minimal Skin Guide](../ui/theming/minimal-skin-guide.md)
- [Advanced Skin Guide](../ui/theming/advanced-skin-guide.md)

## Contributing

To improve the generator:

1. Fork the movian-docs repository
2. Modify `tools/generate-skin-template.js`
3. Test your changes
4. Submit a pull request

When proposing a generator change, keep the two example directories as the source of truth, preserve existing CLI behavior unless the help and this page change with it, and cover copied references in `scripts/test_templates.js`.

## License

The skin template generator is part of the Movian documentation project and is provided as-is for use with Movian.
