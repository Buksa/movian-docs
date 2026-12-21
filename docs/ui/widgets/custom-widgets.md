# Custom Widgets

> **Scope:** C Movian reference; registration and parser checks are not evidence of rendering, focus, or parity on Go or M7.

Guide to creating custom reusable widgets in Movian view files.

## Overview

Custom widgets are reusable UI components defined using macros. They provide:
- Code reuse
- Consistent styling
- Parameterization
- Maintainability

## Creating Custom Widgets

### Simple Widget

*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

### Parameterized Widget

*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

## Widget Libraries

### Creating a Library

```view
// widgets.view
#define Button(CAPTION, ACTION) { ... }
#define Card(TITLE, ICON) { ... }
#define List(ITEMS) { ... }
```

### Using Libraries

*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

## Best Practices

- Use descriptive names
- Provide default parameters
- Document parameters
- Keep widgets focused
- Test with different inputs

## See Also

- [Macro Reference](../theming/macro-reference.md)
- [Widget Documentation](container.md)
- [Theming Guide](../theming/creating-skins.md)
