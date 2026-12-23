# GLW View Expressions Guide

**Status**: Partly verified against Movian 6 revision `08cbfc5fd`  
**Last Updated**: 2026-12-22
**Checked Against**: Movian 6 revision `08cbfc5fd`

## Overview

This document provides a comprehensive guide to the expression system in GLW view files. Expressions enable dynamic, data-driven user interfaces through property binding, arithmetic operations, and conditional logic.

**Source References**:
- `movian/src/ui/glw/glw_view_parser.c` - Expression parsing
- `movian/src/ui/glw/glw_view_eval.c` - Expression evaluation

## Expression Fundamentals

### Expression Types

#### Static Expressions (TOKEN_PURE_RPN)

**Characteristics**:
- No property references
- No dynamic values
- Evaluated once each time the widget is created
- Not re-evaluated afterwards

**Examples**:
```view
// View-block fragment
width: 100 + 50;              // Evaluated to 150
alpha: 0.5 * 2;               // Evaluated to 1.0
caption: "Hello" + " World";  // Evaluated to "Hello World"
```


#### Dynamic Expressions (TOKEN_RPN)

**Characteristics**:
- Contains property references
- Contains EM units or other dynamic values
- Re-evaluated when dependencies change
- Subscription-based updates

**Examples**:
```view
// View-block fragment
width: $self.model.width * 2;       // Re-evaluated when the model width changes
alpha: $self.enabled ? 1.0 : 0.3;  // Re-evaluated when enabled changes
size: 2 em;                         // Re-evaluated when font size changes
```


### Evaluation Engine

#### RPN (Reverse Polish Notation)

Expressions are converted from infix to RPN for stack-based evaluation:

**Infix Notation**:
```c
a + b * c
```

**RPN Notation**:
```c
a b c * +
```

**Evaluation Process**:
1. Push `a` onto stack
2. Push `b` onto stack
3. Push `c` onto stack
4. Pop `c` and `b`, multiply, push result
5. Pop result and `a`, add, push result
6. Final stack value is result

**Benefits**:
- No parentheses needed
- Unambiguous evaluation order
- Stack-based execution
- Operator precedence handled during parsing


## Operators and Precedence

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

**Higher precedence = evaluated first**
There are no `<=` or `>=` operators. For `a <= b`, write `!(a > b)`; for `a >= b`, write `!(a < b)`.

### Arithmetic Operators

#### Addition (+)

**Numeric Addition**:
```c
$view.result = 10 + 5;           // 15
$view.result = 3.14 + 2.86;      // 6.0
width: $ui.width / 4 + 10;    // A quarter of the screen width plus 10
```

**String Concatenation**:
```c
caption: "Hello" + " World";           // "Hello World"
caption: fmt("Count: %d", 42);          // "Count: 42"
caption: $self.model.firstName + " " + $self.model.lastName; // Dynamic concatenation
```

**Vector Addition**:
```c
color: [0.5, 0.5, 0.5] + [0.2, 0.2, 0.2];  // [0.7, 0.7, 0.7]
```

#### Subtraction (-)

```c
$view.result = 100 - 25;         // 75
$view.free = $view.total - $view.used;  // Dynamic subtraction
width: $ui.width - 20;  // Screen width minus 20
```

#### Multiplication (*)

```c
$view.result = 10 * 5;           // 50
$view.result = 3.14 * 2;         // 6.28
width: $ui.width * 0.5;  // Half of the screen width
```

**Vector Multiplication** (scalar):
```c
color: [1.0, 0.5, 0.0] * 0.5;  // [0.5, 0.25, 0.0]
```

#### Division (/)

```c
$view.result = 100 / 4;          // 25
$view.result = 10.0 / 3.0;       // 3.333...
height: $ui.height / 2;  // Half of the screen height
```

**Note**: Division always returns a float: `10 / 3 = 3.333…`. Use `int(10 / 3)` to truncate.
**Zero divisors**: `10 / 0` uses floating division (infinity on IEEE-754); `10 % 0` is integer modulo by zero and has undefined behavior.

#### Modulo (%)

```c
$view.result = 10 % 3;           // 1
$view.result = 100 % 25;         // 0
$view.index = $view.count % 4;  // The divisor must never be 0
```

### Comparison Operators

#### Equality (==)

```c
$view.result = 10 == 10;         // true (1)
$view.result = "test" == "test"; // true (1)
$view.result = $view.value == 0;     // Dynamic comparison
```

**Type Coercion**:
```c
$view.result = 10 == 10.0;       // true (float == float)
$view.result = "10" == 10;       // false (different types)
```

