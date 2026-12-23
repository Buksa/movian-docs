# View File Syntax Guide

Quick syntax guide for Movian view files.

## Overview

View files use declarative syntax for UI layouts. This guide introduces widgets, properties, expressions, and preprocessor directives; see the Syntax Reference for additional parser details.

## Basic Syntax

### Widget Declaration

```view
widget(container_x, {
    width: 100;
    hidden: false;
});
```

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
    padding: [1em, 0.5em];              // [left+right, top+bottom]
});
widget(container_x, {
    padding: [1em, 0.5em, 0.5em, 1em];  // [left, top, right, bottom]
});
widget(quad, {
    color: [1, 0, 0];                   // RGB
    alpha: 0.5;
});
```

## Expression Syntax

### Variables

```view
widget(container_x, {
    width: $ui.width;
    hidden: !$nav.canGoBack;
    widget(label, { caption: $self.title; });
    cloner($self.items, container_x, {
        widget(label, { caption: $clone.variable; });
        width: $parent.property;  // $parent is $self of the file that holds the cloner
    });
});
```

### Functions

```view
widget(label, {
    caption: select($view.condition, "yes", "no");
});
widget(container_x, {
    alpha: iir($view.value, 4.0);
    hidden: isHovered() || isNavFocused();
});
widget(label, {
    caption: fmt("Count: %d", $view.count);
});
```

### Operators

```view
widget(container_x, {
    width: $ui.width / 2;
    alpha: 0.1 * isHovered();
    hidden: !$view.condition;
    focusable: $view.a || $view.b;
    widget(container_y, {
        hidden: $view.value > 10;
    });
});
```

## Event Handling

```view
widget(container_x, {
    onEvent(activate, navOpen($self.url));
    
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

```view
#define MY_MACRO(PARAM) {
    widget(label, {
        caption: PARAM;
    });
}

MY_MACRO("Hello");
```

## See Also

- [Syntax Reference](syntax-reference.md)
- [Properties Reference](properties-reference.md)
- [Elements Reference](elements-reference.md)
- [Expressions](expressions.md)
