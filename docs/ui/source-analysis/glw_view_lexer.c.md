# GLW View Lexer Analysis (glw_view_lexer.c)

**File**: `movian/src/ui/glw/glw_view_lexer.c`  
**Purpose**: Lexical analyzer for GLW view files, converts source text into tokens  
**Lines**: ~400 lines  
**Last Analyzed**: 2024-11-06

## Overview

The GLW view lexer is the first stage of the view file processing pipeline. It converts raw source text into a stream of tokens that can be processed by the parser. The lexer handles all GLW view file syntax including strings, numbers, operators, keywords, and comments.

## Token Types and Syntax

### Single Character Tokens
```c
static token_t *lexer_single_char(glw_root_t *gr, token_t *next, rstr_t *f, int line, char s)
{
  token_type_t ty;
  switch(s) {
  case '#' : ty = TOKEN_HASH;                     break;
  case '=' : ty = TOKEN_ASSIGNMENT;               break;
  case '(' : ty = TOKEN_LEFT_PARENTHESIS;         break;
  case ')' : ty = TOKEN_RIGHT_PARENTHESIS;        break;
  case '[' : ty = TOKEN_LEFT_BRACKET;             break;
  case ']' : ty = TOKEN_RIGHT_BRACKET;            break;
  case '{' : ty = TOKEN_BLOCK_OPEN;               break;
  case '}' : ty = TOKEN_BLOCK_CLOSE;              break;
  case ';' : ty = TOKEN_END_OF_EXPR;              break;
  case ',' : ty = TOKEN_SEPARATOR;                break;
  case '.' : ty = TOKEN_DOT;                      break;
  case '+' : ty = TOKEN_ADD;                      break;
  case '-' : ty = TOKEN_SUB;                      break;
  case '*' : ty = TOKEN_MULTIPLY;                 break;
  case '/' : ty = TOKEN_DIVIDE;                   break;
  case '%' : ty = TOKEN_MODULO;                   break;
  case '$' : ty = TOKEN_DOLLAR;                   break;
  case '!' : ty = TOKEN_BOOLEAN_NOT;              break;
  case '&' : ty = TOKEN_AMPERSAND;                break;
  case '>' : ty = TOKEN_GT;                       break;
  case '<' : ty = TOKEN_LT;                       break;
  case ':' : ty = TOKEN_COLON;                    break;
  case '?' : ty = TOKEN_QUESTIONMARK;             break;
  default:
    return NULL;
  }
  return lexer_add_token_simple(gr, next, f, line, ty);
}
```

### Multi-Character Operators
The lexer recognizes several multi-character operators:

```c
// Boolean operators
if(src[0] == '&' && src[1] == '&') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_BOOLEAN_AND);
  src+=2;
  continue;
}

if(src[0] == '|' && src[1] == '|') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_BOOLEAN_OR);
  src+=2;
  continue;
}

if(src[0] == '^' && src[1] == '^') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_BOOLEAN_XOR);
  src+=2;
  continue;
}

// Comparison operators
if(src[0] == '=' && src[1] == '=') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_EQ);
  src+=2;
  continue;
}

if(src[0] == '!' && src[1] == '=') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_NEQ);
  src+=2;
  continue;
}

// Assignment operators
if(src[0] == '?' && src[1] == '=') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_COND_ASSIGNMENT);
  src+=2;
  continue;
}

if(src[0] == '<' && src[1] == '-') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_LINK_ASSIGNMENT);
  src+=2;
  continue;
}

if(src[0] == ':' && src[1] == '=') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_REF_ASSIGNMENT);
  src+=2;
  continue;
}

if(src[0] == '_' && src[1] == '=' && src[2] == '_') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_DEBUG_ASSIGNMENT);
  src+=3;
  continue;
}

// Null coalescing
if(src[0] == '?' && src[1] == '?') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_NULL_COALESCE);
  src+=2;
  continue;
}
```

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
| `:` | `TOKEN_COLON` | Attribute assignment (`name: value`) and ternary separator |

## Literal Values

### Keywords and Constants
```c
// Built-in constants
if(src[0] == 'v' && src[1] == 'o' && src[2] == 'i' && src[3] == 'd') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_VOID);
  src+=4;
  continue;
}

if(src[0] == 't' && src[1] == 'r' && src[2] == 'u' && src[3] == 'e') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_INT);
  src+=4;
  prev->t_int = 1;
  continue;
}

if(src[0] == 'f' && src[1] == 'a' && src[2] == 'l' && src[3] == 's' &&
   src[4] == 'e') {
  prev = lexer_add_token_simple(gr, prev, f, line, TOKEN_INT);
  src+=5;
  prev->t_int = 0;
  continue;
}
```

