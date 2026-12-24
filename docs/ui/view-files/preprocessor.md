# View File Preprocessor

Documentation for preprocessor directives in Movian view files.

## Overview

The view file preprocessor provides:

- File inclusion with `#include` and `#import`
- Macro definitions with `#define`
- Token substitution

## Import Directive

### Basic Import

```view
#import "skin://theme.view"
#import "my_macros.view"
#import "skin://menu/sidebar_include.view"
```

Replace `my_macros.view` with a file in your own skin.

### Import Paths

- `skin://` - Skin-relative path
- Relative paths - Relative to current file
- Absolute paths and URLs - Used as supplied; `skin://` resolves from the skin root

`#include` inserts the file every time it appears. `#import` inserts it only the first time; later imports of the same name are skipped.

## Macro Definitions

### Simple Macros

```view
#define SPACED() {
    widget(container_x, {
        padding: [0.5em, 0.5em];
    });
}

SPACED();
```

### Parameterized Macros

```view
#define ListItemHighlight() {
    alpha: 0.1 * isHovered() + 0.2 * isNavFocused();
}

#define PageHeader(TITLE) {
    widget(label, {
        caption: TITLE;
        size: 2em;
    });
}

#define BackButton(ENABLED=true, EVENT=event("back")) {
    widget(container_x, {
        focusable: ENABLED;
        onEvent(activate, EVENT);
    });
}
```

### Macro Usage

```view
widget(container_z, {
    ListItemHighlight();
});

PageHeader("My Page");

BackButton(true, navOpen("page:home"));
```

### Macro Rules

Declare each macro before invoking it. Macro parameters replace every matching word in the macro body, so avoid names that match widget or attribute names such as `label` and `width`; use names such as `TITLE` or `ENABLED`.

## See Also

- [Syntax Reference](syntax-reference.md)
- [Macro Reference](../theming/macro-reference.md)
- [Theme System](../theming/theme-system.md)