#### Inequality (!=)

```c
$view.result = 10 != 5;          // true (1)
$view.result = $view.value != void;   // Check if value exists
```

#### Less Than (<)

```c
$view.result = 5 < 10;           // true (1)
$view.result = $self.model.count < $self.model.max;    // Dynamic comparison
```

#### Greater Than (>)

```c
$view.result = 10 > 5;           // true (1)
$view.result = $view.progress > 0.5;  // Dynamic comparison
```

### Logical Operators

#### Logical AND (&&)

```c
$view.result = true && true;     // true (1)
$view.result = true && false;    // false (0)
$view.result = $view.enabled && $view.visible;  // Both must be true
```

Both sides are always evaluated; there is no short-circuit evaluation.

#### Logical OR (||)

```c
$view.result = true || false;    // true (1)
$view.result = false || false;   // false (0)
$view.result = $view.hasData || $view.hasCache;  // Either can be true
```

Both sides are always evaluated; there is no short-circuit evaluation.

#### Logical XOR (^^)

```c
$view.result = true ^^ false;    // true (1)
$view.result = true ^^ true;     // false (0)
$view.result = $view.option1 ^^ $view.option2;  // Exactly one must be true
```

#### Logical NOT (!)

```c
$view.result = !true;            // false (0)
$view.result = !false;           // true (1)
$view.result = !$view.hidden;         // Invert boolean
```

### Ternary Operator

**Syntax**:
```c
condition ? value_if_true : value_if_false
```

**Examples**:
```c
alpha: $view.enabled ? 1.0 : 0.3;
caption: $self.model.count > 0 ? "Items" : "No items";
color: $view.selected ? [1,0,0] : [0.5,0.5,0.5];
width: $view.isWide ? 200 : 100;
```

**Nested Ternary**:
```c
caption: $self.model.count == 0 ? "None" :
          $self.model.count == 1 ? "One" :
          "Many";
```

**Precedence**: Lower than comparison, higher than assignment

### Null Coalescing Operator

**Syntax**:
```c
value1 ?? value2
```

**Behavior**: Returns `value1` if not `void`, otherwise returns `value2`

**Examples**:
```c
caption: $self.model.metadata.title ?? "Untitled";
width: $args.width ?? 100;
source: $self.model.metadata.thumbnail ?? "default.png";
```

**Chaining**:
```c
value: $self.model.primary ?? $self.model.secondary ?? "default";
```

## Property References

### Property Syntax

**Basic Reference**:
```c
$self.model.field
```

**Property Chain**:
```c
$self.model.metadata.title
$self.metadata.description
$ui.color1
```

**Maximum Chain Length**: At most 15 dot-separated property-name parts.

### Property Roots

| Root | Description | Example |
|------|-------------|---------|
| `$self` | The page/item the view was opened for; inside a `cloner`, the current item | `$self.model.metadata.title` |
| `$parent` | Inside a `cloner`, the `$self` of the file that holds the `cloner` | `$parent.title` |
| `$args` | Arguments passed to the view | `$args.data` |
| `$clone` | Scratch node private to one clone; use `cloneIndex()` for its index | `$clone.showSidebar` |
| `$view` | Scratch node private to this view file | `$view.computedWidth` |
| `$parentview` | Scratch node of the view that contains this view | — |
| `$core` | Global core property tree | `$core.media.current.type` |
| `$global` | Global property tree | `$global.media.current.type` |
| `$ui` | UI properties; `flat` defines skin colors such as `color1` | `$ui.width` |
| `$nav` | Navigation properties | `$nav.currentpage` |

### Property Resolution

**Resolution Process**:
1. Parse property chain: `$self.model.metadata.title`
2. Resolve root: `$self` → the current page
3. Navigate the property chain to `metadata.title`
4. Return the property reference or `void`

**Resolution Order**:
1. Scope roots (`$self`, `$parent`, `$args`, etc.)
2. UI properties (`$ui`)
3. Navigation properties (`$nav`)
4. Return `void` if not found

### Property Subscriptions

**Automatic Subscription**:
```view
// View-block fragment
caption: $self.model.metadata.title;
// Subscribes to the referenced property.
```

**Subscription Lifecycle**:
1. Expression parsed
2. Property reference identified
3. Subscription created
4. Property monitored
5. Widget updated on changes
6. Subscription released on widget destruction

**Subscription Merging**: Repeated references to the same property are merged only within one expression, not across separate assignments.

## Type System

### Primitive Types

#### Integer (TOKEN_INT)

