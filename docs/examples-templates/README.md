# Movian Examples and Templates Library

This directory contains plugin starter templates and reusable GLW view components for Movian development. The plugin templates and view components demonstrate different parts of the plugin and skin APIs.

## Directory Structure

```
examples-templates/
├── project-templates/          # Plugin starter templates
│   ├── basic-plugin/          # Minimal plugin structure
│   └── content-provider/      # HTTP, JSON, pagination, search, and settings
│
└── ui-components/             # Reusable GLW view components
    ├── navigation/            # Sidebar menu
    ├── media-controls/        # Playback controls
    ├── lists-grids/           # Scrollable list
    ├── forms-inputs/          # Button styles
    └── dialogs-popups/        # Dialog and notification patterns
```

A minimal skin example is in `docs/ui/theming/examples/minimal-skin/`. It is separate from the plugin templates.

The plugin templates are launched from their own directories with `movian -p <folder>`. The `.view` files in `ui-components/` are source for skin pages, not plugin install directories.

## Quick Start

### Using Project Templates

1. **Copy a template** to your development directory:
    ```bash
    cp -r docs/examples-templates/project-templates/basic-plugin/ ~/my-movian-plugin/
    ```

2. **Customize the template**:
    - Edit `plugin.json` with your plugin details
    - Modify `main.js` with your functionality
    - For the content-provider template, set `API_BASE_URL` to an endpoint with the expected JSON shape
    - Update `README.md` with your documentation

3. **Run and reload your plugin**:
    ```bash
    movian -p ~/my-movian-plugin
    ```
    Press Shift+F5 after editing to reload it.

### Using UI Components

1. **Browse components** in the `ui-components/` directory
2. **Copy the `.view` file** into your skin's component directory
3. **Place the file** in a `components/` directory next to the view that imports it
4. **Remove the standalone usage block** at the end of the copied file before importing
5. **Import its macros** with a path relative to the importing view
6. **Customize** colors, sizes, and caller-supplied actions

The sidebar menu's Search, Favorites, Videos, Music, and Photos destinations are placeholders; only `page:home` and `settings:` are core routes.

## Template Categories

### Plugin Templates

- **basic-plugin**: Minimal plugin structure for learning, with a service route and example item
- **content-provider**: HTTP content provider with settings, search, pagination, and JSON parsing

### Skin Example

- **minimal-skin**: Basic skin structure in `docs/ui/theming/examples/minimal-skin/`
- The minimal skin is a teaching example, not a child of `project-templates/`.

### UI Component Library

- **navigation**: Sidebar menu with icon and label rows
- **media-controls**: Play/pause, seek, volume, fullscreen
- **lists-grids**: Scrollable list over page items
- **forms-inputs**: Buttons with primary, secondary, text, icon, toggle, and loading states
- **dialogs-popups**: Alert, confirm, input, loading overlay, and toast components
- Dialog components render in-page GLW overlays; they are not native popups.

## Validation

The offline plugin fixtures under `ai-handbook/examples/` do not exercise these `project-templates/` directories or render the GLW views.

- Check a view's syntax with the DevKit: `mdev check views path/to/file.view`.
- This syntax check does not check function names or runtime behavior.
- From the repository root, `make test` builds the documentation site, checks i18n, and runs offline plugin tests.
- The `make test` plugin checks do not run these examples inside Movian.

## Documentation References

- **Plugin Development**: `docs/plugins/README.md`
- **View Files**: `docs/ui/view-files/syntax-reference.md`
- **Theming**: `docs/ui/theming/skin-structure.md`
- **API Reference**: `docs/reference/api-index.md`
- **Best Practices**: `docs/plugins/best-practices.md`

## Contributing

When adding new templates or components:

1. Follow existing naming conventions
2. Include comprehensive README.md
3. Add inline code comments
4. Test with current Movian version
5. Update this index file

## Version Compatibility

The plugin examples use API v2 and ES5-compatible JavaScript.
The view components use Movian's GLW view language.
API v2 is the plugin API generation, not a Movian release number.

## Support

For questions and issues:

- Check `docs/reference/troubleshooting.md`
- Review `docs/reference/faq.md`
- See plugin examples in `docs/plugins/examples/`
