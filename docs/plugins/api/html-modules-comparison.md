# HTML Parsing Modules Comparison

## Overview

Movian provides multiple options for HTML parsing, each with different capabilities and API designs. This document compares the built-in `movian/html` module with the enhanced `html2.js` module found in modern plugins.

## Module Comparison

### Built-in movian/html Module

**Location**: `res/ecmascript/modules/movian/html.js`
**Parser Engine**: Native Gumbo parser  
**API Style**: Basic DOM-like interface  

#### Features

```javascript
var html = require('movian/html');
var htmlString = '<div id="myId" class="item"></div>';
var result = html.parse(htmlString);
var root = result.root;

// Search from the root node.
var element = root.getElementById('myId');
var elements = root.getElementByTagName('div');    // Alias of getElementsByTagName()
var items = root.getElementByClassName('item');    // Alias of getElementsByClassName()

// Properties
if (element) {
  console.log(element.nodeName);     // Element tag name
  console.log(element.nodeType);     // Node type constant
  console.log(element.textContent);  // Text content
  console.log(element.children);     // Child elements
  console.log(element.attributes);   // Attributes array
}
```

#### Naming Aliases

The singular and plural method names are both exported aliases. Both tag and class methods return arrays:

- `getElementByTagName()` and `getElementsByTagName()`
- `getElementByClassName()` and `getElementsByClassName()`

### Enhanced html2.js Module

!!! warning "Not in movian6"
    `html2.js` and the APIs described below are not part of the Movian core. For source-backed parsing, use `require('movian/html')`; plugin-local wrappers must be checked in their own source.

**Parser Engine**: Native Gumbo parser with enhanced wrapper  
**API Style**: Full W3C DOM-compatible interface  

#### Features

```javascript
var html = require('./utils/html2');  // Plugin-local module
var htmlString = '<div id="myId" class="item"></div>';
var document = html.parse(htmlString);

// Standard DOM API
var element = document.getElementById('myId');
var elements = document.getElementsByTagName('div');
var items = document.getElementsByClassName('item');

// CSS Selectors
var selected = document.querySelector('.menu-item');
var all = document.querySelectorAll('div.content > p');

// Advanced features
var matches = element.matches('div.active[data-id]');
var serialized = html.DOMUtils.serializeToHTML(element, {
  prettyPrint: true,
  indentSize: 2
});
```

The `html2.js` column describes a plugin-local wrapper and was not checked against Movian source. Only HTML/SVG/MathML names known to Gumbo can be searched; other tag names throw `Unknown tag`.

## Detailed Feature Comparison

| Feature | movian/html | html2.js | Standard DOM |
|---------|-------------|----------|--------------|
| **Parser Engine** | ✅ Gumbo | ✅ Gumbo | N/A |
| **Memory Usage** | Not measured | Not checked | N/A |
| **Performance** | Not measured | Not checked | N/A |

### Element Access Methods

| Method | movian/html | html2.js | Standard | Notes |
|--------|-------------|----------|----------|-------|
| `getElementById()` | ✅ | ✅ | ✅ | Standard |
| `getElementsByTagName()` | ✅ | ✅ | ✅ | Built-in also exports the singular alias |
| `getElementsByClassName()` | ✅ | ✅ | ✅ | Built-in also exports the singular alias |
| `querySelector()` | ❌ | ✅ | ✅ | CSS selectors |
| `querySelectorAll()` | ❌ | ✅ | ✅ | CSS selectors |

### CSS Selector Support

| Selector Type | movian/html | html2.js | Examples |
|---------------|-------------|----------|----------|
| **Tag Selectors** | ❌ | ✅ | `div`, `span`, `a` |
| **ID Selectors** | ❌ | ✅ | `#header`, `#main` |
| **Class Selectors** | ❌ | ✅ | `.menu`, `.active` |
| **Attribute Selectors** | ❌ | ✅ | `[data-id]`, `[href^="http"]` |
| **Descendant Selectors** | ❌ | ✅ | `div .content`, `.menu a` |
| **Child Selectors** | ❌ | ✅ | `ul > li`, `.nav > .item` |
| **Multiple Selectors** | ❌ | ✅ | `.class1, .class2, #id1` |

### Attribute Selector Operators

| Operator | movian/html | html2.js | Description |
|----------|-------------|----------|-------------|
| `[attr]` | ❌ | ✅ | Attribute exists |
| `[attr="value"]` | ❌ | ✅ | Exact match |
| `[attr~="value"]` | ❌ | ✅ | Word match |
| `[attr\|="value"]` | ❌ | ✅ | Language match |
| `[attr^="value"]` | ❌ | ✅ | Starts with |
| `[attr$="value"]` | ❌ | ✅ | Ends with |
| `[attr*="value"]` | ❌ | ✅ | Contains |

### Node Properties and Methods

| Property/Method | movian/html | html2.js | Standard | Notes |
|-----------------|-------------|----------|----------|-------|
| `nodeName` | ✅ | ✅ | ✅ | Element tag name |
| `nodeType` | ✅ | ✅ | ✅ | Node type constant |
| `tagName` | ❌ | ✅ | ✅ | Uppercase tag name |
| `textContent` | ✅ | ✅ | ✅ | Text content |
| `innerHTML` | ❌ | ✅ | ✅ | Inner HTML |
| `outerHTML` | ❌ | ✅ | ✅ | Outer HTML |
| `children` | ✅ | ✅ | ✅ | Child elements |
| `childNodes` | ❌ | ✅ | ✅ | All child nodes |
| `parentElement` | ❌ | ✅ | ✅ | Parent element |
| `attributes` | ✅ | ✅ | ✅ | Attributes collection |
| `getAttribute()` | ❌ | ✅ | ✅ | Get attribute value |
| `hasAttribute()` | ❌ | ✅ | ✅ | Check attribute |
| `matches()` | ❌ | ✅ | ✅ | Test selector |