**Range**: 32-bit signed integer. Numeric literals are floats, even without a decimal point. Integers come from `true`/`false`, `int()`, functions such as `cloneIndex()`, and integer properties.

```c
$view.value = int(100);
```

#### Float (TOKEN_FLOAT)

**Range**: 32-bit floating point. Numeric literals, including integer-looking values, are stored as floats.
**Examples**:
```c
$view.value = 100; // Stored as float
$view.value = -50;
$view.value = 0;
$view.value = 3.14;
$view.value = -2.5;
$view.value = 0.5;
```

#### String (TOKEN_RSTRING / TOKEN_CSTRING)

**Types**:
- `TOKEN_RSTRING` - Reference-counted string
- `TOKEN_CSTRING` - C-style string

**Examples**:
```c
caption: "Hello World";
caption: 'Rich <b>Text</b>';  // Single quotes = rich text
```

#### Void (TOKEN_VOID)

**Description**: Represents no value / null  
**Usage**:
```c
$view.value = void;  // Clear the example property
$view.missing = isVoid($self.title);  // Check whether the property is void
```

#### Boolean

**Representation**: Integer (0 = false, non-zero = true)  
**Constants**:
```c
$view.value = true;   // Integer 1
$view.value = false;  // Integer 0
```

### Composite Types

#### Vector (TOKEN_VECTOR_FLOAT)

**Components**: 2, 3, or 4 float values  
**Syntax**:
```c
$view.vec2 = [1, 2];
$view.vec3 = [1, 2, 3];
$view.vec4 = [1, 2, 3, 4];
```

**Examples**:
```c
color: [1.0, 0.0, 0.0];        // RGB red
translation: [10, 20, 0];       // 3D translation
rotation: [45, 0, 0, 1];        // Degrees, then axis x, y, z
```

**Scalar Broadcast**:
```c
color: 0.5;  // Becomes [0.5, 0.5, 0.5]
```

#### Property Reference (TOKEN_PROPERTY_REF)

**Description**: Reference to a property  
**Syntax**: `$self.model.property.chain`  
**Usage**: Dynamic data binding

### Type Conversion

#### Automatic Conversions

**Integer ↔ Float**:
```c
$view.result = 10 + 3.14;  // Both literals are floats: 13.14
$view.result = 10 / 3.0;   // 3.333...
```

**Number → String**:
```c
caption: fmt("Value: %d", 42);       // "Value: 42"
caption: fmt("Pi: %.2f", 3.14);      // "Pi: 3.14"
```

**String → Number**:
```view
// View-block fragment
width: "100";
alpha: "0.5";
```

Numeric attribute setters convert string values; arithmetic expressions do not coerce strings.

**Scalar → Vector**:
```c
color: 0.5;  // Broadcast to [0.5, 0.5, 0.5]
```

**Hex String → Color Vector**:
```c
color: "#FF0000";  // Parsed to [1.0, 0.0, 0.0]
color: "#F00";     // Short form, parsed to [1.0, 0.0, 0.0]
```

#### Boolean Conversion

**To Boolean**:
```c
void → false
0 (int/float) → false
"" (empty string) → false
"false" (identifier) → false

Non-zero number → true
Non-empty string → true
"true" (identifier) → true
```

**Examples**:
```c
$view.result = !(!$view.value);  // Convert to boolean
hidden: !$view.visible; // Invert boolean
```

### EM Units

**Syntax**:
```c
value: 2 em;
value: 1.5 em;
```

**Behavior**:
- Represents multiple of current font size
- Requires dynamic evaluation
- Converted to pixels at runtime

**Examples**:
```c
width: 10 em;      // 10 × font size
padding: 0.5 em;   // 0.5 × font size
size: 2 em;        // 2 × font size
```

**Dynamic Evaluation**:
```c
// Re-evaluated when font size changes
width: 10 em + 20;  // Dynamic: EM + static
```

**Evaluation Flag**: `GLW_VIEW_EVAL_EM`

## Functions

### Built-in Functions

#### translate()

Maps a value to a result by matching keys. The call has the form
`translate(value, default, key1, result1, ...)`; it requires an even number of
arguments, at least two.

```view
// View-block fragment
caption: translate($self.type, "Other", "video", "Video", "audio", "Music");
```

#### _()

`_()` translates a string literal; it is not an alias for `translate()`.
For plurals, `_pl()` returns the selected format string; pass it to `fmt()`:

```view
// View-block fragment
caption: _("Settings");
caption: fmt(_pl("%d item", "%d items", $self.model.count), $self.model.count);
```

#### String Functions

**Note**: Most string operations use operators rather than functions

