# GLW View File Syntax Reference

**Source checked**: Movian 6 revision `08cbfc5fd`  
**Runtime behavior**: Not verified here

## Overview

This page summarizes GLW view-file syntax and selected parser behavior. It does not claim complete coverage or runtime verification.

A view file combines widget constructors, attribute assignments, property expressions, and preprocessor directives. A widget attribute uses `name: value;`; property assignment operators apply to property references such as `$view.width`.

## File Structure

### Basic Structure

View files consist of widget definitions, preprocessor directives, and expressions:

```view
widget(container_y, {
  widget(label, { caption: "Title"; });
  widget(image, { source: "skin://icons/ic_search_48px.svg"; });
});
```

### Processing Pipeline

```mermaid
graph LR
    A[View File] --> B[Lexer]
    B --> C[Preprocessor]
    C --> D[Parser]
    D --> E[Evaluator]
    E --> F[Widget Tree]
```

1. **Lexer**: Converts text to tokens
2. **Preprocessor**: Expands macros, includes files
3. **Parser**: Builds widget hierarchy, converts expressions to RPN
4. **Evaluator**: Executes expressions, creates property bindings
5. **Widget Tree**: Live widget instances

## Lexical Elements

### Comments

**C++ Style**:
```c
// Single line comment
```

**C Style**:
```c
/* Multi-line
   comment */
```

**Note**: Nested block comments are not supported.

### Identifiers

**Rules**:
- Start with a letter or `_`.
- May contain letters, digits, `_`, and `-`; put spaces around subtraction to avoid reading `a-1` as one identifier.
- Avoid names beginning with `void`, `true`, or `false`; those prefixes are tokenized as built-in values.
- Case sensitive.

**Examples**:
```
width
myProperty
_private
item2
container_x
```

### Keywords and Constants

**Built-in Constants**:
```c
void    // Represents no value
true    // Boolean true (integer 1)
false   // Boolean false (integer 0)
```

### String Literals

**Double-Quoted Strings** (UTF-8):
```c
"Hello World"
"Path: skin://icons/ic_search_48px.svg"
```

**Single-Quoted Strings** (Rich Text):
```c
'<b>Bold Text</b>'
'<i>Italic</i>'
```

**Escape Sequences**: Only `\n` and `\\` are recognized. Other backslash escapes discard the backslash and the following character. Use a single-quoted rich-text string to include a double quote.

For example, `"\n"` contains a newline and `"\\n"` contains a backslash followed by `n`. A single-quoted string can contain a double quote without escaping it.

### Numeric Literals

**Numbers**: Numeric literals, including integer-looking values, are stored as floats. The built-in `true` and `false` constants are integer tokens.
```c
0
123
-456
3.14
-2.5
0.5
3.14f  // Optional 'f' suffix
```

**EM Units**:
```c
2 em      // 2 times current font size
1.5 em    // 1.5 times current font size
```

**Note**: EM units require dynamic evaluation and are converted to pixels based on current font size.

### Value Categories

| Form | Example | Meaning |
|---|---|---|
| No value | `void` | Missing or absent value |
| Boolean constants | `true`, `false` | Boolean values evaluated as integer 1 and 0 |
| Number | `42`, `3.14` | Numeric literals are stored as floats |
| UTF-8 string | `"Title"` | Ordinary string |
| Rich-text string | `'<b>Title</b>'` | Single-quoted text is marked rich |
| Vector | `[1.0, 0.5, 0.0]` | Floating-point components |
| Property reference | `$self.title` | Resolved from a property root |

## Operators

### Assignment Operators

| Operator | Token | Description | Example |
|----------|-------|-------------|---------|
| `=` | `TOKEN_ASSIGNMENT` | Assign a property | `$view.width = 100;` |
| `?=` | `TOKEN_COND_ASSIGNMENT` | Assign unless the right side is void | `$view.width ?= $args.width;` |
| `<-` | `TOKEN_LINK_ASSIGNMENT` | Link the left property to the right property | `$view.width <- $args.width;` |
| `:=` | `TOKEN_REF_ASSIGNMENT` | Assign a property reference | `$view.prop := $self.data;` |
| `_=_` | `TOKEN_DEBUG_ASSIGNMENT` | Property-link debug assignment | `$view.width _=_ 100;` |

