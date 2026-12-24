# Reusable UI Components Library

A collection of ready-to-use UI components for Movian view files. These components demonstrate common UI patterns and can be copied directly into your skin or plugin views.

## Component Categories

### Navigation Components
- **Sidebar Menu**: Vertical icon-and-label navigation with focus highlighting; non-core destinations are placeholders.

### Media Controls
- **Play/Pause Button**: Sends the `PlayPause` event to the media event sink
- **Seek Bar**: Binds to the media current time and uses its duration as the range
- **Time Display**: Shows elapsed and total media time
- **Volume Control**: Toggles global mute and binds a slider to master volume
- **Fullscreen Button**: Sends the global `FullscreenToggle` event

### Lists and Grids
- **Scrollable List**: The example passes `$self.model.nodes`; each row shows node metadata and opens its URL

### Forms and Inputs
- **Buttons**: Primary, secondary, text, icon, toggle, and loading buttons, with optional disabled states
- The loading button shows a spinner and cannot be focused while the caller's `IS_LOADING` value is true.

### Dialogs and Popups
- **Alert Dialog**: Simple message dialog
- **Confirmation Dialog**: Yes/No confirmation
- **Input Dialog**: Text input prompt
- **Loading Overlay**: Loading indicator
- **Toast Notification**: Visibility-controlled message

Dialog macros draw GLW overlays inside the current page, not native popup windows. `AlertDialog` and `ConfirmDialog` run caller-supplied button actions; `LoadingOverlay` is hidden when its visibility value is false. `InputDialog` starts with an empty field bound to `$view.dialogText`; its caller-provided submit action can read that property. `ToastNotification` stays visible while its `VISIBLE` argument is true and does not dismiss itself.

## Usage

### Copy Component Code

1. Browse to the component category
2. Open the `.view` file
3. Copy the component code
4. Paste into your view file
5. Customize as needed

### Import as Macro

1. Copy the component file into a `components/` directory next to the view that imports it (for a skin page, for example, `pages/components/`).
2. Delete the top-level standalone usage block at the end of the copied file before importing it; otherwise that example is rendered too.
3. Import in your view file:
    ```view
    #import "components/sidebar-menu.view"
    ```

4. Use the macro:
    ```view
    SidebarMenu();
    ```

The sidebar's Search, Favorites, Videos, Music, and Photos URLs are placeholders; only `page:home` and `settings:` exist as core routes.

### Customize Component

Most components accept parameters:

```view
// Example: Customizable button
#define CustomButton(LABEL, ACTION, COLOR) {
  widget(container_z, {
    height: 3em;
    focusable: true;
    onEvent(activate, ACTION);
    
    widget(quad, {
      color: COLOR;
    });
    
    widget(label, {
      caption: LABEL;
      align: center;
    });
  });
}

// Usage
CustomButton("Click Me", { trace("button", "clicked"); }, "#4192ff");
```

## Component Structure

- Each `.view` file defines GLW macros and ends with a standalone usage example.
- The example is a top-level widget; remove that final block before importing the file, or it will render alongside your view.
- Macro arguments and event actions are supplied by the caller as shown in each file's definitions.

## Best Practices

### Performance
- Use `iir()` for smooth animations
- Pass GLW item collections through properties rather than array literals.
- Implement lazy loading for lists
- Cache static content
- Minimize widget nesting

### Accessibility
- Ensure keyboard navigation works
- Add focus indicators
- Use semantic widget types
- Provide text alternatives

### Responsiveness
- Use relative units (em, %)
- Test on different screen sizes
- Adapt to orientation changes
- Handle different aspect ratios

### Maintainability
- Use macros for repeated patterns
- Document component parameters
- Follow naming conventions
- Keep components focused

## Examples

### Simple Button Component

```view
#define SimpleButton(LABEL, ACTION) {
  widget(container_z, {
    height: 2.5em;
    width: 10em;
    focusable: true;
    onEvent(activate, ACTION);
    
    // Background
    widget(quad, {
      color: select(isNavFocused(), "#4192ff", "#2a2a2a");
      alpha: iir(isNavFocused(), 4);
    });
    
    // Label
    widget(label, {
      caption: LABEL;
      align: center;
      color: 1;
    });
  });
}
```

### List Item Component

```view
#define ListItem(TITLE, SUBTITLE, ICON, ACTION) {
  widget(container_z, {
    height: 4em;
    focusable: true;
    onEvent(activate, ACTION);
    
    // Highlight on focus
    widget(quad, {
      color: "#4192ff";
      alpha: 0.2 * isNavFocused();
    });
    
    // Content
    widget(container_x, {
      padding: [0.5em, 1em];
      spacing: 1em;
      
      // Icon
      widget(icon, {
        source: ICON;
        width: 3em;
        height: 3em;
      });
      
      // Text
      widget(container_y, {
        filterConstraintX: true;
        
        widget(label, {
          caption: TITLE;
          size: 1.2em;
        });
        
        widget(label, {
          caption: SUBTITLE;
          size: 0.9em;
          alpha: 0.7;
        });
      });
    });
  });
}
```

## Testing Components

1. **Create a test view file** after copying `button-components.view` to `pages/components/button-components.view` and deleting its top-level standalone usage block:
    ```view
    #import "components/button-components.view"
   
    widget(container_y, {
      PrimaryButton("Test Button", { trace("button", "clicked"); });
    });
    ```

The test action writes a `button` trace to Movian's debug log when activated.

2. **Load in Movian**:
    - Add to your skin
    - Navigate to test page
    - Verify appearance and behavior

3. **Test interactions**:
    - Keyboard navigation
    - Mouse/touch input
    - Focus states
    - Animations

## Contributing

To add new components:

1. Create component file in appropriate category
2. Add macro definition with parameters
3. Include usage examples
4. Document customization options
5. Test thoroughly
6. Update this README

## Resources

- **View File Syntax**: `docs/ui/view-files/syntax-reference.md`
- **Widget Reference**: `docs/ui/widgets/`
- **Theming Guide**: `docs/ui/theming/`
- **Examples**: `docs/ui/examples/`