**Built-in Constants**:
- `void` → `TOKEN_VOID`
- `true` → `TOKEN_INT` with value 1
- `false` → `TOKEN_INT` with value 0
- These are matched as prefixes: an identifier must not start with `void`, `true` or `false`

### String Literals
```c
if(*src == '"' || *src == '\'') {
  char stop = *src;
  src++;
  start++;

  while((*src != stop || (src[-1] == '\\' && src[-2] != '\\')) && *src != 0) {
    if(*src == '\n')
      line++;
    src++;
  }
  
  if(*src != stop) {
    snprintf(ei->error, sizeof(ei->error), "Unterminated quote");
    return NULL;
  }

  prev = lexer_add_token_string(gr, prev, f, line, start, src, TOKEN_RSTRING);
  if(stop == '\'')
    prev->t_rstrtype = PROP_STR_RICH;
  src++;
}
```

**String Types**:
- `"double quoted"` → `TOKEN_RSTRING` with `PROP_STR_UTF8`
- `'single quoted'` → `TOKEN_RSTRING` with `PROP_STR_RICH`

**Escape Sequences**:
- Only `\n` and `\\` are processed. Any other backslash pair (including `\"`, `\'`, `\t`) is removed from the string.
- To use a quote inside a string, quote with the other kind: `"it's"` or `'say "hi"'` (single quotes make a rich-text string).
- Processed by `deescape_cstyle()`

### Numeric Literals
```c
static token_t *lexer_add_token_float(glw_root_t *gr, token_t *prev, rstr_t *f, int line,
                                     const char *start, const char *end)
{
  token_t *t = lexer_add_token_simple(gr, prev, f, line, TOKEN_FLOAT);
  float sign = 1.0f;
  int n, s = 0, m = 0;

  if(*start == '-') {
    start++;
    sign = -1.0;
  }

  if(start == end) {
    t->t_float = -1.0;
    return t;
  }

  // Parse integer part
  n = 0;
  while(start < end) {
    s = *start++;
    if(s < '0' || s > '9')
      break;
    n = n * 10 + s - '0';
  }
  
  t->t_float = n;
  if(start == end || s != '.') {
    t->t_float *= sign;
    return t;
  }

  // Parse fractional part
  n = 0;
  while(start < end) {
    s = *start++;
    if(s < '0' || s > '9')
      break;
    n = n * 10 + s - '0';
    m++;
  }

  t->t_float += pow(10, -m) * n;
  t->t_float *= sign;
  return t;
}
```

**Numeric Formats**:
- Integers and decimals are both lexed as `TOKEN_FLOAT`: `123`, `-456`, `3.14`, `-2.5`
- Floats: `3.14`, `-2.5`, `0.5`
- Optional `f` suffix: `3.14f`
- Negative numbers: `-123`, `-3.14`

### Identifiers
```c
#define lex_isalpha(v) \
 (((v) >= 'a' && (v) <= 'z') || ((v) >= 'A' && (v) <= 'Z') || ((v) == '_'))

#define lex_isdigit(v) \
  (((v) >= '0' && (v) <= '9') || (v) == '-')

#define lex_isalnum(v) (lex_isalpha(v) || lex_isdigit(v))

if(lex_isalpha(*src)) {
  while(lex_isalnum(*src))
    src++;

  prev = lexer_add_token_string(gr, prev, f, line, start, src, TOKEN_IDENTIFIER);
}
```

**Identifier Rules**:
- Must start with letter or underscore: `[a-zA-Z_]`
- Can contain letters, digits, underscores, and hyphens: `[a-zA-Z0-9_-]*`; write subtraction with spaces, as `a - b`
- Case sensitive
- A hyphen is part of names; a `-` directly before a digit starts a number. Always put spaces around binary minus.
- Examples: `width`, `myProperty`, `_private`, `item2`

## Comments

### C++ Style Comments
```c
if(*src == '/' && src[1] == '/') {
  // C++ style comment
  src += 2;
  while(*src != '\n')
    src++;
  src++;
  line++;
}
```

### C Style Comments
```c
if(*src == '/' && src[1] == '*') {
  /* A normal C-comment */
  src += 2;

  while(*src != '/' || src[-1] != '*') {
    if(*src == '\n')
      line++;
    src++;
  }

  src++;
}
```

**Comment Types**:
- Line comments: `// comment text`
- Block comments: `/* comment text */`
- Nested block comments: **Not supported**

## Whitespace Handling

```c
if(*src == '\n') {
  /* newline */
  src++;
  line++;
  continue;
}

if(*src <= 32) {
  /* whitespace */
  src++;
  continue;
}
```

**Whitespace Characters**:
- Spaces, tabs, and all ASCII control characters (≤ 32)
- Newlines tracked for line number reporting
- All whitespace ignored except for line counting