### Advanced Features

| Feature | movian/html | html2.js | Description |
|---------|-------------|----------|-------------|
| **HTML Serialization** | ❌ | ✅ | Convert back to HTML |
| **Pretty Printing** | ❌ | ✅ | Formatted HTML output |
| **Error Handling** | ❌ Parse errors are not exposed | ✅ Comprehensive | Parsing error management |
| **NodeList Methods** | ❌ | ✅ | `forEach()`, `item()` |
| **Document Properties** | ❌ | ✅ | `body`, `head`, `title` |
| **Utility Functions** | ❌ | ✅ | Content extraction helpers |

## Performance Analysis

### Memory Usage

```javascript
// Built-in module (Lower memory)
var html = require('movian/html');
var result = html.parse(htmlString);
// Minimal wrapper around native Gumbo structures

// Enhanced module (Higher memory)
var html2 = require('./utils/html2');
var document = html2.parse(htmlString);
// Full DOM tree with enhanced objects and methods
```

### Parsing Speed

Both modules use the same native Gumbo parser, so parsing speed is similar. The difference is in the wrapper layer:

- **movian/html**: Minimal overhead, direct native access
- **html2.js**: Additional processing for DOM compatibility and CSS selectors

### Feature vs Performance Trade-off

| Aspect | movian/html | html2.js |
|--------|-------------|----------|
| **Parsing Speed** | ✅ Fastest | ✅ Fast |
| **Memory Usage** | ✅ Minimal | ⚠️ Higher |
| **Feature Set** | ⚠️ Limited | ✅ Complete |
| **Standards Compliance** | ⚠️ Limited DOM-like API | ✅ W3C-like |
| **Development Speed** | ⚠️ Slower | ✅ Faster |

## Usage Recommendations

### Use Built-in movian/html When:

✅ **Performance is Critical**

- Large HTML documents (>1MB)
- High-frequency parsing operations
- Memory-constrained environments

✅ **Simple Parsing Needs**

- Basic element access by ID
- Simple text extraction
- Minimal DOM manipulation

✅ **Plugin Size Matters**

- Avoiding additional dependencies
- Minimal plugin footprint

### Use Enhanced html2.js When:

✅ **Standards Compliance Required**

- Porting existing web code
- Team familiar with DOM APIs
- Future-proofing code

✅ **Complex Parsing Needs**

- CSS selector queries
- Advanced DOM manipulation
- Content extraction workflows

✅ **Development Speed Priority**

- Rapid prototyping
- Complex parsing logic
- Rich feature requirements

## Migration Guide

### From Built-in to Enhanced Module

```javascript
// Before (movian/html)
var html = require('movian/html');
var htmlString = '<div></div>';
var result = html.parse(htmlString);
var root = result.root;
var elements = root.getElementByTagName('div');  // Valid alias; plural form also works

// After (plugin-local html2.js wrapper; not a Movian core module)
var html = require('./utils/html2');
var htmlString = '<div class="active"></div>';
var document = html.parse(htmlString);
var elements = document.getElementsByTagName('div');        // Correct name

// Additional capabilities from the plugin-local wrapper, not movian/html
var selected = document.querySelectorAll('div.content > p');
var element = document.getElementsByTagName('div')[0];
var matches = element.matches('.active[data-id]');
```

### Starting Searches at the Root

```javascript
// movian/html searches start from the root node returned by parse().
function parseRoot(htmlModule, htmlString) {
  var result = htmlModule.parse(htmlString);
  return result.root;
}

// Usage
var html = require('movian/html');
var root = parseRoot(html, htmlString);
var elements = root.getElementsByTagName('div');
```

## Best Practices

### For Plugin Developers

1. **Choose Based on Requirements**
    - Simple parsing → Built-in module
    - Complex parsing → Enhanced module

2. **Use the root node for built-in searches**
    - Start searches from `html.parse(source).root`
    - Document whether examples use core `movian/html` or a plugin-local wrapper

3. **Performance Considerations**
    - Profile your specific use case
    - Consider caching parsed results

4. **Future Compatibility**
    - Prefer standard DOM API names
    - Use feature detection when possible

### For Movian Core Development

1. **Fix Built-in Module**
    - Make searches from `result.document` work
    - Add missing DOM properties
    - Maintain backward compatibility

2. **Consider Integration**
    - Evaluate integrating enhanced features
    - Provide migration path for existing plugins

## Conclusion

Both modules serve different needs in the Movian ecosystem:

- **Built-in movian/html**: Native Gumbo-backed parser with singular and plural aliases for tag and class lookup
- **Enhanced html2.js**: Plugin-provided code, not a Movian core API; its features and costs depend on that wrapper

The choice depends on your specific requirements for performance, features, and standards compliance. Choose the built-in module when its documented lookup methods cover the task. Do not assume a plugin-local wrapper is available in another plugin.