**Assignment Behavior**:
- Standard `=`: Always assigns value
- Conditional `?=`: Does nothing when the right-hand side is `void`; it does not check the old left-hand value.
- Link `<-`: Makes the left property follow the right property.
- Reference `:=`: Creates a reference to a property.
- Debug `_=_`: Like `=`, with property-link debugging enabled.

Attribute and property assignment are distinct:
```view
widget(container_x, { width: 100; });
$view.savedWidth = $self.model.width;
```

### Arithmetic Operators

| Operator | Token | Precedence | Description |
|----------|-------|------------|-------------|
| `+` | `TOKEN_ADD` | 9 | Addition / String concatenation |
| `-` | `TOKEN_SUB` | 9 | Subtraction |
| `*` | `TOKEN_MULTIPLY` | 10 | Multiplication |
| `/` | `TOKEN_DIVIDE` | 10 | Division |
| `%` | `TOKEN_MODULO` | 11 | Modulo |

**Type Behavior**:
- Numeric + Numeric = Numeric result
- String + String = Concatenated string
- String + Number = `void`; use `fmt()` to format a value into a string.

Division returns a float, including when both operands are integer-valued. `%` converts operands to integers. Incompatible arithmetic types produce `void`, except that two strings can be concatenated with `+`.

Vector arithmetic is component-wise for equal-sized vectors. A scalar can be combined with a vector and is broadcast to its components; mismatched vector sizes are rejected.

### Comparison Operators

| Operator | Token | Precedence | Description |
|----------|-------|------------|-------------|
| `==` | `TOKEN_EQ` | 8 | Equality |
| `!=` | `TOKEN_NEQ` | 8 | Inequality |
| `<` | `TOKEN_LT` | 8 | Less than |
| `>` | `TOKEN_GT` | 8 | Greater than |

**Comparison Rules**:
- `==` and `!=` compare strings as strings.
- `<` and `>` convert both operands to numbers; strings therefore convert to zero.
- `int` and `float` values compare numerically; other mismatched types are unequal.

### Logical Operators

| Operator | Token | Precedence | Description |
|----------|-------|------------|-------------|
| `&&` | `TOKEN_BOOLEAN_AND` | 6 | Logical AND |
| `\|\|` | `TOKEN_BOOLEAN_OR` | 5 | Logical OR |
| `^^` | `TOKEN_BOOLEAN_XOR` | 7 | Logical XOR |
| `!` | `TOKEN_BOOLEAN_NOT` | 13 | Logical NOT |

Both operands of `&&` and `||` are evaluated; these operators do not short-circuit.

**Boolean Conversion**:
- `void` → `false`
- Empty string → `false`
- `0` (int/float) → `false`
- Non-empty string, including `"false"`, → `true`
- Non-zero number → `true`
- The unquoted `true` and `false` constants are integer 1 and 0.

Logical operators return integer `0` or `1`. A quoted `"false"` is a non-empty string and therefore truthy; use the unquoted `false` constant for false.

### Ternary Operator

**Syntax**:
```c
condition ? value_if_true : value_if_false
```

**Precedence**: 3

**Example**:
```view
widget(container_x, { alpha: $view.enabled ? 1.0 : 0.3; });
widget(quad, { color: $view.selected ? [1, 0, 0] : [0.5, 0.5, 0.5]; });
```

### Null Coalescing Operator

**Syntax**:
```c
value1 ?? value2
```

**Precedence**: 4

**Behavior**: Returns `value1` if not `void`, otherwise returns `value2`

**Example**:
```view
widget(label, { caption: $self.title ?? "Untitled"; });
widget(container_x, { width: $args.width ?? 100; });
```

