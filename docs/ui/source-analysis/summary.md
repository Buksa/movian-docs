# GLW View System Source Summary

**Status**: Source-based summary of GLW view processing; selected analyses are linked below.
**Last Updated**: 2024  
**Based on**: movian6 08cbfc5fd

## Overview
This summary is based on movian6 08cbfc5fd; it does not claim that every subsystem has been comprehensively analyzed.

This document consolidates the findings from the complete source code analysis of the GLW (OpenGL Widget) view system. It provides a high-level understanding of how view files are processed from raw text to rendered widgets, covering the entire pipeline from file loading through preprocessing, lexing, parsing, evaluation, and rendering.

## View File Processing Pipeline

```mermaid
graph TB
    A[View File URL] --> B[Loader Widget]
    B --> C[File Loading]
    C --> D[Lexical Analysis]
    D --> E[Preprocessing]
    E --> F[Parsing]
    F --> G[Attribute Resolution]
    G --> H[Expression Evaluation]
    H --> I[Widget Tree]
    I --> J[Layout]
    J --> K[Rendering]
    
    style A fill:#e1f5ff
    style B fill:#fff4e1
    style C fill:#e8f5e9
    style D fill:#f3e5f5
    style E fill:#fce4ec
    style F fill:#e0f2f1
    style G fill:#fff9c4
    style H fill:#f1f8e9
    style I fill:#e8eaf6
    style J fill:#fce4ec
    style K fill:#e1f5ff
```

## Component Overview

### 1. File Loading System

**File**: `glw_view_loader.c`  
**Purpose**: Dynamic view file loading with transitions

**Key Responsibilities**:
- Load view files dynamically at runtime
- Manage transitions between different views
- Handle fallback URLs
- Propagate scope ($args, $self) to loaded views
- Auto-hide when no content is loaded

**Core Widget**: `loader`

**Key Features**:
- Smooth transitions with configurable effects
- Animation assumes 60 fps
- Automatic child lifecycle management
- Scope propagation for data binding

**Usage Example**:
```view
widget(loader, { args: $self.model.data; time: 0.3; effect: blend; source: $self.model.viewUrl; });
```

### 2. Preprocessing System

**File**: `glw_view_preproc.c`  
**Purpose**: Macro expansion and file inclusion

