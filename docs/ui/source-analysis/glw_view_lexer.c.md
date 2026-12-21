# GLW View Lexer Analysis (glw_view_lexer.c)

> **Scope:** historical source notes, not a declaration or source-code listing for current Movian. Names, structures, counts and line numbers below may differ. For a current claim, cite the corresponding source at the exact runtime revision.

**File**: `movian/src/ui/glw/glw_view_lexer.c`  
**Purpose**: Lexical analyzer for GLW view files, converts source text into tokens  
**Lines**: ~400 lines  
**Last Analyzed**: 2024-11-06

## Overview

The GLW view lexer is the first stage of the view file processing pipeline. It converts raw source text into a stream of tokens that can be processed by the parser. The lexer handles all GLW view file syntax including strings, numbers, operators, keywords, and comments.

## Token Types and Syntax

### Single Character Tokens
*Historical implementation sketch omitted; consult the actual C source at your revision.*

### Multi-Character Operators
The lexer recognizes several multi-character operators:

*Historical implementation sketch omitted; consult the actual C source at your revision.*

### Complete Operator Set

| Operator | Token Type | Description |
|----------|------------|-------------|
| `=` | `TOKEN_ASSIGNMENT` | Standard assignment |
| `?=` | `TOKEN_COND_ASSIGNMENT` | Conditional assignment |
| `<-` | `TOKEN_LINK_ASSIGNMENT` | Property linking |
| `:=` | `TOKEN_REF_ASSIGNMENT` | Reference assignment |
| `_=_` | `TOKEN_DEBUG_ASSIGNMENT` | Debug assignment |
| `==` | `TOKEN_EQ` | Equality |
| `!=` | `TOKEN_NEQ` | Inequality |
| `<` | `TOKEN_LT` | Less than |
| `>` | `TOKEN_GT` | Greater than |
| `&&` | `TOKEN_BOOLEAN_AND` | Logical AND |
| `\|\|` | `TOKEN_BOOLEAN_OR` | Logical OR |
| `^^` | `TOKEN_BOOLEAN_XOR` | Logical XOR |
| `!` | `TOKEN_BOOLEAN_NOT` | Logical NOT |
| `??` | `TOKEN_NULL_COALESCE` | Null coalescing |
| `+` | `TOKEN_ADD` | Addition |
| `-` | `TOKEN_SUB` | Subtraction |
| `*` | `TOKEN_MULTIPLY` | Multiplication |
| `/` | `TOKEN_DIVIDE` | Division |
| `%` | `TOKEN_MODULO` | Modulo |
| `?` | `TOKEN_QUESTIONMARK` | Ternary condition |
| `:` | `TOKEN_COLON` | Ternary separator |

## Literal Values

### Keywords and Constants
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Built-in Constants**:
- `void` → `TOKEN_VOID`
- `true` → `TOKEN_INT` with value 1
- `false` → `TOKEN_INT` with value 0

### String Literals
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**String Types**:
- `"double quoted"` → `TOKEN_RSTRING` with `PROP_STR_UTF8`
- `'single quoted'` → `TOKEN_RSTRING` with `PROP_STR_RICH`

**Escape Sequences**:
- Standard C-style escaping supported
- `\"`, `\'`, `\\`, `\n`, `\t`, etc.
- Processed by `deescape_cstyle()`

### Numeric Literals
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Numeric Formats**:
- Integers: `123`, `-456`
- Floats: `3.14`, `-2.5`, `0.5`
- Optional `f` suffix: `3.14f`
- Negative numbers: `-123`, `-3.14`

### Identifiers
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Identifier Rules**:
- Must start with letter or underscore: `[a-zA-Z_]`
- Can contain letters, digits, underscores: `[a-zA-Z0-9_]*`
- Case sensitive
- Examples: `width`, `myProperty`, `_private`, `item2`

## Comments

### C++ Style Comments
*Historical implementation sketch omitted; consult the actual C source at your revision.*

### C Style Comments
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Comment Types**:
- Line comments: `// comment text`
- Block comments: `/* comment text */`
- Nested block comments: **Not supported**

## Whitespace Handling

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Whitespace Characters**:
- Spaces, tabs, and all ASCII control characters (≤ 32)
- Newlines tracked for line number reporting
- All whitespace ignored except for line counting

## Punctuation and Delimiters

### Structural Tokens
*Historical implementation sketch omitted; consult the actual C source at your revision.*

### Special Tokens
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Usage**:
- `$` - Property reference prefix: `$model.title`
- `&` - Canonical property reference (deprecated): `&property`
- `#` - Hash symbol (context-dependent usage)
- `.` - Property chain separator: `foo.bar.baz`

## Token Structure

### Token Creation
*Historical implementation sketch omitted; consult the actual C source at your revision.*

### Token Data
Each token contains:
- **Type**: Token type enumeration
- **File**: Source file reference
- **Line**: Line number for error reporting
- **Value**: Type-specific data (string, number, etc.)
- **Next**: Linked list pointer

## File Loading Integration

### File Loading Function
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Features**:
- Path resolution with `glw_resolve_path()`
- Thread-safe file loading with optional unlocking
- Error reporting with file context
- Memory management for loaded content

## Error Handling

### Lexical Errors
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Error Types**:
- Unterminated string literals
- Invalid characters
- File loading errors

**Error Context**:
- File name
- Line number
- Descriptive error message

## Character Classification

### Character Type Macros
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Note**: The digit macro includes `-` for negative number handling, but this is only used in specific contexts to avoid conflicts with the subtraction operator.

## Integration Points

### Input Sources
- File system via `fa_load()`
- String buffers for embedded content
- Path resolution system

### Output Targets
- Parser (`glw_view_parser.c`)
- Token stream for processing pipeline

### Dependencies
- File access system (`fileaccess/fileaccess.h`)
- String utilities (`misc/str.h`)
- GLW token management

## Performance Considerations

### Single-Pass Processing
- Lexer processes input in a single forward pass
- No backtracking or lookahead beyond 3 characters
- Efficient character-by-character processing

### Memory Management
- Tokens allocated from GLW memory pool
- String content copied and escaped during tokenization
- Proper cleanup on error conditions

## Accuracy Status

🟢 **Verified**: All information directly from source code analysis  
**Version**: Based on Movian source as of 2024-11-06  
**Completeness**: Complete analysis of all token types and lexical rules

## See Also

- [GLW View Parser Analysis](glw_view_parser.c.md) - Token processing and parsing
- [GLW View Evaluator Analysis](glw_view_eval.c.md) - Expression evaluation
- [GLW Architecture Overview](../glw-architecture.md) - System overview