### Operator Precedence Table

| Precedence | Operators | Associativity | Description |
|------------|-----------|---------------|-------------|
| 13 | `!` | Cannot be chained; write `!(!x)` | Logical NOT |
| 11 | `%` | Left | Modulo |
| 10 | `*` `/` | Left | Multiplication, Division |
| 9 | `+` `-` | Left | Addition, Subtraction |
| 8 | `==` `!=` `<` `>` | Left | Comparison |
| 7 | `^^` | Left | Logical XOR |
| 6 | `&&` | Left | Logical AND |
| 5 | `\|\|` | Left | Logical OR |
| 4 | `??` | Left | Null coalescing |
| 3 | `?` `:` | Right | Ternary conditional |
| 2 | `:` | N/A | Ternary else |
| 1 | `=` `?=` `<-` `:=` `_=_` | Left | Assignment |

**Higher precedence = evaluated first. There are no `<=` or `>=` operators; write `!(a > b)` for “less than or equal to” and `!(a < b)` for “greater than or equal to.”**

## Property References

### Property Syntax

**Basic Reference**:
```c
$propertyName
```

**Property Chain**:
```c
$self.model.metadata.title
$self.metadata.description
$ui.color1
```

**Canonical Reference** (deprecated):
```c
&propertyName
```

This legacy canonical form remains supported; prefer root-based property paths in new view files.

### Property Roots

| Root | Description | Example |
|------|-------------|---------|
| `$self` | Current page/item; inside a cloner, the current item | `$self.model.metadata.title` |
| `$parent` | `$self` of the view containing the cloner | `$parent.title` |
| `$args` | Arguments passed to the view | `$args.data` |
| `$clone` | Scratch properties private to one clone | `$clone.showSidebar` |
| `$view` | Scratch properties private to this view file | `$view.computedWidth` |
| `$parentview` | Scratch properties of the containing view | `$parentview.isVisible` |
| `$core` | Global core property tree | `$core.media.current.type` |
| `$global` | Global property tree | `$global.media.current.type` |
| `$ui` | UI properties; skins can define values such as `color1` | `$ui.color1` |
| `$nav` | Navigation properties | `$nav.currentpage` |

### Property Resolution

A property path starts at one of the roots above. Missing properties resolve to `void`.

`$view` is scratch state for this file. `$clone` is scratch state private to one clone. Inside a cloner, `$parent` refers to the `$self` scope of the view containing that cloner.

- `$self` identifies the current item or view context.
- `$args` is populated by a loader's `args` attribute.
- `$view` and `$parentview` are per-view scratch property nodes.
- `$clone` is private to each clone; `cloneIndex()` returns its index.

## Expressions

### Expression Types

**Expressions without property dependencies**:
- Evaluated when the widget is created.
- Not evaluated at parse time.

```view
widget(container_x, { width: 100 + 50; });
```

**Expressions with property dependencies**:
- Subscribe to the referenced properties.
- Re-evaluated when a referenced property changes.

```view
widget(container_x, { width: $self.model.width * 2; });
```

### Expression Evaluation

**RPN (Reverse Polish Notation)**:

Expressions are converted to RPN for efficient stack-based evaluation:

RPN is the parser's internal representation; view files are written with the infix operators shown above.

**Infix**: `a + b * c`  
**RPN**: `a b c * +`

**Evaluation**:
1. Push operands onto stack
2. Pop operands for operators
3. Push result back onto stack
4. Final stack value is result

### Type Coercion

**Automatic Conversions**:

```view
// Integer and float operands are combined numerically.
widget(container_x, { width: $view.intValue + $view.floatValue; });

// Format a number instead of adding it to a string.
widget(label, { caption: fmt("Value: %d", 123); });

// EM is converted to pixels based on font size.
widget(container_x, { width: 2 em + 10; });

// Scalar to vector (broadcast), then vector arithmetic.
widget(quad, { color: 0.5; }); // [0.5, 0.5, 0.5]
widget(quad, { color: $view.color1 + $view.color2; });
```