## Punctuation and Delimiters

### Structural Tokens
```c
case '(' : ty = TOKEN_LEFT_PARENTHESIS;         break;
case ')' : ty = TOKEN_RIGHT_PARENTHESIS;        break;
case '[' : ty = TOKEN_LEFT_BRACKET;             break;
case ']' : ty = TOKEN_RIGHT_BRACKET;            break;
case '{' : ty = TOKEN_BLOCK_OPEN;               break;
case '}' : ty = TOKEN_BLOCK_CLOSE;              break;
case ';' : ty = TOKEN_END_OF_EXPR;              break;
case ',' : ty = TOKEN_SEPARATOR;                break;
case '.' : ty = TOKEN_DOT;                      break;
```

### Special Tokens
- `$` property references use a valid root, for example `$self.title`
- `#` starts preprocessor directives such as `#include`, `#import`, and `#define`
```c
case '#' : ty = TOKEN_HASH;                     break;
case '$' : ty = TOKEN_DOLLAR;                   break;
case '&' : ty = TOKEN_AMPERSAND;                break;
```

**Usage**:
- `$` - Property reference prefix: `$self.title`
- `&` - Canonical property reference (deprecated): `&property`
- `.` - Property chain separator: `foo.bar.baz`

## Token Structure

### Token Creation
```c
static void lexer_link_token(token_t *prev, rstr_t *f, int line, token_t *t,
                            token_type_t type)
{
  t->type = type;
  prev->next = t;
  t->file = rstr_dup(f);
  t->line = line;
}
```

### Token Data
Each token contains:
- **Type**: Token type enumeration
- **File**: Source file reference
- **Line**: Line number for error reporting
- **Value**: Type-specific data (string, number, etc.)
- **Next**: Linked list pointer

## File Loading Integration

### File Loading Function
```c
token_t *glw_view_load1(glw_root_t *gr, rstr_t *url, errorinfo_t *ei, token_t *prev,
                       int may_unlock)
{
  char errbuf[256];
  rstr_t *p = glw_resolve_path(url, prev->file, gr, NULL);
  if(may_unlock)
    glw_unlock(gr);
  buf_t *b = fa_load(rstr_get(p),
                     FA_LOAD_ERRBUF(errbuf, sizeof(errbuf)), NULL);
  if(may_unlock)
    glw_lock(gr);
  if(b == NULL) {
    snprintf(ei->error, sizeof(ei->error), "Unable to open \"%s\" -- %s",
             rstr_get(p), errbuf);
    snprintf(ei->file, sizeof(ei->file), "%s", rstr_get(prev->file));
    ei->line = prev->line;
    rstr_release(p);
    return NULL;
  }
  token_t *last = glw_view_lexer(gr, buf_cstr(b), ei, p, prev);
  buf_release(b);
  rstr_release(p);
  return last;
}
```

**Features**:
- Path resolution with `glw_resolve_path()`
- Thread-safe file loading with optional unlocking
- Error reporting with file context
- Memory management for loaded content

## Error Handling

### Lexical Errors
```c
if(*src != stop) {
  snprintf(ei->error, sizeof(ei->error), "Unterminated quote");
  snprintf(ei->file,  sizeof(ei->file),  "%s", rstr_get(f));
  ei->line = line;
  return NULL;
}

// Invalid character
snprintf(ei->error, sizeof(ei->error), "Invalid char '%c'",
         *src > 31 ? *src : ' ');
snprintf(ei->file,  sizeof(ei->file),  "%s", rstr_get(f));
ei->line = line;
return NULL;
```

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
```c
#define lex_isalpha(v) \
 (((v) >= 'a' && (v) <= 'z') || ((v) >= 'A' && (v) <= 'Z') || ((v) == '_'))

#define lex_isdigit(v) \
  (((v) >= '0' && (v) <= '9') || (v) == '-')

#define lex_isalnum(v) (lex_isalpha(v) || lex_isdigit(v))
```

**Note**: The digit macro includes `-`, so a `-` directly before a digit is read as part of a number and `-` inside a name is part of the name. Put spaces around binary minus.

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
- Lookahead extends to 4 characters (`false`)
- Efficient character-by-character processing

### Memory Management
- Tokens allocated from GLW memory pool
- String content copied and escaped during tokenization
- Proper cleanup on error conditions

## Accuracy Status

🟢 **Verified**: All information directly from source code analysis  
**Version**: Based on Movian source as of 2024-11-06  
**Coverage**: Includes the token and lexical rules described above

## See Also

- [GLW View Parser Analysis](glw_view_parser.c.md) - Token processing and parsing
- [GLW View Evaluator Analysis](glw_view_eval.c.md) - Expression evaluation
- [GLW Architecture Overview](../glw-architecture.md) - System overview