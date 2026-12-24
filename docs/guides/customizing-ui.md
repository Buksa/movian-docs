# Customizing UI

Guide to customizing Movian's user interface through view files and skins.

## Overview

Movian's UI can be customized through:

- View files for layout
- Skins for complete themes
- Macros for reusable components
- Styles for consistent appearance

## Quick Start

### Modify Existing Skin

1. Locate the skin directory: `glwskins/flat/`
2. Copy the files to a custom location.
3. Modify the view files.
4. Start Movian with the path to your copy: `./build.linux/movian --skin /path/to/my-skin` (run from the source directory). The Skin setting lists only Flat and Old.

### Create Simple View

```view
widget(container_y, {
    padding: [1em, 1em];
    
    widget(label, {
        caption: "Hello World";
        size: 2em;
        color: "#FFFFFF";
    });
    
    widget(label, {
        caption: "Custom UI";
        size: 1.5em;
        color: "#CCCCCC";
    });
});
```

## Common Customizations

### Change Colors

```view
// glwskins/flat/universe.view, lines 41-43
// Only a few elements in universe.view use these three colours.
$ui.color1 = "#4192ff";  // Primary color
$ui.color2 = "#306cbe";  // Secondary color
$ui.color3 = "#c2ddff";  // Accent color
```

### Modify Layout

```view
// Change spacing
widget(container_x, {
    spacing: 1em;  // Increase spacing
    padding: [2em, 2em];  // [horizontal, vertical]; four values are [left, top, right, bottom]
});
```

### Custom Buttons

```view
#define MyButton(CAPTION, ACTION) {
  widget(container_z, {
    height: 3em;
    focusable: true;
    onEvent(activate, ACTION);

    widget(quad, {
      color: select(isNavFocused(), $ui.color1, "#333333");
    });

    widget(label, {
      caption: CAPTION;
      align: center;
    });
  });
}

widget(container_y, {
  MyButton("Reload", event("ReloadData"));
});
```

## See Also

- [View File Syntax](../ui/view-files/syntax.md)
- [Creating Skins](../ui/theming/creating-skins.md)
- [Theme System](../ui/theming/theme-system.md)
- [Container Widgets](../ui/widgets/container.md)
