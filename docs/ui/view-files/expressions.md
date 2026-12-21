# GLW View Expressions Guide

## Overview

An expression reads model values and supplies attributes. The reviewed
C evaluator can subscribe to a model path, so a caption can update when
the corresponding property changes. An expression that passes a syntax
check can still read the wrong scope or an unset property at runtime.

## Operators and Precedence

Use parentheses for clarity. Do not assume JavaScript coercion or
short-circuit semantics in this DSL.

| Expression | Purpose in the reviewed C evaluator |
| --- | --- |
| `a ?? b` | Use the fallback when the left value is void; an empty string is not void. |
| `cond ? a : b` | Choose an expression based on a condition. |
| `a + b` | Arithmetic for numbers, concatenation for string expressions. |
| `?=` | Skip assignment when the resolved right value is void. |
| `:=` | Preserve the property reference in supported contexts. |

For prop-to-prop links use the form supported by your target. An
ordinary value assignment and a live link are not the same thing.
The C parser has a distinct `<-` link form; copying an implicit link
from a legacy view can produce a deprecation warning.

## Property References

```view
widget(label, {
    caption: $self.model.metadata.title ?? "Untitled";
    sizeScale: 1.2;
});
```

Check this on both a normal and missing-title fixture. Move a similar
expression into a `cloner()` and the item becomes `$self`; adjust the
scope before reusing a page-level path. See [the property map](properties-reference.md).

## Functions

Consult the current source registry rather than declaring that
JavaScript or CSS functions exist in GLW. The stock C grid uses a
selection expression for column count, and the horizontal-row example
uses `iir()` and focus/hover predicates for visual feedback. These are
examples of separate layout and animation decisions, not a mandate to
animate all properties.

## Debugging Expressions

1. Run the analyzer with the same local includes and selected skin.
2. Render the fixture and inspect its properties where the expression
   is evaluated, especially inside a cloned row.
3. Change one property and verify that the view updates rather than
   only checking its first frame.
4. For interaction, test activation, Back and re-opening on the target
   runtime; attach screenshots to visual comparisons.

Source: C `src/ui/glw/glw_view_eval.c` and `glw_view_parser.c`;
patterns: `glwskins/flat/pages/grid.view` and
`plugin_examples/listx_cloner/listx_cloner.view`.