**Concatenation**:
```c
$view.result = "Hello " + "World";
```

### Function Resolution

**Process**:
1. Identifier followed by `(`
2. Function name lookup
3. Argument parsing
4. Function call during evaluation

**Custom Functions**: The function table is fixed in the core; views cannot
register functions. Use `#define` macros for reusable view logic.

## Expression Patterns

### Conditional Rendering

**Show/Hide Based on Condition**:
```c
hidden: !$view.hasContent;
alpha: $view.enabled ? 1.0 : 0.3;
```

**Conditional Content**:
```c
caption: $self.model.count > 0 ? fmt("%d items", $self.model.count) : "No items";
source: $self.model.metadata.thumbnail ?? "placeholder.png";
```

### Responsive Sizing

**Relative sizing**: There is no parent-size property. `$ui.width` and `$ui.height` are the screen dimensions; `getWidth()` and `getHeight()` return the current widget's dimensions. Share space between siblings with `weight`.

```view
// View-block fragment
width: $ui.width / 2;
```

**Aspect Ratio Maintenance**:
```c
height: getWidth() / 1.777;  // 16:9 aspect ratio
```

**Responsive array breakpoints**:
```view
// View-block fragment inside `array`
childTilesX: $ui.width > 1920 ? 6 :
          $ui.width > 1280 ? 4 :
          3;
```

### Color Manipulation

**Tinting**:
```c
color: $self.model.baseColor * $self.model.intensity;
```

**Color Mixing**:
```c
color: $ui.color1 * 0.5 + $ui.color2 * 0.5;
```

**Conditional Colors**:
```c
color: $self.model.selected ? "#FF0000" : "#FFFFFF";
color: $self.model.error ? [1,0,0] : $self.model.warning ? [1,1,0] : [0,1,0];
```

### Animation Values

**Linear Interpolation**:
```c
alpha: $self.model.progress;  // 0.0 to 1.0
```

**Easing**:
```view
widget(displacement, {
  scaling: 1 + isHovered() * 0.2;
});
```

**Rotation**:
```view
widget(image, {
  angle: monotime() * 360;
});
```

### Data Validation

**Range Clamping**:
```c
value: $view.input < 0 ? 0 : $view.input > 100 ? 100 : $view.input;
```

**Null Checking**:
```view
// View-block fragment
caption: $self.model.metadata.title ?? "No title";
hidden: isVoid($self.model.data);
```

**Type Checking**:
```c
$view.isValid = $view.value > 0 && $view.value < 100;
```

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
| Layout pass | `GLW_VIEW_EVAL_LAYOUT` | Time- and size-dependent functions |

### Evaluation Masks

**Combining Flags**:
```c
dynamic_eval = GLW_VIEW_EVAL_PROP | GLW_VIEW_EVAL_EM;
```

**Checking Flags**:
```c
if(dynamic_eval & GLW_VIEW_EVAL_PROP) {
  // Re-evaluate due to property change
}
```

### Performance Optimization

**Static Expressions**:
- Evaluated once each time the widget is created
- Not re-evaluated afterwards

## Error Handling

### Expression Errors

**Division by Zero**:
```c
$view.result = 10 / 0;  // Floating division; infinity on IEEE-754 platforms
```

**Type Mismatch**:
```c
$view.result = "text" * 5;  // void (no error message)
```

**Property Not Found**:
```c
value: $self.model.nonexistent.property;  // Returns void
```

**Invalid Function**:
```c
$view.result = unknownFunction();  // Error: Function not found
```

### Error Recovery

**Null Coalescing**:
```view
// View-block fragment
caption: $self.title ?? "No data";
```

**Conditional Checks**:
```view
// View-block fragment
caption: $self.model.data != void ? $self.model.data.title : "No data";
```

## Best Practices

### Performance

**Use Static Expressions When Possible**:
```c
// Good: Static
width: 100 + 50;

// Avoid if unnecessary: Dynamic
width: $view.constant + 50;  // If $view.constant never changes
```

**Cache Computed Values**:
```view
// View-block fragment
$view.computedWidth = $ui.width * 0.8;
width: $view.computedWidth;
```

### Readability

**Use Parentheses for Clarity**:
```c
// Clear intent
$view.result = ($view.a + $view.b) * ($view.c + $view.d);

// Less clear
$view.result = $view.a + $view.b * $view.c + $view.d;
```

**Break Complex Expressions**:
```view
// View-block fragment
$view.halfWidth = $ui.width / 2;
$view.withPadding = $view.halfWidth - 20;
width: $view.withPadding;

// Avoid: Single complex expression
width: ($ui.width / 2) - 20;
```

