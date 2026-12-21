# GLW View Preprocessor Source Code Analysis

> **Scope:** historical source notes, not a declaration or source-code listing for current Movian. Names, structures, counts and line numbers below may differ. For a current claim, cite the corresponding source at the exact runtime revision.

**File**: `movian/src/ui/glw/glw_view_preproc.c`  
**Purpose**: View file preprocessing with macros, includes, and imports  

## Overview

The `glw_view_preproc.c` file implements a C-style preprocessor for GLW view files. It provides macro definitions, file inclusion, and import mechanisms that allow for code reuse and modular view file organization. The preprocessor runs before the parser, transforming the token stream to expand macros and include external files.

## Architecture

### Core Data Structures

#### macro_t

Represents a macro definition:

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Key Fields**:
- **body**: The token chain representing the macro's body
- **rname**: The macro name (as a reference-counted string)
- **args**: Queue of macro arguments with their names and default values

#### macro_arg_t

Represents a macro argument:

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Key Fields**:
- **first/last**: Pointers to the first and last tokens of the argument value in a macro invocation
- **rname**: The argument name
- **ma_def**: Default value token chain (NULL if no default)

#### import_t

Tracks imported files to prevent duplicate imports:

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Purpose**: Maintains a list of already-imported files to ensure each file is imported only once per preprocessing session.

### List Structures

*Historical implementation sketch omitted; consult the actual C source at your revision.*

## Key Functions

### Main Preprocessing

#### glw_view_preproc()

**Source**: Lines 467-487

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Purpose**: Entry point for preprocessing a token chain

**Behavior**:
1. Initializes macro and import lists
2. Calls `glw_view_preproc0()` to perform actual preprocessing
3. Cleans up all macros and imports after preprocessing
4. Returns 0 on success, -1 on error

**Parameters**:
- **gr**: GLW root context
- **p**: Token chain to preprocess (must start with TOKEN_START)
- **ei**: Error information structure
- **may_unlock**: Whether the function may unlock the GLW lock

#### glw_view_preproc0()

**Source**: Lines 72-465

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Purpose**: Core preprocessing logic

**Main Loop Structure**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Processing Order**:
1. Macro invocations (identifier followed by parenthesis)
2. Preprocessor directives (starting with `#`)
3. Regular tokens (passed through unchanged)

## Preprocessor Directives

### #include Directive

**Source**: Lines 283-295

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Syntax**: `#include "filename.view"`

**Behavior**:
1. Expects a string token with the filename
2. Loads the file using `glw_view_load1()`
3. Inserts the loaded token chain at the current position
4. Continues preprocessing (included file is also preprocessed)

**Use Case**: Include common view fragments multiple times

**Example**:
*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

**Key Difference from #import**: Files can be included multiple times

### #import Directive

**Source**: Lines 302-327

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Syntax**: `#import "filename.view"`

**Behavior**:
1. Checks if file has already been imported
2. If not imported:
   - Adds to import list
   - Loads and inserts the file
3. If already imported:
   - Skips loading (no-op)

**Use Case**: Import macro definitions or common code once

**Example**:
*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

**Key Difference from #include**: Files are imported only once per preprocessing session

### #define Directive

**Source**: Lines 334-456

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Syntax**: `#define macroname(arg1, arg2, ...) { body }`

**Components**:

1. **Macro Name**: Identifier following `#define`
2. **Argument List**: Comma-separated identifiers in parentheses
3. **Macro Body**: Token sequence enclosed in braces

#### Argument Parsing

**Source**: Lines 348-407

**Simple Arguments**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Default Arguments**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Rules**:
- Default arguments must come after non-default arguments
- Default values can contain parentheses (depth tracking)
- Default values end at comma or closing parenthesis

**Example**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

#### Body Parsing

**Source**: Lines 413-456

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Behavior**:
1. Expects opening brace `{`
2. Tracks brace balance to handle nested blocks
3. Marks identifiers that match argument names (stores pointer in `t->tmp`)
4. Stores body as token chain
5. Ends at matching closing brace `}`

## Macro Invocation

### Detection

**Source**: Lines 82-86

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Trigger**: Identifier followed by left parenthesis that matches a defined macro name

### Argument Binding

#### Named Arguments

**Source**: Lines 94-143

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Syntax**: `macroname(arg1=value1, arg2=value2)`

**Behavior**:
- Arguments can be in any order
- Unspecified arguments use default values
- Mixing named and positional arguments is not supported

**Example**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

#### Positional Arguments

**Source**: Lines 147-195

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Syntax**: `macroname(value1, value2, value3)`

**Behavior**:
- Arguments matched in order
- Extra arguments cause error
- Missing arguments use default values or remain NULL

**Example**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

### Expansion

