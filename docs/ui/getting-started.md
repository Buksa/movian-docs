# Getting Started with Movian UI Development

This guide introduces you to Movian's UI system and helps you create your first custom view files.

## Overview

Movian's UI is built using the GLW (OpenGL Widget) system, which uses view files to define layouts and components. Understanding the UI system allows you to:

- Create custom skins and themes
- Modify existing UI layouts
- Build plugin-specific interfaces
- Customize the user experience

## UI System Components

### View Files (.view)

View files are text files with a `widget(type, { name: value; })` syntax (not XML):

Each `widget()` call names a class and contains its attributes and child widget calls.

```
widget(container_x, {
  widget(label, {
    caption: "Hello, Movian!";
  });
});
```

### GLW Rendering Engine

The GLW engine processes view files and renders them using OpenGL, providing:

- Hardware-accelerated rendering
- Smooth animations
- Responsive layouts
- Cross-platform compatibility

### Skins and Themes

Skins are collections of view files that define the entire UI appearance. A skin's `theme.view` holds its shared macros and styles; there is no separate theme selector.

## Your First View File

### 1. Create a Simple View

Create a file named `hello.view`.

The outermost widget call creates the view root; nested calls define its children.

```
widget(container_y, {
  spacing: 10;
  
  widget(label, {
    caption: "Welcome to Movian UI";
    size: 1.5em;
    color: 1.0;
  });
  
  widget(container_x, {
    spacing: 5;
    
    widget(label, {
      caption: "This is a custom view";
    });
  });
});
```

### 2. Understanding the Structure

- `widget(container_y, {...})`: Vertical container that stacks children
- `widget(container_x, {...})`: Horizontal container that arranges children side-by-side
- `widget(label, {...})`: Text display widget
- `spacing`: Gap between child widgets (in pixels or em units)
- `caption`: Text content
- `size`: Font size (in em units or pixels)
- `color`: RGB color values (0.0 to 1.0)

### 3. Using in a Plugin

Reference your view file from a plugin:

```javascript
var page = require('movian/page');

new page.Route("myplugin:page", function(page) {
  page.type = "raw";
  page.metadata.title = "Custom UI";
  
  // Load custom view
  page.metadata.glwview = Plugin.path + "views/hello.view";
  
  page.loading = false;
});
```

Keep the referenced view file inside the plugin's resource path so `Plugin.path` resolves it.

## Common UI Patterns

### Creating a List

Use `cloner(source, widget_class, { … })` to repeat one widget for each source node.

```
widget(list_y, {
  cloner($self.model.nodes, container_x, {
    height: 3em;
    focusable: true;
    spacing: 0.5em;

    widget(image, {
      width: 3em;
      source: $self.metadata.icon;
    });

    widget(label, {
      caption: $self.metadata.title;
    });
  });
});
```

### Adding Images

The image's source and dimensions are attributes inside the `widget(image, { … })` call.

```
widget(image, {
  source: "http://example.com/image.png";
  width: 200;
  height: 150;
});
```

### Creating Buttons

A button needs `focusable: true` so navigation can reach its activation handler.

```
widget(container_x, {
  height: 2em;
  focusable: true;
  onEvent(activate, navOpen("page:about"));

  widget(label, {
    caption: "Click Me";
  });
});
```

### Using Variables

The current page model is accessed through `$self.model`.

```
widget(label, {
  caption: $self.model.metadata.title;
  color: [1.0, 0.5, 0.0];
  size: 1.5em;
});
```

## Widget Types

### Containers

- `container_x`: Horizontal layout
- `container_y`: Vertical layout
- `container_z`: Layered layout (stacking)
- `array`: Grid layout with scrolling

### Display Widgets

- `label`: Text display
- `image`: Image display
- `icon`: Icon display
- `video`: Video player

### Interactive Widgets

- `list_y`: Vertical scrollable list
- `list_x`: Horizontal scrollable list
- `deck`: Shows one child at a time (page switcher)

### Special Widgets

- `backdrop`: Image variant for backgrounds (blur only if you set the `blur` attribute)
- `loader`: Loads another view file (`source:`)
- `throbber`: Loading indicator
- `slider_x` / `slider_y`: Sliders; `bar`: progress bar
- `text`: Editable text field (input). For multi-line text use `label` with `maxlines`

## Styling and Layout

### Sizing

```
widget(label, { width: 200; height: 50; caption: "text"; });
```

`maxWidth` works on text widgets only; there is no `minWidth`.

### Alignment

```
widget(container_x, { align: center; });
```

### Spacing and Padding

```
widget(container_y, { spacing: 10; padding: [20, 10, 20, 10]; });
```

### Colors

```
widget(label, { color: [1.0, 0.5, 0.0]; });
widget(label, { color: [1.0, 1.0, 1.0]; alpha: 0.8; });
```

## Event Handling

### Navigation Events

```
widget(container_x, { focusable: true; onEvent(activate, navOpen("page:about")); });
```

### Focus Events

```
widget(label, { focusable: true; color: select(isFocused(), [1.0, 1.0, 0.0], [0.7, 0.7, 0.7]); caption: "focus me"; });
```

## Expressions and Logic

### Conditional Display

```
widget(label, { hidden: !isSet($self.model.metadata.title); caption: $self.model.metadata.title; });
```

### Computed Values

```
widget(label, { caption: fmt("%d items", count($self.model.nodes)); });
```

## Next Steps

Now that you understand the basics, explore:

- [GLW Architecture](glw-architecture.md) - Deep dive into the rendering engine
- [View Files Reference](view-files/elements-reference.md) - Complete widget documentation
- [Theming Guide](theming/theme-system.md) - Create custom themes
- [Widget Reference](widgets/container.md) - Detailed widget documentation
- [Examples](examples/README.md) - Working UI examples

## Best Practices

### Performance

- Minimize nested containers
- Use appropriate widget types
- Avoid excessive animations
- Optimize image sizes

### Maintainability

- Use consistent naming
- Comment complex layouts
- Organize files logically
- Reuse common components

### Accessibility

- Ensure proper focus order
- Use appropriate font sizes
- Provide sufficient contrast
- Test with different screen sizes

## Troubleshooting

### View Not Rendering

- Check syntax: every `{` and `(` is closed, and each attribute ends with `;`
- Verify widget types are correct
- Run `mdev check views FILE` (checks parsing and names only)
- Review Movian logs for errors

### Layout Issues

- Verify container types
- Check sizing constraints
- Review spacing and padding
- Test on different screen sizes

### Styling Not Applied

- Check property names
- Verify value formats
- Ensure proper inheritance
- Check theme variables

## Resources

- [Complete Widget Reference](widgets/container.md)
- [View File Examples](examples/README.md)
- [Skin Development Guide](theming/skin-structure.md)
- [GLW Source Analysis](source-analysis/README.md)

## See Also

- [GLW Architecture](glw-architecture.md)
- [View Files](view-files/syntax-reference.md)
- [Theming System](theming/skin-structure.md)
- [Widget Reference](widgets/container.md)