**Comment Complex Logic**:
```c
// Array column count based on screen width
childTilesX: $ui.width > 1920 ? 6 :
          $ui.width > 1280 ? 4 :
          3;
```

### Maintainability

**Use Named Properties**:
```c
// Store values on this view
$view.buttonWidth = 100;
$view.buttonHeight = 40;
$view.buttonSpacing = 10;

// Use them in this view
width: $view.buttonWidth;
height: $view.buttonHeight;
spacing: $view.buttonSpacing;
```

**Avoid Magic Numbers**:
```c
// Bad
width: $ui.width * 0.8;

// Good
$view.contentWidthRatio = 0.8;
width: $ui.width * $view.contentWidthRatio;
```

**Consistent Naming**:
```c
// Good: Consistent prefixes
$view.isEnabled
$view.hasData
$view.canSubmit

// Avoid: Inconsistent
$view.enabled
$view.dataExists
$view.submitAllowed
```

## Advanced Techniques

### Expression Composition

**Nested Ternary**:
```c
color: $view.state == "error" ? [1,0,0] :
        $view.state == "warning" ? [1,1,0] :
        $view.state == "success" ? [0,1,0] :
        [0.5,0.5,0.5];
```

**Chained Null Coalescing**:
```c
value: $self.model.primary ?? $self.model.secondary ?? $self.model.tertiary ?? "default";
```

**Complex Conditions**:
```view
// View-block fragment
hidden: !(($self.model.hasData && $self.model.enabled) || $self.model.forceShow);
alpha: ($self.model.focused && $self.model.enabled) ? 1.0 : 0.5;
```

### State Machines

**State-Based Rendering**:
```c
color: $view.state == 0 ? [1,0,0] :
        $view.state == 1 ? [0,1,0] :
        $view.state == 2 ? [0,0,1] :
        [0.5,0.5,0.5];
```

**Transition States**:
```view
widget(displacement, {
  scaling: $self.model.transitioning ? 1 + $self.model.progress * 0.2 : 1;
  widget(image, {
    alpha: $self.model.transitioning ? $self.model.progress : 1.0;
  });
});
```

### Data Transformation

**Mapping Values**:
```c
// Map 0-100 to 0.0-1.0
$view.normalized = $view.value / 100.0;

// Map 0-1 to 0-100
$view.percentage = $view.value * 100;
```

**Clamping**:
```view
$view.clamped = clamp($view.value, $view.min, $view.max);
```

**Wrapping**:
```view
// The divisor must never be 0; an unset (void) property counts as 0,
// so do not use a property as the divisor.
$view.wrapped = $view.value % 360;
```

## Debugging Expressions

### Trace a Property

`trace()` writes a value to the log with a string label.

```view
widget(label, {
  caption: $self.title;
  trace("label", $self.title);
});
```

### Debug Output

```view
widget(label, {
  debug: true;
  caption: $self.title;
});
```

`debug: true` enables property-subscription debug logging.

### Common Issues

**Property Not Updating**:
- Check property path is correct
- Verify property is actually changing


**Unexpected Value**:
- Check operator precedence
- Verify type conversions
- Use `trace()` to log a property value

**Performance Issues**:
- Use static expressions where possible
- Check for unnecessary re-evaluations

## Selected Built-in Expression Functions

This section documents selected built-in functions in the GLW expression system; it is not a complete function inventory.

### iir() - Infinite Impulse Response Filter

**Purpose**: Creates smooth transitions and animations by applying a low-pass filter to value changes

**Syntax**:
```c
iir(value, speed)
iir(value, speed, springMode)
```

**Parameters**:
- **`value`** (float|int|string|void): The target value to transition to
  - Numeric values: Smoothly interpolated
  - String/void: Treated as 0
- **`speed`** (float): Transition speed factor (higher = slower transition)
  - Values such as 1-16 are starting points; tune for your view
  - Lower values = faster transitions
  - Higher values = slower, smoother transitions
  - Numeric literals are lexed as floats; a property with integer type is rejected
- **`springMode`** (boolean, optional): Spring behavior mode
  - `false` (default): Normal smooth transition
  - `true`: Spring mode - instantly jumps up, smoothly falls down

**Returns**: Float - The current interpolated value

**Behavior**:
- Applies exponential smoothing to value changes
- Creates natural-feeling animations without explicit keyframes
- Automatically triggers re-evaluation on value changes
- On an inactive widget, the target value is copied directly without smoothing
- Maintains state between evaluations in `t_extra_float`