### Color Expressions

**Hex Colors**:
```view
widget(quad, { color: "#FF0000"; }); // Red
widget(quad, { color: "#00FF00"; }); // Green
widget(quad, { color: "#0000FF"; }); // Blue
widget(quad, { color: "#F00"; });    // Short form (RGB)
```

**RGB Vectors**:
```view
widget(quad, { color: [1.0, 0.0, 0.0]; }); // Red
widget(quad, { color: [0.5, 0.5, 0.5]; }); // Gray
```

**Color Arithmetic**:
```view
widget(quad, { color: $view.baseColor * 0.5; }); // Darken
widget(quad, { color: $view.color1 + $view.color2; }); // Add colors
widget(quad, { color: $view.selected ? [1, 0, 0] : [0.5, 0.5, 0.5]; });
```

## Widget Definitions

### Basic Widget Syntax

```view
widget(container_y, {
  width: 10em;
  widget(label, { caption: "Title"; });
});
```

### Widget Hierarchy

**Parent-Child Relationship**:
```view
widget(container_y, {
  widget(label, { caption: "Title"; });
  widget(label, { caption: "Subtitle"; });
  widget(image, { source: "skin://icons/ic_search_48px.svg"; });
});
```

**Nesting Rules**:
- Widgets can be nested arbitrarily deep
- Parent widgets control layout of children
- Children inherit scope from parent

A child widget is another `widget(...)` expression inside the parent's block. Attribute assignments and child expressions are separated by semicolons.

### Attribute Assignment

**Simple and expression assignments**:
```view
widget(container_x, {
  width: 100;
  alpha: 0.5;
});
widget(container_x, {
  width: $self.model.width * 2;
  alpha: $view.enabled ? 1.0 : 0.3;
});
widget(label, { caption: $self.title ?? "Untitled"; });
```

**Property binding**:
```view
widget(label, { caption: $self.model.title; }); // Updates when the property changes
```

## Preprocessor Directives

### #include Directive

**Syntax**:
```c
#include "filename.view"
```

**Behavior**:
- Loads and inserts file content at current position
- File is preprocessed recursively
- Can be used multiple times (file loaded each time)

Use `#include` for content that should be inserted at each occurrence and `#import` for content that should be inserted once.

**Example** (replace these names with files in your own skin):
```c
#include "common/header.view"
#include "common/footer.view"
```

### #import Directive

**Syntax**:
```c
#import "filename.view"
```

**Behavior**:
- Loads and inserts file content at current position
- File is preprocessed recursively
- File is loaded only once per preprocessing session
- Subsequent imports of same file are ignored

**Example**:
```c
#import "macros/ui-components.view"
#import "macros/ui-components.view"  // Ignored
```

Use filenames present in your own skin. `#import` processes a file only once per preprocessing session.

**Use Case**: Import macro definitions once

### #define Directive

**Syntax**:
```c
#define make_label(TEXT) {
    widget(label, {
        caption: TEXT;
    });
}

make_label("Label");
```

**Components**:
- **Macro Name**: Identifier
- **Arguments**: Comma-separated identifiers (optional)
- **Body**: Token sequence in braces

**Simple Macro**:
```view
#define button(TEXT) {
  widget(container_z, {
    focusable: true;
    widget(label, { caption: TEXT; });
  });
}
button("Click Me");
```

**Macro with Defaults**:
```view
#define card(ID, W=100, H=50) {
  widget(container_x, {
    id: ID;
    width: W;
    height: H;
  });
}
card("a", 200, 100);
card(ID="b", H=80);
```

**Invocation**:

**Positional Arguments**: `card("a", 200, 100);`

**Named Arguments**: `card(ID="b", H=80);`

