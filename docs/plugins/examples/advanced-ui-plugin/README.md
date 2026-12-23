# Advanced UI Plugin Example

This plugin demonstrates routes, settings, `movian/store`, properties, and item lists. The component, layout, animation, and interaction sections contain placeholder rows; the plugin has no `.view` files, animations, or interaction handlers.

## Features Demonstrated

### 🧩 UI Component Entries
The component route lists placeholder names under Buttons & Controls, Cards & Panels, Lists & Grids, Navigation, Media Elements, and Data Display. Opening a category shows passive text rows; no component widgets or handlers are included.

### 📐 Layout Entries
The layout route generates passive item labels and counts for Grid, Flexbox, Card, and List examples. The active skin renders the directory; these entries do not implement or select a layout.

### ✨ Animations & Transitions
The animations route lists names such as Fade, Slide, Scale, Rotation, and Complex Sequences as passive rows. No animation runs.

### 🎮 Interactive Elements
The interaction route lists placeholder names for buttons, forms, drag-and-drop, gestures, and keyboard navigation. These rows have no actions.

### 🎨 Theme Data
The settings store a theme name and the route displays color strings from a JavaScript object. Applying a theme updates the stored selection only; it does not restyle the active skin.

## Technical Implementation

### Property System Integration
```javascript
// Fragment from main.js: both roots hold values updated by the plugin.
var uiState = {
    selectedItem: prop.createRoot(),
    themeData: prop.createRoot()
};

prop.subscribe(uiState.themeData, function(type) {
    console.log("Theme data property event: " + type);
});
```
The callback reports property event names; it does not control skin rendering.

### Custom View Files
No `.view` files are included. The routes use the active skin's directory view to render item lists; theme metadata is stored but does not style that view.

### Settings Integration
Settings callbacks store values; these settings do not customize the active skin:
```javascript
// Fragment from main.js; the third value marks the default option.
settings.createMultiOpt("theme", "UI Theme", [
    ["default", "Default Theme", true],
    ["dark", "Dark Theme"],
    ["light", "Light Theme"],
    ["custom", "Custom Theme"]
], function(value) {
    storage.theme = value;
    updateTheme();
});
```

The third field on an option marks the default. `createMultiOpt` calls its callback with the selected option value; the integer and Boolean controls likewise store their callback values. `itemSpacing` and `showItemDetails` are persisted, but the active skin does not read them from the sample item metadata.

### Animation System
The plugin does not create or run animations. Its `animations` route shows names as passive list rows:
```javascript
// Fragment from main.js
animations.forEach(function(animation) {
    page.appendPassiveItem("label", null, {
        title: animation.name + " — " + animation.description
    });
});
```

## Plugin Structure

```
advanced-ui-plugin/
├── plugin.json          # Plugin manifest
├── main.js             # Main plugin code
├── README.md           # This documentation
└── logo.svg            # Service and settings icon
```

## Configuration Options

### Theme Settings
- **UI Theme**: Select a stored value from Default, Dark, Light, or Custom. The route displays the associated color strings; the active skin is not recolored.
- `themeData` is kept in a Movian property node and logged by its subscription when updated.

### Layout Settings
- **Layout Style**: Stores Grid, List, Card, or Mosaic as a setting; it does not change the active skin's layout.
- **Item Spacing**: Stores a value from 0 to 50; it does not change item spacing in the active skin.
- **Show Item Details**: Stores a Boolean and adds it to sample item metadata; it does not hide or show fields in the active skin.

## Usage Examples

### Basic Plugin Integration
```javascript
// Fragment from main.js; service and settings icons use an absolute plugin path.
service.create("Advanced UI Demo", PLUGIN_PREFIX + ":start", "other", true, Plugin.path + "logo.svg");

// Routes leave rendering to the active skin; no custom view is assigned.
page.metadata.theme = uiState.themeData.value;
```

### Theme Management
```javascript
// Fragment from main.js; the returned object is stored as data, not applied as skin styling.
function getThemeData(themeName) {
    var themes = {
        default: {
            primaryColor: "#0066cc",
            secondaryColor: "#cc6600",
            backgroundColor: "#000000",
            textColor: "#ffffff",
            accentColor: "#00cc66"
        },
        dark: {
            primaryColor: "#333333",
            secondaryColor: "#666666",
            backgroundColor: "#111111",
            textColor: "#eeeeee",
            accentColor: "#0099ff"
        },
        light: {
            primaryColor: "#ffffff",
            secondaryColor: "#f0f0f0",
            backgroundColor: "#fafafa",
            textColor: "#333333",
            accentColor: "#007acc"
        },
        custom: {
            primaryColor: "#8e44ad",
            secondaryColor: "#e74c3c",
            backgroundColor: "#2c3e50",
            textColor: "#ecf0f1",
            accentColor: "#f39c12"
        }
    };

    return themes[themeName] || themes.default;
}

function updateTheme() {
    var themeName = storage.theme || "default";
    uiState.themeData.value = getThemeData(themeName);
}
```

### Interactive Elements
```javascript
// Fragment from main.js; these rows have no destination or action.
page.appendPassiveItem("label", null, {
    title: item.title + " — " + item.description
});
```

## Route Behavior

- The service opens `advanced-ui-plugin:start`, which lists Components, Layouts, Animations, Interactive, Themes, and Showcase.
- Components opens category routes; each category displays placeholder labels.
- Layouts opens generated passive labels; the stored Layout Style setting does not change their rendering.
- Animations and Interactive display passive names, not controls or transitions.
- Showcase opens sample records; each record route displays metadata as labels.
- Themes opens stored color data; Apply stores the selected theme name and returns a confirmation label.
- Every directory is rendered by the active skin because this plugin assigns no `glwview`.
- The Showcase contains fourteen records; each record route shows its metadata as passive labels.
- Sample item icons reference Movian's `dataroot://res/svg/` assets.
- The selected theme name is persisted in `movian/store`; `updateTheme` copies its color data into a property node.
- Choosing a placeholder label does not trigger a component, animation, or interaction action.

## Best Practices Demonstrated

1. **Modular organization**: Routes and helper data are grouped by example section.
2. **Settings callbacks**: `createMultiOpt`, `createInt`, and `createBool` callbacks store values.
3. **Persistent values**: `movian/store` retains the selected settings between plugin loads.
4. **Property nodes**: `movian/prop` holds theme data and logs updates.
5. **Skin rendering**: Directory items are rendered by the active skin; the plugin supplies data, not a custom layout.

## Learning Objectives

After studying this example, developers will understand:

- How to register plugin routes and a home-screen service
- How to create settings controls with callbacks
- How to persist setting values with `movian/store`
- How to use Movian property nodes for stored theme data
- How to append directory items and passive labels
- How to supply an icon through `Plugin.path`
- Why item metadata and settings do not create a custom skin layout
- How placeholder UI names differ from widgets or interaction handlers

## Related Documentation

- [Plugin API Reference](../../api/core-api.md)
- [Settings API](../../api/settings-api.md)
- [Property System Guide](../../api/prop-api.md)
- [View Files Documentation](../../../ui/view-files/syntax-reference.md)
- [Best Practices Guide](../../best-practices.md)

## Installation

Run the plugin with:
```sh
movian -p /path/to/advanced-ui-plugin
```
The **Advanced UI Demo** service appears on the home screen. Its settings are under **Settings → Applications and installed plugins → Advanced UI Plugin**. The settings store values but do not change the active skin's appearance.

## Compatibility

- **API Version**: 2
- **Dependencies**: Movian's built-in `page`, `service`, `prop`, `settings`, and `store` modules