**Technical Details**:
- **Source**: `movian/src/ui/glw/glw_view_eval.c:4167` (`glwf_iir`)
- **Algorithm**: Low-pass filter using `glw_lp()` function
- **Update Rate**: Depends on frame rate and speed parameter
- **Precision**: After each smoothing step the value is compared at 0.001 resolution (`value * 1000` truncated to an integer). If the step did not change it, the value snaps to the target and layout re-evaluation stops.

**Illustrative Examples**:

**Smooth Fade In/Out**:
```view
alpha: iir($view.visible, 8);
// Smoothly fades between 0 and 1 when $view.visible changes
```

**Loading Indicator**:
```view
widget(loader, {
  hidden: iir($nav.currentpage.model.loading, 8) < 0.001;
  alpha: iir($nav.currentpage.model.loading, 8);
  source: "loading.view";
});
// Smooth fade-out when loading completes
```

**Focus Highlight**:
```view
color: iir(isFocused(), 4);
// Smooth color transition on focus change
```

**Volume Bar Animation**:
```view
alpha: iir(changed($core.audio.mastervolume, 2.0, true), 7.0);
// Fade in when volume changes, fade out after 2 seconds
```

**Spring Mode Example**:
```view
// View-block fragment
alpha: iir($view.triggered, 10.0, true);
// Jumps upward immediately and smooths downward
```

**Performance Notes**:
- Triggers layout re-evaluation when value changes significantly

**Illustrative Speed Settings**: These ranges are tuning suggestions, not measured or universal recommendations.
- **1-4**: Faster transitions (for example, button press feedback)
- **4-8**: Medium transitions (for example, focus changes)
- **8-16**: Slower transitions (for example, loading indicators)
- **16+**: Slower still (for example, background effects)

### select() - Conditional Value Selection

**Purpose**: Ternary conditional operator - returns one of two values based on a condition

**Syntax**:
```c
select(condition, valueIfTrue, valueIfFalse)
```

**Parameters**:
- **`condition`** (any): Expression evaluated as boolean
  - Truthy: non-zero numbers, non-empty strings, `true`
  - Falsy: 0, empty string, `void`, `false`
- **`valueIfTrue`** (any): Value returned when condition is true
- **`valueIfFalse`** (any): Value returned when condition is false

**Returns**: The selected value (type depends on chosen branch)

**Behavior**:
- Evaluates condition first
- Returns second argument if condition is truthy
- Returns third argument if condition is falsy
- All three arguments are evaluated before the call; `select()` only chooses which result to return

**Technical Details**:
- **Source**: `movian/src/ui/glw/glw_view_eval.c:5421` (`glwf_select`)
- **Equivalent**: Returns the same selected result as `condition ? true_val : false_val`, but eagerly evaluates all arguments
- **Type Safety**: Return type can differ between branches

**Illustrative Examples**:

**Conditional Visibility**:
```view
hidden: select($view.hasContent, false, true);
// Show widget only when content exists
```

**Adaptive Opacity**:
```view
alpha: select($view.enabled, 1.0, 0.3);
// Full opacity when enabled, dimmed when disabled
```

**Conditional Colors**:
```view
color: select(isFocused(), 1.0, 0.6);
// Bright when focused, dimmed otherwise
```

**Orientation-Specific Layouts (defined by the flat skin)**:
```view
source: select($ui.orientation == "landscape",
  "playdecks/landscape/tracks.view",
  "playdecks/portrait/tracks.view"
);
```

**Input Method Adaptation**:
```view
clickable: select($ui.pointerVisible, true, false);
// Only clickable with mouse/pointer
```

**Nested select() for Multiple Conditions**:
```view
color: select($view.state == "error", [1,0,0],
       select($view.state == "warning", [1,1,0],
       select($view.state == "success", [0,1,0],
       [0.5,0.5,0.5])));
// Red for error, yellow for warning, green for success, gray otherwise
```

**Touch Target Sizing**:
```view
width: select($ui.touch, 3em, 2em);
height: select($ui.touch, 3em, 2em);
// Larger touch targets on touch devices
```

**Conditional Content**:
```view
caption: select($view.count > 0,
  fmt("%d items", $view.count),
  "No items"
);
```

**Performance Notes**:
- All arguments are evaluated, including the unselected branch
- Do not use `select()` to avoid evaluating an expensive or invalid branch

**Best Practices**:
- Use for simple binary choices
- For multiple conditions, consider nested `select()` or state-based logic
- Combine with `isVoid()` for null checking: `select(isVoid($view.value), "default", $view.value)`

### isNavFocused() - Navigation Focus Detection

**Purpose**: Detects if the current widget has keyboard/navigation focus

