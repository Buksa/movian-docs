# Movian Examples and Templates - Complete Index

This document provides a comprehensive index of all available examples, templates, and reusable components in the Movian documentation.

## Quick Navigation

- [Project Templates](#project-templates)
- [UI Components](#ui-components)
- [Plugin Examples](#plugin-examples)
- [View File Examples](#view-file-examples)
- [Skin Examples](#skin-examples)

---

## Project Templates

Complete starter templates for rapid development.

### Plugin Templates

| Template | Description | Complexity | Files |
|----------|-------------|------------|-------|
| **basic-plugin** | Minimal plugin structure | Beginner | 3 files |
| **content-provider** | Media content provider with API | Intermediate | 5 files |

### Skin Templates

| Template | Description | Complexity | Files |
|----------|-------------|------------|-------|
| **minimal-skin** | Standalone skin example | Beginner | `docs/ui/theming/examples/minimal-skin/` |

**Plugin template location**: `docs/examples-templates/project-templates/`

---

## UI Components

Reusable view file components organized by category.

### Navigation Components

| Component | File | Description |
|-----------|------|-------------|
| **Sidebar Menu** | `navigation/sidebar-menu.view` | Vertical navigation with icons |
| **Tab Bar** | `navigation/tab-bar.view` | Horizontal tab navigation (Coming Soon) |
| **Breadcrumbs** | `navigation/breadcrumbs.view` | Hierarchical navigation (Coming Soon) |

### Media Controls

| Component | File | Description |
|-----------|------|-------------|
| **Playback Controls** | `media-controls/playback-controls.view` | Complete media player controls |
| **Volume Control** | `media-controls/volume-control.view` | Standalone volume slider (Coming Soon) |
| **Seek Bar** | `media-controls/seek-bar.view` | Progress and seek control (Coming Soon) |

### Lists and Grids

| Component | File | Description |
|-----------|------|-------------|
| **Scrollable List** | `lists-grids/scrollable-list.view` | Vertical list with scrollbar |
| **Grid Layout** | `lists-grids/grid-layout.view` | Multi-column grid (Coming Soon) |
| **Carousel** | `lists-grids/carousel.view` | Horizontal scrolling (Coming Soon) |

### Forms and Inputs

| Component | File | Description |
|-----------|------|-------------|
| **Button Components** | `forms-inputs/button-components.view` | Various button styles |
| **Text Input** | `forms-inputs/text-input.view` | Text field component (Coming Soon) |
| **Slider** | `forms-inputs/slider.view` | Numeric value slider (Coming Soon) |
| **Checkbox** | `forms-inputs/checkbox.view` | Toggle checkbox (Coming Soon) |

### Dialogs and Popups

| Component | File | Description |
|-----------|------|-------------|
| **Modal Dialog** | `dialogs-popups/modal-dialog.view` | Alert, confirm, input dialogs |
| **Loading Overlay** | `dialogs-popups/loading-overlay.view` | Loading indicator (Coming Soon) |
| **Toast Notification** | `dialogs-popups/toast.view` | Temporary messages (Coming Soon) |

### Animations

| Component | File | Description |
|-----------|------|-------------|
| **Fade Transitions** | `animations/fade.view` | Opacity animations (Coming Soon) |
| **Slide Transitions** | `animations/slide.view` | Position animations (Coming Soon) |
| **Scale Transitions** | `animations/scale.view` | Size animations (Coming Soon) |

**Location**: `docs/examples-templates/ui-components/`

---

## Plugin Examples

Plugin examples from the documentation.

| Example | Description | Features | Location |
|---------|-------------|----------|----------|
| **hello-world** | Minimal plugin | Basic structure | `docs/plugins/examples/hello-world/` |
| **content-provider** | Media provider | HTTP, JSON, pagination | `docs/plugins/examples/content-provider/` |
| **search-plugin** | Search service | Callback-based simulated sources, history, suggestions, sorting | `docs/plugins/examples/search-plugin/` |
| **configurable-plugin** | Settings demo | Configuration UI | `docs/plugins/examples/configurable-plugin/` |
| **advanced-ui-plugin** | UI routes | Routes, settings, store | `docs/plugins/examples/advanced-ui-plugin/` |
| **01-basic … 03-advanced** | Graded examples | Progressive plugin exercises | `docs/plugins/examples/` |

**Location**: `docs/plugins/examples/`

---

## View File Examples

Standalone view file examples demonstrating UI concepts.

| Example | Description | Concepts | Location |
|---------|-------------|----------|----------|
| **basic-layout.view** | Simple layouts | Containers, spacing | `docs/ui/examples/` |
| **containers.view** | Container types | container_x, container_y, container_z | `docs/ui/examples/` |
| **text-and-images.view** | Content display | Labels, images, icons | `docs/ui/examples/` |
| **lists-and-grids.view** | Data presentation | Lists, grids, cloners | `docs/ui/examples/` |
| **interactive-elements.view** | User interaction | Focus, events, navigation | `docs/ui/examples/` |
| **animations.view** | Transitions | iir(), alpha, scaling | `docs/ui/examples/` |

**Location**: `docs/ui/examples/`

---

## Skin Examples

Two teaching examples: a standalone minimal skin and a focused advanced overlay on Flat. The minimal skin owns its entry point; the advanced example adds selected views on top of Flat.

### Minimal Skin

**Location**: `docs/ui/theming/examples/minimal-skin/`

**Structure**: a standalone entry point, page views, typed list rows, and popup views. It has no `theme.view`.

```text
minimal-skin/
├── README.md
├── background.view
├── items/list/action.view
├── items/list/bool.view
├── items/list/default.view
├── items/list/info.view
├── items/list/integer.view
├── items/list/multiopt.view
├── items/list/separator.view
├── items/list/string.view
├── loading.view
├── pages/directory.view
├── pages/home.view
├── pages/settings.view
├── pages/unknown.view
├── pages/video.view
├── pages/openerror.view
├── popups/auth.view
├── popups/filepicker.view
├── popups/message.view
├── popups/resume.view
├── popups/textDialog.view
├── popups/unknown.view
└── universe.view
```

- `universe.view` routes page and popup types and loads the background, loading view, audio line, and notifications.
- `pages/video.view` keeps a short control strip at the top so bottom-positioned subtitles remain visible.
- `items/list/` contains action, boolean, fallback, choice, separator, string, integer, and info rows.
- `popups/` handles authentication, file selection, messages, resume, text dialogs, and unknown popup types.

**Features**:

- Standalone entry point and dynamic page/popup routing
- Typed directory and settings rows with fallback handling
- Basic dialogs and visible remote-focus feedback
- No on-screen keyboard or full video OSD

### Advanced Skin

**Location**: `docs/ui/theming/examples/advanced-skin/`

**Structure**: only overrides and additions; Flat supplies all other files.

```text
advanced-skin/
├── README.md
├── advanced.view
├── background.view
├── components/sidebar.view
├── osd/osd_main.view
├── pages/directory.view
├── pages/home.view
├── playdecks/landscape/tracks.view
├── popups/auth.view
└── popups/message.view
```

- `advanced.view` imports Flat's theme and defines the header, focus, and sidebar-action macros.
- `components/sidebar.view` provides navigation, information, and log actions.
- `osd/osd_main.view` overrides the video OSD main menu; track and settings pages remain Flat's.
- `playdecks/landscape/tracks.view` overrides the landscape audio-track deck only.
- The two popup files override authentication and message; other popup types remain Flat's.

**Features**:

- A small header, focus, and sidebar-action macro set
- A custom OSD main menu that reuses Flat pages and actions
- An audio-track playdeck override; video playback UI remains Flat's
- Authentication and message popup overrides
- Not a complete standalone skin or a complete OSD

---

## Usage Patterns

### Using Project Templates

1. **Copy template**:
    ```bash
    cp -r docs/examples-templates/project-templates/basic-plugin/ ~/my-plugin/
    ```

2. **Customize**:
    - Edit `plugin.json`
    - Modify `main.js`
    - Add functionality

3. **Install**:
    ```bash
    movian -p ~/my-plugin
    ```
    Press Shift+F5 after editing to reload the plugin.

### Using UI Components

1. **Copy the component file** next to the page view that will import it:
    ```bash
    mkdir -p my-skin/pages/components/
    cp docs/examples-templates/ui-components/navigation/sidebar-menu.view my-skin/pages/components/
    ```

2. **Remove** the top-level standalone usage block at the end of the copied file before importing it.

3. **Import in the page view**; the path is relative to that view:
    ```view
    #import "components/sidebar-menu.view"
   
    SidebarMenu();
    ```

4. **Customize parameters**:
    ```view
    SidebarMenuItem("skin://icons/ic_home_48px.svg", "Home", navOpen("page:home"));
    ```

### Using Plugin Examples

1. **Study example**:
    ```bash
    cd docs/plugins/examples/content-provider/
    cat README.md
    ```

2. **Copy patterns**:
    - HTTP request handling
    - Response parsing
    - Page routing
    - Error handling

3. **Adapt to your needs**:
    - Change API endpoints
    - Modify data parsing
    - Customize UI

---

## Validation

`make test` performs a strict site build, checks i18n, and runs offline plugin fixtures under `ai-handbook/examples/`; it does not exercise these starter templates or launch the plugin examples inside Movian.

### Validate Templates

Use the DevKit to check a view file's syntax: `mdev check views path/to/file.view`. This does not check function names.

### Validate Plugins

The offline fixtures exercise plugin behavior with stubs; they do not prove live networking or rendering.

### Validate View Files

For rendering, place the view at `pages/directory.view` in an overlay skin and inspect it in Movian; syntax checks alone do not prove runtime behavior.

---

## Documentation References

### For Plugin Development
- **Getting Started**: `docs/plugins/README.md`
- **API Reference**: `docs/reference/api-index.md`
- **Best Practices**: `docs/plugins/best-practices.md`
- **Architecture**: `docs/plugins/architecture.md`

### For UI Development
- **View Files**: `docs/ui/view-files/syntax-reference.md`
- **Widgets**: `docs/ui/widgets/`
- **Theming**: `docs/ui/theming/`
- **Examples**: `docs/ui/examples/`

### For Skin Development
- **Skin Structure**: `docs/ui/theming/skin-structure.md`
- **Macro System**: `docs/ui/theming/macro-reference.md`
- **Global Config**: `docs/ui/theming/global-configuration.md`
- **OSD System**: `docs/media/osd-system.md`

---

## Contributing

### Adding New Templates

1. Create template directory
2. Include all required files
3. Write comprehensive README.md
4. Add to this index
5. Run validation
6. Submit pull request

### Adding New Components

1. Create component .view file
2. Add documentation comments
3. Include usage examples
4. Test thoroughly
5. Update component README
6. Add to this index

---

## Version Information

- **Plugin API**: v2
- **View Language**: Movian GLW
- **Total Templates**: 2
- **Total Components**: 5 (14 planned)
- **Total Examples**: 14 (5 plugin examples, 3 graded examples, 6 standalone view files)

---

## Quick Reference

### Template Selection Guide

The two starter templates cover basic plugin structure and content providers; use the examples for other plugin features.

| Need | Use Template / Example |
|------|------------------------|
| Learning | basic-plugin |
| Media content | content-provider |
| Search | search-plugin example |
| Configuration | configurable-plugin example |
| UI routes and settings | advanced-ui-plugin example |
| Skin structure | `docs/ui/theming/examples/minimal-skin/` |

### Component Selection Guide

| Need | Use Component |
|------|---------------|
| Navigation menu | sidebar-menu.view |
| Media player | playback-controls.view |
| Item list | scrollable-list.view |
| Buttons | button-components.view |
| Dialogs | modal-dialog.view |

---

## Support

For questions and issues:

- Check component/template README
- Review documentation
- See troubleshooting guide: `docs/reference/troubleshooting.md`
- Check FAQ: `docs/reference/faq.md`

---

## License

All examples and templates are provided as-is for use in Movian plugin and skin development.
