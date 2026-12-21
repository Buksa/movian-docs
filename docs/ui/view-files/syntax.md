# View File Syntax Guide

> **Scope:** C Movian reference; registration and parser checks are not evidence of rendering, focus, or parity on Go or M7.

Comprehensive syntax guide for Movian view files.

## Overview

View files use a declarative syntax for defining UI layouts. This guide covers the complete syntax including widgets, properties, expressions, and preprocessor directives.

## Basic Syntax

### Widget Declaration

*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

### Nested Widgets

```view
widget(container_x, {
    width: 10em;
    
    widget(label, {
        caption: "Hello";
    });
    
    widget(label, {
        caption: "World";
    });
});
```

## Property Syntax

### Simple Values

```view
widget(label, {
    caption: "Text";          // String
    size: 1.5em;              // Number with unit
    alpha: 0.5;               // Decimal
    hidden: false;            // Boolean
    color: "#FF0000";         // Color
});
```

### Arrays

```view
widget(container_x, {
    padding: [1em, 0.5em];              // Two values
    padding: [1em, 0.5em, 0.5em, 1em];  // Four values
    color: [1, 0, 0];                    // RGB
    color: [1, 0, 0, 0.5];               // RGBA
});
```

## Expression Syntax

### Variables

*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

### Functions

*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

### Operators

*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

## Event Handling

```view
widget(container_x, {
    onEvent(activate, {
        navOpen($self.url);
    });
    
    onEvent(back, {
        $clone.page = 0;
    }, $clone.page);  // Conditional
});
```

## Preprocessor

### Import

```view
#import "skin://theme.view"
```

### Macros

*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

## See Also

- [Syntax Reference](syntax-reference.md)
- [Properties Reference](properties-reference.md)
- [Elements Reference](elements-reference.md)
- [Expressions](expressions.md)