**Key Responsibilities**:
- Define and expand macros
- Include files (#include)
- Import files once (#import)
- Support named and positional macro arguments
- Handle default argument values

**Directives**:
- `#define macroname(args) { body }` - Define macro
- `#include "file.view"` - Include file (multiple times allowed)
- `#import "file.view"` - Import file (once only)

**Macro Features**:
- Named arguments: `Box(name="test", w=100)`
- Positional arguments: `Box("test", 100)`
- Default values: `#define Box(name, w=100) { ... }`
- Nested macro calls
- Recursive expansion

**Usage Example**:
```c
#define Box(name, w=100) { widget(container_x, { id: name; width: w; }); }

Box("myBox");
Box("wideBox", 200);
```

### 3. Lexical Analysis

**File**: `glw_view_lexer.c`  
**Purpose**: Convert text to tokens

**Key Responsibilities**:
- Tokenize view file text
- Recognize keywords, identifiers, operators
- Parse string literals and numbers
- Track file and line information
- Handle comments

**Token Categories**:
- **Structural**: `{`, `}`, `(`, `)`, `[`, `]`, `,`, `;`
- **Operators**: `=`, `?=`, `:=`, `<-`, `_=_`, `??`, `^^`, `!`, `%`, `?`, `+`, `-`, `*`, `/`, `&&`, `||`, `==`, `!=`, `<`, `>`
- **Values**: integers, floats, strings, identifiers
- **Special**: `$` (property references), `#` (preprocessor directives), `:` (attribute assignment)

**Output**: Token chain ready for preprocessing

### 4. Parsing System

**File**: `glw_view_parser.c`  
**Purpose**: Build expression (RPN) trees; widgets are created later when the evaluator runs `widget()`

**Key Responsibilities**:
- Parse view expressions and build RPN trees
- Resolve widget/function names
- Parse attribute assignments
- Handle blocks and expressions

**Widget Definition Syntax**:
```
widget(container_y, {
  spacing: 10;
  widget(label, { caption: "x"; });
});
```

**Supported Constructs**:
- Widget instantiation
- Attribute assignment (`:` / `=`, `?=`, `:=`, `_=_`, `<-`)
- Property references ($variable)
- Nested widgets
- Cloner patterns
- Event handlers

### 5. Attribute System

**File**: `glw_view_attrib.c`  
**Purpose**: Process widget attributes

**Key Responsibilities**:
- Resolve attribute names to attribute IDs
- Validate attribute types
- Convert values to appropriate types
- Handle attribute-specific processing
- Support dynamic attributes

**Attribute Types**:
- **Integer**: width, height, zoffset, etc.
- **Float**: alpha, blur, saturation, etc.
- **String**: id, source, caption, etc.
- **Enum**: align, effect
- **Color**: color, color1, color2, bgcolor, etc.
- **Expression**: Evaluated dynamically
- **Property**: Property bindings

**Attribute Resolution**:
```
"width" → set_int → glw_set_width() → w->glw_req_size_x
```

### 6. Expression Evaluation

**File**: `glw_view_eval.c`  
**Purpose**: Evaluate expressions and bindings

**Key Responsibilities**:
- Evaluate mathematical expressions
- Resolve property references
- Handle function calls
- Manage property subscriptions
- Update bindings dynamically

**Expression Types**:
- **Arithmetic**: `$self.model.width * 2 + 10`
- **Logical**: `$view.enabled && $view.visible`
- **Comparison**: `$view.count > 0`
- **Ternary**: `$self.enabled ? value1 : value2`
- **Function calls**: `translate($self.type, "Other", "video", "Video")`
- **Property access**: `$self.model.metadata.title`

**Evaluation Modes**:
**Static**: Evaluated once when the view is instantiated, not at parse time.
- **Dynamic**: Re-evaluated when properties change
- **RPN**: Reverse Polish Notation for efficiency

### 7. Support Utilities

**File**: `glw_view_support.c`  
**Purpose**: Token manipulation utilities

**Key Responsibilities**:
- Allocate/free tokens
- Copy/clone tokens and chains
- Convert tokens to strings (debugging)
- Print token trees
- Error reporting
- Property name conversion

**Core Functions**:
- `glw_view_token_alloc()` - Allocate token
- `glw_view_token_free()` - Free token
- `glw_view_token_copy()` - Copy single token
- `glw_view_clone_chain()` - Deep copy token chain
- `glw_view_free_chain()` - Free token chain
- `token2name()` - Token to string
- `glw_view_print_tree()` - Debug print
- `glw_view_seterr()` - Error reporting

## Complete Processing Flow

### Step-by-Step Execution

1. **View File Request**
   ```
   User/Code → loader.source = "views/content.view"
   ```

2. **File Loading** (`glw_view_loader.c`)
   ```
   set_source() → glw_view_create() → gcv_load()
   ```
   - Resolves file path
   - Reads file content
   - Creates initial token stream

3. **Lexical Analysis** (`glw_view_lexer.c`)
   ```
   File Content → Tokenizer → Token Chain
   ```
   - Converts text to tokens
   - Tracks line numbers
   - Handles string escaping

4. **Preprocessing** (`glw_view_preproc.c`)
   ```
   Token Chain → Preprocessor → Expanded Token Chain
   ```
   - Expands macros
   - Includes files
   - Imports definitions

5. **Parsing** (`glw_view_parser.c`)
    ```
    Expanded Tokens → Parser → Expression (RPN) Trees
    ```
    - Parses blocks and expressions
    - Resolves names and attributes
    - Widget instances are created later by the evaluator's `widget()` function

6. **Attribute Resolution** (`glw_view_attrib.c`)
   ```
   Attribute Names → Resolver → Attribute IDs + Values
   ```
   - Maps names to IDs
   - Validates types
   - Converts values

7. **Expression Evaluation** (`glw_view_eval.c`)
   ```
   Expressions → Evaluator → Values + Subscriptions
   ```
   - Evaluates expressions
   - Creates property bindings
   - Sets up subscriptions

8. **Widget Instantiation**
   ```
   Widget Tree → GLW System → Live Widgets
   ```
   - Calls widget constructors
   - Initializes state
   - Adds to parent

9. **Layout** (various widget files)
   ```
   Widget Tree → Layout Engine → Positioned Widgets
   ```
   - Calculates sizes
   - Positions children
   - Handles constraints

10. **Rendering** (`glw_renderer.c`)
    ```
    Positioned Widgets → Renderer → Screen Output
    ```
    - Renders widgets
    - Applies effects
    - Handles transitions

## Data Structures

### Token Structure

```c
typedef struct token {
  token_type_t type;        // Token type
  struct token *next;       // Next token in chain
  struct token *child;      // Child token chain
  
  rstr_t *file;            // Source file
  int line;                // Line number
  
  union {
    const struct token_attrib *t_attrib;
    struct glw_prop_sub *t_propsubr;
    int t_prop_name_id;
  };
// Value storage is a separate union in token_t.
} token_t;
```

### Widget Structure

```c
typedef struct glw {
  const glw_class_t *glw_class; // Widget class
  glw_t *glw_parent;            // Parent widget

  struct glw_queue glw_childs;  // Children
  TAILQ_ENTRY(glw) glw_parent_link;
  
  glw_scope_t *glw_scope;   // Variable scope
  
  float glw_alpha;          // Alpha value
  int glw_flags;            // Flags
  
  // ... widget-specific data
} glw_t;
```

### Scope Structure

```c
typedef struct glw_scope {
  int gs_refcount;
  int gs_num_roots;
  struct backend *gs_backend;
  struct event *gs_event;
  prop_root_t gs_roots[GLW_ROOT_static];
} glw_scope_t;
```

**Scope Roots**:
- `GLW_ROOT_SELF` - `$self`
- `GLW_ROOT_PARENT` - `$parent` (inside `cloner()`, this is the `$self` of the view that declared the cloner)
- `GLW_ROOT_VIEW` - `$view`
- `GLW_ROOT_ARGS` - `$args`
- `GLW_ROOT_CLONE` - `$clone`
- `GLW_ROOT_CORE` - `$core`
- `GLW_ROOT_PARENTVIEW` - `$parentview`
- Inside `cloner()`, `$parent` is the `$self` of the view that declared the cloner, not the parent widget or list.

## Key Concepts

### Property Binding

**Concept**: Link widget attributes to property values

**Mechanism**:
1. Parse property reference: `$self.model.metadata.title`
2. Resolve property path
3. Create subscription
4. Update attribute when property changes

**Example**:
```
widget(label, { caption: $self.model.metadata.title; });
```

**Flow**:
```
Property Change → Subscription Callback → Attribute Update → Widget Refresh
```

### Macro Expansion

**Concept**: Reusable view fragments with parameters

**Mechanism**:
1. Define macro with parameters
2. Parse macro body
3. On invocation, bind arguments
4. Clone and expand body
5. Insert into token stream

**Example**:
```
#define Card(title, icon) {
  widget(container_y, {
    widget(image, { source: icon; });
    widget(label, { caption: title; });
  });
}

widget(container_y, {
  Card("My Title", "icon.png");
});
```

**Expansion**:
```
widget(container_y, {
  widget(image, { source: "icon.png"; });
  widget(label, { caption: "My Title"; });
});
```

### Dynamic Loading

**Concept**: Load views at runtime based on data

**Mechanism**:
1. Loader widget monitors source property
2. When source changes, load new view
3. Transition out old view
4. Transition in new view
5. Destroy old view when hidden

**Example**:
```view
widget(loader, { args: $self.model.data; source: $self.model.viewUrl; });
```

**Flow**:
```
Property Change → Load View → Parse → Create Widgets → Transition → Display
```

### Scope Propagation

**Concept**: Pass data context to child views

**Mechanism**:
1. Parent creates scope with $args
2. Loader passes scope to loaded view
3. View accesses $args.property
4. Changes propagate through bindings

**Example**:
```view
// Parent:
widget(loader, { args: $self; source: "item.view"; });

// item.view:
widget(label, { caption: $args.title; });
```

## Performance Considerations

### Memory Management

- **Token Pool**: Fast allocation/deallocation
- **Reference Counting**: Shared strings and properties
- **Scope Retention**: Scopes retained for widget lifetime
- **Chain Cloning**: Can be expensive for large macros

### Subscription Management

- **Lazy Evaluation**: Expressions evaluated only when needed
- **Suspension**: Outgoing children of loaders/containers stop receiving updates
- **Cleanup**: Subscriptions released when widgets destroyed

### Rendering Optimization

- Frames are skipped when nothing changed; clipped geometry is cached

### Preprocessing Optimization

- **Import vs Include**: Use #import for shared definitions
- **Macro Complexity**: Keep macros simple to reduce expansion cost
- **File Organization**: Structure files to minimize includes

## Common Patterns

### Conditional Rendering

```view
widget(container_y, { alpha: $self.enabled ? 1.0 : 0.3; widget(label, { caption: $self.title; }); });
```

### List Rendering

```
widget(list_y, {
  cloner($self.model.nodes, container_x, {
    height: 2em;
    widget(label, { caption: $self.metadata.title; });
  });
});
```

### Reusable Components

```
#define ListItem(title, subtitle) {
  widget(container_x, {
    widget(container_y, {
      widget(label, { caption: title; });
      widget(label, { caption: subtitle; });
    });
  });
}

widget(container_y, {
  ListItem("Title", "Subtitle");
});
```

### Dynamic Content

```
widget(loader, { args: $self.model.contentData; time: 0.3; source: $self.model.contentView; });
```

### Event Handling

```
widget(container_x, {
  focusable: true;
  onEvent(activate, navOpen($self.url));
  widget(label, { caption: $self.title; });
});
```

## Error Handling

### Lexer Errors

- Unterminated strings
- Invalid characters
- No dedicated malformed-number error is reported by the lexer

### Preprocessor Errors

- Invalid macro syntax
- Missing files
- Circular `#include` is not detected; use `#import`
- Argument count mismatch

### Parser Errors

- Unexpected tokens
- Unmatched braces
- Malformed expressions

### Runtime Errors
- Unknown widget classes are reported by the evaluator (`widget: No such widget: …`)

- Type mismatches
- Integer `x % 0` is not checked; avoid it
- Invalid function calls

### Error Reporting

All errors include:
- File name
- Line number
- Error description
- Context information

**Example**:
```
Error views/main.view:42: Unexpected '}'
```

## Debugging Techniques

### Token Tree Printing

```c
glw_view_print_tree(token_chain, 0);
```

**Output**:
```
<start> 0x12345678 (main.view:1)
    container_x 0x12345679 (main.view:2)
        width: 0x1234567a (main.view:3)
        = 0x1234567b (main.view:3)
        100 0x1234567c (main.view:3)
```

### Debug Logging

Enable GLW debug flag:
```
widget(loader, { id: "main"; debug: true; source: "content.view"; });
```

**Output**:
```
main: Loader loading …
```

### Property Inspection

Enable `debug: true;` on the widget to log its property subscriptions. `_=_` does not log ordinary attribute value changes.

### View File Validation

Check syntax before loading:
1. Verify braces match
2. Check attribute names
3. Validate expressions
4. Test with simple data

## Best Practices

### File Organization

```
views/
  ├── common/
  │   ├── macros.view      # Macro definitions
  │   ├── header.view      # Common header
  │   └── footer.view      # Common footer
  ├── pages/
  │   ├── home.view        # Home page
  │   ├── settings.view    # Settings page
  │   └── about.view       # About page
  └── components/
      ├── button.view      # Button component
      └── list-item.view   # List item component
```

### Macro Design

- Keep macros simple and focused
- Use descriptive parameter names
- Provide sensible defaults
- Document macro purpose
- Avoid deep nesting

### Property Binding

- Use specific property paths
- Avoid complex expressions in bindings
- Clipped geometry is cached
- Use conditional rendering wisely

### Performance

- Minimize file includes
- Use #import for shared code
- Keep widget trees shallow
- Avoid unnecessary subscriptions
- Use autohide for conditional content

### Maintainability

- Use consistent naming conventions
- Comment complex logic
- Organize files logically
- Keep view files focused
- Reuse components via macros

## Integration Points

### Plugin System

Plugins can:
- Create pages with custom views
- Provide view URLs dynamically
- Pass data via $args
- Handle events from views

**Example**:
```javascript
page.appendItem("", "separator", {
  title: "My Item",
  viewUrl: Plugin.path + "views/item.view"
});
```

### Property System

Views bind to properties:
- `$self.*`: Current page or cloned item
- `$core.*` / `$global.*`: Global property tree

**Example**:
```
widget(label, { caption: $self.model.metadata.title; });
widget(label, { caption: $core.app.version; });
```

### Event System

Views can:
- Handle user events (activate, cancel, etc.)
- Fire navigation events
- Trigger plugin actions

**Example**:
```
widget(container_x, {
  focusable: true;
  onEvent(activate, navOpen($self.url));
});
```

### Theme System

Views can share values via `#define` and `style()` in a skin's `theme.view`; there is no theme object with `$ui.color.*` properties.

**Example**:
```view
widget(label, { color: [0.9, 0.9, 0.9]; });
```

## Related Documentation

### Source Analysis

- [glw_view_loader.c.md](glw_view_loader.c.md) - File loading and transitions
- [glw_view_preproc.c.md](glw_view_preproc.c.md) - Preprocessing and macros
- [glw_view_support.c.md](glw_view_support.c.md) - Token utilities
- [glw_view_lexer.c.md](glw_view_lexer.c.md) - Lexical analysis
- [glw_view_parser.c.md](glw_view_parser.c.md) - Parsing
- [glw_view_attrib.c.md](glw_view_attrib.c.md) - Attribute processing
- [glw_view_eval.c.md](glw_view_eval.c.md) - Expression evaluation

### Architecture

- [../glw-architecture.md](../glw-architecture.md) - GLW system overview
- [../rendering-pipeline.md](../rendering-pipeline.md) - Rendering process

### Guides

- [../../plugins/api/core-api.md](../../plugins/api/core-api.md) - Plugin API
- [../../reference/glossary.md](../../reference/glossary.md) - Technical terms

## Conclusion

The GLW view system is a sophisticated framework for creating dynamic, data-driven user interfaces. Understanding the complete pipeline from file loading through preprocessing, parsing, and evaluation is essential for:

- Creating efficient view files
- Debugging view issues
- Extending the view system
- Optimizing performance
- Building reusable components

This analysis provides the foundation for working effectively with Movian's view system, whether you're creating plugins, customizing themes, or contributing to the core system.

## Version History

- **2024**: Complete source analysis of view system
  - Loader system documented
  - Preprocessing system documented
  - Support utilities documented
  - Complete pipeline documented

## See Also

- [Movian GitHub Repository](https://github.com/Buksa/movian/tree/movian6)
- [GLW Source Code](https://github.com/Buksa/movian/tree/movian6/src/ui/glw)
- [View File Examples](https://github.com/Buksa/movian/tree/movian6/glwskins)
