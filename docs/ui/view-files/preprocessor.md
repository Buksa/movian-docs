# View File Preprocessor

## Overview

The C view preprocessor resolves imports and expands macros before
parsing the resulting view. It is not a C compiler preprocessor;
do not assume `#include`, `#ifdef`, or line-continuation backslashes.

## Import Directive

### Basic Import

```view
#import "skin://theme.view"
```

### Import Paths

Use `skin://...` to refer to the active skin. Use a relative path to
include a sibling file packaged with the view. Always check the actual
entry view with its sibling files present. A different skin can define
different macros, and a checker can fail when an imported file is absent.
This is distinct from the runtime's file access scope.

## Macro Definitions

### Parameterized Macros

```view
#define SummaryLabel(TITLE, SCALE = 1) {
    widget(label, {
        caption: TITLE;
        sizeScale: SCALE;
    });
}

widget(container_y, {
    SummaryLabel($self.model.metadata.title);
    SummaryLabel("A fixed secondary line", 0.85);
});
```

### Macro Usage

Use parentheses even for a zero-argument macro. Default arguments follow
required arguments. Pass logical values as arguments; do not write
macros with an accidental dependency on whichever `$self` happens to be
at the call site. This example takes the caption expression explicitly.

## Troubleshooting

- **Missing import:** check the view's location and selected skin. Run the
  check from the plugin directory and keep relative files in the same tree.
- **Syntax error reported in an include:** fix the file named in the
  diagnostic, not just the view that imported it.
- **Looks right in syntax check, missing on screen:** check the runtime
  fixture and property roots. Macro expansion happens before the view
  receives data.
- **No such helper in another skin:** copy only your own helper into the
  plugin, or depend on the exact skin and document that requirement.

See the [syntax reference](syntax-reference.md) and
[DevKit workflow](../../guides/devkit.md). Source:
`src/ui/glw/glw_view_preproc.c`; examples:
`glwskins/flat/theme.view`, including `ScrollBar(TARGET, TOP_PAD = 0, BOTTOM_PAD = 0)`.