**Syntax**:
```c
isNavFocused()
```

**Parameters**: None

**Returns**: Integer (0 or 1)
- `1` (true): Widget has navigation focus AND keyboard mode is active
- `0` (false): Widget does not have focus OR keyboard mode is inactive

**Behavior**:
- Checks if widget is in the focus path
- Requires keyboard navigation mode to be active
- Automatically triggers re-evaluation on focus changes
- Sets `GLW_VIEW_EVAL_FHP_CHANGE` flag for dynamic updates

**Technical Details**:
- **Source**: `movian/src/ui/glw/glw_view_eval.c:5006` (`glwf_isFocused`)
- **Alias**: `isFocused()` - same implementation
- **Focus Check**: Uses `glw_is_focused(ec->w)` internal function
- **Keyboard Mode**: Checks `ec->w->glw_root->gr_keyboard_mode`

**Difference from isHovered()**:
- `isNavFocused()`: Keyboard/gamepad navigation focus
- `isHovered()`: Mouse pointer hover state
- Both can be true simultaneously on hybrid input devices

**Illustrative Examples**:

**Focus Highlight**:
```view
alpha: 0.1 * isHovered() + 0.2 * isNavFocused();
// Subtle hover, stronger focus highlight
```

**Text Color on Focus**:
```view
style(NavSelectedText, {
  color: select(isNavFocused(), 1, 0.8);
});
// Full brightness when focused, slightly dimmed otherwise
```

**Smooth Focus Transitions**:
```view
alpha: 0.1 * isHovered() + 0.2 * iir(isNavFocused(), 4, true);
// Smooth transition with IIR filter
```

**Border Visibility**:
```view
widget(border, {
  color: $ui.color1;
  alpha: iir(isNavFocused() + isHovered(), 4);
});
// Border appears on focus or hover
```

**Icon Color Inversion**:
```view
widget(icon, {
  source: "skin://icons/ic_search_48px.svg";
  color: select(isNavFocused(), 0, 1);
});
// Inverted color when focused
```

**Backdrop Brightness**:
```view
style(GridBackdrop, {
  color: 0.8 + iir(isNavFocused() + isHovered(), 4) * 0.4;
});
// Brighter backdrop on focus/hover
```

**Combined with Hover**:
```view
alpha: select(isHovered() || isNavFocused(), 1, 0.5);
// Full opacity on either hover or focus
```

**Button State**:
```view
widget(quad, {
  alpha: iir(0.3 + 0.3 * (isNavFocused() || isPressed()), 4) + isHovered();
});
// Complex interactive state combining focus, press, and hover
```

**Performance Notes**:

- Automatically subscribes to focus change events
- Only re-evaluates when focus path changes

**Best Practices**:
- Combine with `iir()` for smooth focus transitions
- Use with `isHovered()` for comprehensive interactive feedback
- Apply to interactive elements (buttons, list items, inputs)
- Ensure sufficient visual distinction for accessibility

### isHovered() - Mouse Hover Detection

**Purpose**: Detects if the mouse pointer is currently hovering over the widget

**Syntax**:
```c
isHovered()
```

**Parameters**: None

**Returns**: Integer (0 or 1)
- `1` (true): Mouse pointer is over the widget
- `0` (false): Mouse pointer is not over the widget

**Behavior**:
- Checks current hover state of the widget
- Automatically triggers re-evaluation on hover changes
- Sets `GLW_VIEW_EVAL_FHP_CHANGE` flag for dynamic updates
- Only relevant when pointer/mouse input is active

**Technical Details**:
- **Source**: `movian/src/ui/glw/glw_view_eval.c:5024` (`glwf_isHovered`)
- **Hover Check**: Uses `glw_is_hovered(ec->w)` internal function
- **Input Method**: Requires pointer device (mouse, touchpad)

**Difference from isNavFocused()**:
- `isHovered()`: Pointer position-based
- `isNavFocused()`: Keyboard/gamepad navigation-based
- Can be used together for hybrid input support

**Illustrative Examples**:

**Hover Highlight**:
```view
alphaSelf: iir(isFocused() * 1, 8) + isHovered() * 0.1;
// Strong focus highlight, subtle hover effect
```

**Combined Interactive State**:
```view
alpha: 0.1 * isHovered() + 0.2 * isNavFocused();
// Different intensities for hover vs focus
```

**Button Feedback**:
```view
alpha: select(isHovered() || isFocused(), 1, 0.5);
// Full opacity on hover or focus
```