**Rules**:
- Default arguments must come after required arguments.
- Do not mix positional and named arguments in one invocation.
- Missing arguments with defaults use the default; a missing required argument reports “Too few arguments.”
- Extra arguments report an error.
- Macro parameters replace every matching word in the body. Use names such as `TEXT`, `W`, and `H`; do not reuse widget or attribute names such as `label` or `width`.

Macro arguments are token sequences. Named arguments refer to the declared parameter names, and a call cannot mix named and positional arguments.

## Blocks and Scope

### Block Syntax

**Block Delimiters**:
```c
{
  // Block content
}
```

**Usage**:
- Widget bodies
- Macro definitions
- Object literals
- Parentheses group expressions; braces do not.

A block contains statements; it is not an expression-grouping operator. Parentheses group expressions, while braces delimit widget bodies, macro bodies, and object literals.

### Scope Propagation

**Scope Context**: `$core`, `$global`, `$ui`, and `$nav` expose global property trees. `$self`, `$args`, `$view`, `$parent`, `$parentview`, and `$clone` depend on the view and cloner context described in [Property Roots](#property-roots).

| Context | Root behavior |
|---|---|
| View file | `$self` refers to the current item; `$view` is scratch state for the file. |
| Cloner template | `$self` refers to the current item; `$clone` is private to that clone. |
| Loaded view | `$args` comes from the loader's `args`; `$self` comes from its `self` attribute. |

## Special Constructs

### Cloner Pattern

**Syntax**:
```view
widget(list_y, {
  cloner($self.model.nodes, label, {
    caption: $self.metadata.title;
  });
});
```

**Behavior**:
- Creates widget instance for each item in source
- `$self` bound to current item
- Dynamic updates when source changes
- Supported parents include `array`, `clist`, `container_x`, `container_y`, `container_z`, `coverflow`, `deck`, `freefloat`, `layer`, `list_x`, `list_y`, `playfield`, and `slideshow`.
- Supports pagination

### Event Handlers

**Syntax**:
```c
widget(container_x, {
    onEvent(activate, navOpen("page:home"));
});
```

`onEvent` is a function statement inside a widget body, not an attribute. Its first argument is an unquoted event identifier; its second is the action expression.

**Example**:
```view
widget(container_x, {
  focusable: true;
  onEvent(activate, navOpen($self.url));
  widget(label, { caption: $self.title; });
});
```

**Common Events**:
- `activate` - User activation (Enter/Click)
- `cancel` - Cancel action.
- `back` - Navigate back; distinct from cancel.
- `GainedFocus` - Widget entered the focus path.
- `LostFocus` - Widget left the focus path.

`focus` and `blur` are not event names. `GainedFocus` and `LostFocus` are emitted when a widget enters or leaves the focus path.

### Loader Widget

**Syntax**:
```view
widget(loader, {
  source: $self.model.contentView;
  args: $self.model.contentData;
  time: 0.3;
  effect: blend;
});
```

**Attributes**:
- `source`: View file URL to load
- `alt`: Alternative/fallback URL
- `args`: Data passed as `$args` to loaded view
- `time`: Transition duration in seconds
- `effect`: Transition effect type

**Dynamic Loading**:
```view
widget(loader, {
  source: $self.model.contentView;
  args: $self.model.contentData;
});
```

The loaded view receives `args` as `$args` and the loader's `self` value as `$self`; `$parent` is the view containing the loader, not the loader itself.

The `source` attribute chooses the view file. `args` and `self` are separate loader attributes; each sets a root in the loaded view's scope.

A loaded view can use the passed arguments through `$args`; its `$self` root is the value supplied by the loader. These roots are separate from the containing view's `$self`.

## Path Resolution

### Resource Paths

**Skin-Relative**:
```view
widget(image, { source: "skin://icons/ic_search_48px.svg"; });
```

**Data Root**:
`dataroot://...` is a data-root resource URI.

**Relative Paths**:
Relative resource paths are resolved from the current view file.

**Absolute Paths and URLs**:
Absolute filesystem paths and non-skin URLs are used as supplied, not resolved under the skin.

`skin://` resolves from the active skin and `dataroot://` is a data-root URI. Relative resource paths are resolved from the current view file. Avoid machine-specific absolute paths in portable skins.

## Dynamic Evaluation

### Evaluation Triggers

Expressions are re-evaluated when:

| Trigger | Flag | Description |
|---------|------|-------------|
| Property Change | `GLW_VIEW_EVAL_PROP` | Subscribed property changed |
| Font Size Change | `GLW_VIEW_EVAL_EM` | EM unit recalculation needed |
| Widget Activity | `GLW_VIEW_EVAL_ACTIVE` | Widget became active/inactive |
| Focus Change | `GLW_VIEW_EVAL_FHP_CHANGE` | Focus path changed |
| Other Signals | `GLW_VIEW_EVAL_OTHER` | Various widget signals |

### Subscription Management

The evaluator uses dependency flags to schedule reevaluation for property changes, EM sizing, activity, focus-path changes, and other widget signals. These flags describe triggers, not a promise that every expression runs every frame.

Property references create subscriptions; destroying the widget releases them. EM and layout-dependent values can be recalculated when the corresponding evaluator flag is set.

**Automatic Subscriptions**:
- Created for property references in expressions
- Repeated references are merged within one expression, not across assignments.
- Released when the widget is destroyed.

**Subscription Lifecycle**:
```
Parse → Create Subscription → Monitor Property → Update Widget → Destroy
```

## Best Practices

### Performance

**Expression evaluation**:
```view
widget(container_x, { width: 100 + 50; }); // Evaluated when the widget is created.
widget(container_x, { width: $self.model.width + 50; }); // Updates when the property changes.
```

Repeated references are merged within a single expression, not across separate assignments. These examples describe update behavior, not a performance measurement.


### Readability

**Use Macros for Reusable Components**:
```view
#define listItem(T, S) {
  widget(container_x, {
    widget(label, { caption: T; });
    widget(label, { caption: S; });
  });
}
listItem("Title", "Subtitle");
```

**Organize with Includes** (replace these names with files in your own skin):
```c
#import "macros/components.view"
#include "common/header.view"
#include "pages/content.view"
#include "common/footer.view"
```

Use comments to explain non-obvious calculations; do not assume a parent widget exposes a width property.

### Maintainability

**Use Named Arguments for Clarity**: `card(ID="myWidget", W=200, H=100);` is equivalent to `card("myWidget", 200, 100);`. The `card` macro above demonstrates optional default arguments.

## Error Handling

### Common Syntax Errors

**Unterminated string**: A missing closing quote produces an unterminated-string error.

**Unbalanced braces**: Missing or unexpected closing braces produce a parser error.

**Invalid operator**: An unsupported operator character is rejected by the lexer.

**Type Mismatch**:
```view
widget(container_x, { width: "abc"; }); // The integer setter silently converts this to 0.
```

### Error Reporting

The parser reports the file, line, and specific error message.

**Example Error**:
```
file.view:1: Unexpected '}'
```

## Source and Runtime Status

Source checked against Movian 6 revision `08cbfc5fd`. Runtime rendering and this page's completeness are not verified. Examples show syntax, not widget appearance.
Parser acceptance alone does not confirm layout or rendering.

Source files checked:
- `glw_view_lexer.c`: identifiers, literals, and comments.
- `glw_view_parser.c`: attribute syntax, expression parsing, and precedence.
- `glw_view_preproc.c`: includes, imports, and macro expansion.
- `glw_view_eval.c`: assignment and expression behavior.
- `glw_view_attrib.c`: attribute handlers and value conversion.
- `glw_scope.c` and `glw_view_loader.c`: property roots and loaded-view scope.

## See Also

- [Elements Reference](elements-reference.md) - Complete widget catalog
- [Attributes Reference](attributes-reference.md) - All widget attributes
- [Expressions Guide](expressions.md) - Expression system details
- [Source Analysis Summary](../source-analysis/summary.md) - Technical details