**Source**: Lines 203-241

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Process**:
1. Iterate through macro body tokens
2. For each token:
   - If it's an argument reference (`a->tmp != NULL`):
     - Use provided value if available
     - Use default value if no value provided
     - Error if no value and no default
   - Otherwise:
     - Copy token as-is
3. Insert expanded tokens into token stream
4. Free original invocation tokens
5. Continue preprocessing (expanded tokens are processed)

**Special Case**: Argument references followed by `TOKEN_ASSIGNMENT` are not expanded (allows `arg=value` syntax in macro body)

## Macro Management

### macro_add_arg()

**Source**: Lines 62-68

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Purpose**: Add an argument to a macro definition

**Returns**: Pointer to the new macro argument

### macro_destroy()

**Source**: Lines 44-58

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Purpose**: Free all resources associated with a macro

**Cleanup**:
- Frees all macro arguments and their default values
- Frees macro body token chain
- Releases macro name string
- Removes from macro list

## Token Manipulation

### consumetoken() Macro

**Source**: Line 70

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Purpose**: Remove current token from chain and advance

**Behavior**:
1. Asserts that `p` (previous) is not the same as `t` (current)
2. Links previous token to next token (bypassing current)
3. Frees current token
4. Advances `t` to next token

**Usage**: Used throughout preprocessing to remove processed tokens

## Error Handling

### Error Reporting

All errors use `glw_view_seterr()` to report issues:

*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Common Errors**:

1. **Invalid filename after include/import**:
   ```c
   #include 123  // Error: not a string
   ```

2. **Invalid macro name**:
   ```c
   #define 123() { }  // Error: not an identifier
   ```

3. **Expected '(' after macro name**:
   ```c
   #define widget { }  // Error: missing argument list
   ```

4. **Expected macro argument**:
   ```c
   #define widget(123) { }  // Error: not an identifier
   ```

5. **Non default arg after default arg**:
   ```c
   #define widget(a=1, b) { }  // Error: b has no default
   ```

6. **Expected '{' after macro header**:
   ```c
   #define widget() body  // Error: missing braces
   ```

7. **Unexpected end of input**:
   ```c
   #define widget() {  // Error: no closing brace
   ```

8. **Too many arguments to macro**:
   ```c
   widget(1, 2, 3)  // Error: widget only takes 2 args
   ```

9. **Too few arguments to macro**:
   ```c
   widget(1)  // Error: widget requires 2 args (no defaults)
   ```

10. **Mixing named and unnamed arguments**:
    ```c
    widget(1, name=2)  // Error: can't mix styles
    ```

11. **Invalid preprocessor directive**:
    ```c
    #unknown  // Error: not a valid directive
    ```

## Usage Examples

### Simple Macro

**Definition**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Invocation**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Expansion**:
*This former fragment is not a standalone example on the checked C analyzer. Use the complete examples in the GLW syntax guide.*

### Macro with Default Arguments

**Definition**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Invocations**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

### Complex Macro with Nested Blocks

**Definition**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**Invocation**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

### File Organization

**macros.view**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

**main.view**:
*Historical implementation sketch omitted; consult the actual C source at your revision.*

## Performance Considerations

### Token Copying

- Macro expansion creates copies of tokens
- Large macros or frequent invocations increase memory usage
- Token chains are reference-counted where possible

### Preprocessing Order

1. Macros are expanded before parsing
2. Included files are preprocessed recursively
3. All preprocessing completes before parsing begins

### Import vs Include

- **#import**: More efficient for shared definitions (loaded once)
- **#include**: Necessary when multiple instances needed
- Choose based on use case

## Integration with View System

### Preprocessing Pipeline

```
Token Stream → Preprocessor → Expanded Token Stream → Parser → Widget Tree
```

1. **Lexer** produces initial token stream
2. **Preprocessor** expands macros and includes files
3. **Parser** processes expanded tokens
4. **Widget tree** is constructed

### File Loading

- `glw_view_load1()` loads and tokenizes files
- Loaded files are automatically preprocessed
- Recursive preprocessing handles nested includes/imports

### Scope Isolation

- Macros are local to preprocessing session
- Imports are tracked per preprocessing session
- Each `glw_view_preproc()` call has independent macro/import lists

## Related Files

- **glw_view.c**: View file loading (`glw_view_load1()`)
- **glw_view_lexer.c**: Tokenization
- **glw_view_parser.c**: Parsing expanded tokens
- **glw_view_support.c**: Token manipulation utilities

## See Also

- [glw_view_loader.c.md](glw_view_loader.c.md) - Dynamic view loading
- [glw_view_parser.c.md](glw_view_parser.c.md) - View file parsing
- [glw_view_lexer.c.md](glw_view_lexer.c.md) - Tokenization
- [glw_view_support.c.md](glw_view_support.c.md) - Token utilities