**Clickable Indication**:
```view
widget(container_x, {
  clickable: $ui.pointerVisible;
  alpha: iir(0.3 + 0.3 * (isFocused() || isPressed()), 4) + isHovered();
});
// Visual feedback for clickable state
```

**Smooth Hover Transitions**:
```view
color: iir(0.6 + (isFocused() || isPressed() || isHovered()), 4);
// Smooth color transition on any interaction
```

**Border on Hover**:
```view
widget(border, {
  alpha: iir(isFocused() || isHovered(), 4) + 0.1;
});
// Border appears on hover or focus
```

**Conditional Rendering**:
```view
alpha: 0.2 + 0.8 * ($ui.pointerVisible && isHovered());
// Dim the view when the pointer is not hovering
```

**Adaptive UI Elements**:
```view
$ui.showTopIcons = $ui.pointerVisible || $ui.touch;
// Show icons when pointer is active or touch interface
```

**Performance Notes**:

- Automatically subscribes to hover change events
- Only relevant when pointer input is available

**Best Practices**:
- Combine with `isNavFocused()` for comprehensive input support
- Use `iir()` for smooth hover transitions
- Check `$ui.pointerVisible` to adapt UI for pointer availability
- Provide alternative feedback for non-pointer input methods

**Input Method Considerations**:
```view
// Adapt for different input methods
widget(container_z, {
  focusable: true;
  // Larger touch targets
  width: select($ui.touch, 3em, 2em);
  
  // Hover only with pointer
  alpha: select($ui.pointerVisible,
    0.5 + isHovered() * 0.5,
    select(isNavFocused(), 1, 0.5)
  );
});
```

## Expression Function Patterns

### Smooth Interactive Feedback

Combine multiple functions for polished UI interactions:

```view
widget(container_x, {
  focusable: true;
  
  // Smooth multi-state feedback
  alpha: iir(
    0.3 +                           // Base opacity
    0.2 * isHovered() +             // Hover boost
    0.3 * isNavFocused() +          // Focus boost
    0.2 * isPressed(),              // Press boost
    4                               // Smooth transition
  );
  
  // Color on a child label
  widget(label, {
    color: select(isNavFocused(),
      $ui.color1,                   // Focused color
      select(isHovered(),
        $ui.color2,                 // Hovered color
        $ui.color3                  // Default color
      )
    );
    caption: "Example";
  });
});
```

### Adaptive Layouts

Respond to device capabilities and orientation. The example paths below are placeholders for files in your own skin:

```view
widget(loader, {
  source: select($ui.orientation == "landscape",
    select($ui.width > 1920,
      "layouts/landscape-4k.view",
      "layouts/landscape-hd.view"
    ),
    select($ui.touch,
      "layouts/portrait-touch.view",
      "layouts/portrait-keyboard.view"
    )
  );
});
```

### Conditional Animations

Animate only when appropriate:

```view
widget(displacement, {
  translation: [
    iir(select(isVisible(), 0, 100), 6),
    0,
    0
  ];
  widget(container_y, {
    // Visible while the page is loading
    alpha: iir($nav.currentpage.model.loading, 8);
  });
});
```

### State-Based Styling

Create complex state-dependent styles:

```view
widget(quad, {
  color: select($view.error, [1, 0, 0],
       select($view.warning, [1, 1, 0],
       select($view.success, [0, 1, 0],
         [0.5, 0.5, 0.5])));
  
  alpha: iir(
    select($view.error || $view.warning, 1.0, 0.5) *
    (0.7 + 0.3 * isNavFocused()),
    8
  );
});
```

## Accuracy Status

**Partly verified against Movian 6 revision `08cbfc5fd`**; this page is not a complete guarantee that every expression is valid or supported.  
**Source Files**:
- `glw_view_parser.c` - Expression parsing and RPN conversion
- `glw_view_eval.c` - Expression evaluation engine and built-in functions
  - `glwf_iir` (line 4167) - IIR filter implementation
  - `glwf_select` (line 5421) - Conditional selection
  - `glwf_isFocused` (line 5006) - Focus detection (isNavFocused alias)
  - `glwf_isHovered` (line 5024) - Hover detection
**Version**: Movian 6, revision `08cbfc5fd`

## See Also

- [Syntax Reference](syntax-reference.md) - Complete syntax guide
- [Attributes Reference](attributes-reference.md) - All widget attributes
- [Elements Reference](elements-reference.md) - Widget types
- [Global Configuration](../theming/global-configuration.md) - System variables and integration
- [Macro Reference](../theming/macro-reference.md) - Reusable UI macros
- [Source Analysis](../source-analysis/glw_view_eval.c.md) - Technical details
