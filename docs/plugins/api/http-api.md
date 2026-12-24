# HTTP and Networking API Reference

## Overview

Movian provides comprehensive HTTP and networking capabilities for plugins through multiple JavaScript modules. The HTTP system is built on a native C implementation that provides robust, feature-rich networking functionality including caching, authentication, SSL support, and WebSocket connections.

## Architecture

The HTTP system in Movian consists of several layers:

```mermaid
graph TB
    A[Plugin JavaScript Code] --> B[movian/http.js]
    A --> C[http.js - Node.js Compatible]
    A --> D[websocket.js]
    B --> E[native/io.httpReq]
    C --> E
    D --> F[native/websocket]
    E --> G[es_io.c - Native Implementation]
    F --> H[WebSocket Native Implementation]
    G --> I[HTTP Client Library]
    G --> J[File Access System with Caching]
```

## Core HTTP Modules

### 1. movian/http Module (Recommended)

The `movian/http` module provides the most comprehensive and Movian-specific HTTP functionality.

!!! warning "Do not send a Range header"
    The core rejects a `206` response with `Got 206 without asking for it` and retries the connection; a persistent `Range` header can make the retries repeat without ever calling the callback (`src/fileaccess/fa_http.c`). To read from an offset, open the URL with `native/fs` and pass the position to `fs.read()`; see the [chunked transfer example](../../ui/theming/skin-architecture.md#other-progress-indicator-use-cases).

#### Basic Usage

```javascript
var http = require('movian/http');

// Simple GET request
var response = http.request('https://api.example.com/data');
console.log('Status:', response.statuscode);
console.log('Content:', response.toString());

// Asynchronous request with callback
http.request('https://api.example.com/data', {}, function(error, response) {
  if (error) {
    console.error('Request failed:', error);
    return;
  }
  
  console.log('Status:', response.statuscode);
  console.log('Content:', response.toString());
});
```

#### Request Options

```javascript
var options = {
  // HTTP method
  method: 'POST',
  
  // Request headers
  headers: {
    'Content-Type': 'application/json',
    'User-Agent': 'MyPlugin/1.0',
    'Authorization': 'Bearer token123'
  },
  
  // POST data (multiple formats supported)
  postdata: JSON.stringify({
    key1: 'value1',
    key2: 'value2'
  }),  // A plain object is sent form-encoded.
  // OR as string
  // postdata: 'raw string data',
  // OR as buffer
  // postdata: bufferData,
  
  // Query parameters
  args: {
    param1: 'value1',
    param2: 'value2'
  },
  
  // cacheTime keeps a cached response for at least this many seconds.
  caching: true,
  cacheTime: 3600,
  
  // Request flags
  debug: true,
  noFollow: false,        // Default follows redirects; true disables them
  compression: true,      // Accept gzip
  noAuth: false,         // Disable authentication
  noFail: false,         // true returns an HTTP error response body as a successful callback result
  verifySSL: true,       // Off by default; has no effect on PolarSSL builds
  
  // Special request types
  headRequest: false     // Make HEAD request instead of GET
};

http.request(url, options, callback);
```

#### Response Object

The response object provides information about the HTTP response.

- `statuscode` is the protocol status. A fresh cache hit returns `0`, because no HTTP request was made.
- Revalidation returning `304 Not Modified` keeps the cached body and reports `304`; a new response reports its own status, such as `200`.
- The cache path runs only for GET requests with no `postdata` and with `headRequest` false.
- An explicit request header other than User-Agent disables cache use unless `cacheTime` is set.
- `cacheTime` keeps a cached response for at least the requested number of seconds before expiry.
- Asynchronous callbacks receive `(error, response)`. Transport errors normally provide an error string and no response.
- With `noFail: true`, a response with a nonzero HTTP status is delivered as success when its body is available.
- In synchronous mode, the method returns the response object or throws the native error message string.
- A callback-mode response can have `response.bytes === undefined` if a later body read fails after the HTTP status arrived.
- Invalid URLs throw before either synchronous return or callback execution.


```javascript
http.request(url, {}, function(error, response) {
  if (error) return;
  
  // Status information
  console.log('Status Code:', response.statuscode);
  
  // Headers (multiple access methods)
  console.log('Content-Type:', response.headers['Content-Type']);
  console.log('Content-Type (lowercase):', response.headers_lc['content-type']);
  
  // Multiple headers with same name
  console.log('Set-Cookie headers:', response.multiheaders['Set-Cookie']);
  
  // All headers as array
  console.log('All headers:', response.allheaders);
  
  // Content type helper
  console.log('Content Type:', response.contenttype);
  
  // Response body
  console.log('As string:', response.toString());
  console.log('As bytes:', response.bytes);
  
  // Convert from specific encoding
  var utf8Text = response.convertFromEncoding('utf-8');
  var latin1Text = response.convertFromEncoding('iso-8859-1');
});
```

### 2. Standard http Module (Node.js Compatible)
This module's `request()` callback argument is ignored; attach `response` and `error` event listeners, then call `end()`.


For compatibility with Node.js code, Movian provides a basic `http` module:

```javascript
var http = require('http');

// The callback argument to request() is ignored; use response events.
var req = http.request('https://api.example.com/data');
req.on('response', function(response) {
  response.on('data', function(chunk) {
    console.log('Received data:', chunk);
  });
  response.on('end', function() {
    console.log('Request completed');
  });
});
req.on('error', function(error) {
  console.error('Request error:', error);
});
req.end();

// get() has the same event-based API.
var getRequest = http.get('https://api.example.com/data');
getRequest.on('response', function(response) {
  response.on('data', function(chunk) { console.log('Received data:', chunk); });
});
```

## Advanced HTTP Features

### HTTP Request Inspection

Movian allows plugins to intercept and modify HTTP requests using HTTP inspectors:

```javascript
var io = require('native/io');

// Name the scheme and the whole host, up to the slash after it
io.httpInspectorCreate('^https?://api\\.example\\.com(:[0-9]+)?/', function(request) {
  // Add custom headers
  request.setHeader('User-Agent', 'MyPlugin/1.0');
  request.setHeader('Accept-Encoding', 'gzip');
  
  // Set cookies
  request.setCookie('session_id', 'abc123');
  
  // Check if authentication failed
  if (request.authFailed) {
    console.log('Authentication failed for:', request.url);
    // Could redirect to login or fail the request
    request.fail('Authentication required');
    return;
  }
  
  // Allow request to proceed
  request.proceed();
}, false); // false = synchronous, true = asynchronous
```

**Match the host, not just the text.** The pattern is compared with the full URL. A loose pattern such as `.*api\.example\.com.*` also matches `https://other.example/?next=https://api.example.com/`, and then your cookie and headers go to that other server.

Only one inspector handles a request: the one with the longest pattern among those that match.

**`noFail` and `authFailed` do not work together.** When a server answers 401, Movian normally calls the inspector again with `authFailed` set to `true`, so it can supply a new token. With `noFail: true`, a 401 that has a body goes straight back to your code and that second call never happens. Leave `noFail` out of requests whose login the inspector should renew:

```javascript
var io = require('native/io');
var http = require('movian/http');
var token = 'saved token';

io.httpInspectorCreate('^https://api\\.example\\.com/', function(request) {
  if (request.authFailed) {
    var fresh = null;
    try {
      fresh = requestNewToken(); // your function; its URL must not match this pattern
    } catch (e) {
      console.error('Token renewal failed:', e);
    }
    if (!fresh || fresh === token) {
      request.fail('Login required');
      return;
    }
    token = fresh;
  }
  request.setHeader('Authorization', 'Bearer ' + token);
  request.proceed();
}, true);

var profile = http.request('https://api.example.com/profile'); // no noFail here
```

An asynchronous inspector (`true`) must always end with `proceed()`, `ignore()` or `fail()`. If it throws before that, the request never finishes, so catch errors inside it.

### Caching System

Movian provides intelligent HTTP caching:

```javascript
// Enable caching with default settings
var response = http.request(url, {
  caching: true
});

// cacheTime keeps a response for at least this many seconds.
var response = http.request(url, {
  caching: true,
  cacheTime: 3600
});

// With caching or cacheTime set, only GET requests without postdata and
// headRequest use the cache. Request headers other than User-Agent also
// disable caching unless cacheTime is set.
```

### Error Handling and Retry Logic

```javascript
function makeRequestWithRetry(url, maxRetries) {
  var retries = 0;
  
  function attempt() {
    http.request(url, {
      noFail: true  // Async: status errors arrive with no error even if response.bytes is undefined; transport errors remain errors
    }, function(error, response) {
      if (error) {
        if (retries < maxRetries) {
          retries++;
          console.log('Retry attempt', retries);
          setTimeout(attempt, 1000 * retries); // Linear backoff
        } else {
          console.error('Max retries exceeded:', error);
        }
        return;
      }
      
      if (response.statuscode >= 400) {
        console.error('HTTP error:', response.statuscode);
        if (retries < maxRetries) {
          retries++;
          setTimeout(attempt, 1000 * retries);
        }
        return;
      }
      
      // Success
      console.log('Request successful:', response.toString());
    });
  }
  
  attempt();
}
```

## Content Parsing Examples

### JSON Parsing

Use the built-in JSON.parse() and validate the result yourself:

```javascript
http.request('https://api.example.com/data.json', {}, function(error, response) {
  if (error) return;
  
  try {
    // Basic JSON parsing
    var data = JSON.parse(response.toString());
    console.log('Parsed JSON:', data);
    
    // Access nested data safely
    var items = data.results || [];
    var totalCount = data.pagination ? data.pagination.total : 0;
    
    // Process array data
    items.forEach(function(item, index) {
      console.log('Item ' + index + ':', item.title || item.name);
    });
    
  } catch (parseError) {
    console.error('JSON parse error:', parseError);
    console.error('Response content:', response.toString().substring(0, 200));
  }
});
```

#### Advanced JSON Processing

```javascript
var http = require('movian/http');
var apiUrl = 'https://api.example.com';  // Example endpoint.
function parseAPIResponse(response, expectedStructure) {
  try {
    var data = JSON.parse(response.toString());
    
    // Validate expected structure
    if (expectedStructure) {
      for (var key in expectedStructure) {
        if (!(key in data)) {
          throw new Error('Missing required field: ' + key);
        }
        
        var expectedType = expectedStructure[key];
        var actualType = typeof data[key];
        
        if (actualType !== expectedType) {
          throw new Error('Invalid type for ' + key + ': expected ' + 
                         expectedType + ', got ' + actualType);
        }
      }
    }
    
    return {
      success: true,
      data: data,
      error: null
    };
    
  } catch (error) {
    return {
      success: false,
      data: null,
      error: String(error)
    };
  }
}

// Usage example
http.request(apiUrl, {}, function(error, response) {
  if (error) return;
  
  var result = parseAPIResponse(response, {
    'results': 'object',
    'total': 'number',
    'page': 'number'
  });
  
  if (result.success) {
    console.log('Valid API response:', result.data);
  } else {
    console.error('Invalid API response:', result.error);
  }
});

// The full response body is already in memory; there is no streaming parser.
function processLargeJSONResponse(response) {
  var data = JSON.parse(response.toString());
  return data.results || [];
}
```

### HTML Parsing

Movian provides a powerful HTML parsing module based on the native Gumbo parser with DOM-like functionality:

```javascript
var html = require('movian/html');
var http = require('movian/http');

http.request('https://example.com/page.html', {}, function(error, response) {
  if (error) return;
  
  var htmlString = response.toString();
  
  // movian/html.parse() returns {document, root}; searches run from root.
  var parsed = html.parse(htmlString);
  var root = parsed.root;
  
  // Extract the title using supported tag lookup
  var titleNodes = root.getElementsByTagName('title');
  var title = titleNodes.length ? titleNodes[0].textContent : '';
  console.log('Title:', title);
  
  // Find elements by tag name and read attributes from the returned array.
  var links = root.getElementsByTagName('a');
  console.log('Links found:', links.length);
  
  var linkData = [];
  for (var i = 0; i < links.length; i++) {
    var link = links[i];
    var linkUrl = '';
    for (var j = 0; j < link.attributes.length; j++) {
      if (link.attributes[j].name === 'href') {
        linkUrl = link.attributes[j].value;
        break;
      }
    }
    linkData.push({
      url: linkUrl,
      text: link.textContent || ''
    });
  }
  
  // Find elements by ID and class from the root node.
  var header = root.getElementById('header');
  var articles = root.getElementsByClassName('article');
  console.log('Header found:', header !== null);
  console.log('Articles:', articles.length);
});
```

#### Advanced HTML Parsing Features

`movian/html` has no CSS selectors, serialization, or attribute helpers beyond its attributes array. Those APIs belong to third-party libraries you bundle with your plugin; this example is a plugin-local wrapper, not Movian core.
```javascript
// CSS selector helpers in this example belong to a plugin-local html2-style wrapper.
var html = require('./utils/html2');

// This third-party/plugin-local wrapper is not provided by movian/html.
var htmlString = '<div class="movie-item" data-id="1"><span class="title">A Movie</span></div>';
var document = html.parse(htmlString);

// CSS Selector Support
var elements = document.querySelectorAll('div.movie-item[data-id]');
var element = elements.length ? elements[0] : null;
elements.forEach(function(element) {
  var movieData = {
    id: element.getAttribute('data-id'),
    title: element.querySelector('.title').textContent,
    year: element.querySelector('.year').textContent,
    rating: element.querySelector('.rating').textContent
  };
  console.log('Movie:', movieData);
});

// Attribute-based searching
var dataElements = html.DOMUtils.findByAttribute(document, 'data-type', 'movie');

// Complex selector matching
var isMatch = element ? element.matches('div.content > .item:nth-child(odd)') : false;

// Extract structured data using built-in helper
var movieData = html.DOMUtils.extractMovieData(element);

// Serialize back to HTML
var serializedHTML = html.DOMUtils.serializeToHTML(element, {
  prettyPrint: true,
  indentSize: 2
});
```

#### HTML Parser API Reference

**Core Parse Result:**

- `html.parse(source)` returns an object with `document` and `root` Node wrappers.
- Search from `root`; the native search routines do not traverse from the document node.
- `getElementById(id)` returns a Node or `null`.
- `getElementByTagName(tag)` and `getElementsByTagName(tag)` are aliases returning arrays.
- `getElementByClassName(className)` and `getElementsByClassName(className)` are aliases returning arrays.
- Each Node's `attributes` property is an array of `{name, value}` objects. The core wrapper does not provide `getAttribute()`, `hasAttribute()`, `matches()` or CSS selector methods.

The following selector names and examples describe a plugin-local html2-style library, not `movian/html`.

**CSS Selector Support:**

- Tag selectors: `div`, `span`, `a`
- ID selectors: `#header`, `#main-content`
- Class selectors: `.menu-item`, `.active`
- Attribute selectors: `[data-id]`, `[href^="http"]`
- Descendant selectors: `div .content`, `.menu a`
- Child selectors: `ul > li`, `.nav > .item`
- Multiple selectors: `.class1, .class2, #id1`

**Attribute Selector Operators:**

- `[attr]` - Attribute exists
- `[attr="value"]` - Exact match
- `[attr~="value"]` - Word match
- `[attr|="value"]` - Language match
- `[attr^="value"]` - Starts with
- `[attr$="value"]` - Ends with
- `[attr*="value"]` - Contains

### XML Parsing

CSS-selector examples elsewhere in this page use a plugin-local html2-style library, not `movian/html`. This XML example uses the core parser's tag lookup methods.

Movian parses XML with `movian/xml`; regex parsing is a fallback. The HTML parser is not suitable for XML with unknown tag names.

```javascript
// Method 1: Parse an RSS 2.0 feed with movian/xml.
var xmlModule = require('movian/xml');
var http = require('movian/http');

http.request('https://api.example.com/data.xml', {}, function(error, response) {
  if (error) return;
  try {
    var doc = xmlModule.parse(response.toString());
    var items = doc.rss.channel.filterNodes('item');
    for (var i = 0; i < items.length; i++) {
      console.log(String(items[i].title || ''), String(items[i].link || ''),
                  String(items[i].description || ''));
    }
  } catch (parseError) {
    console.error('XML parse error:', parseError);
  }
});

// Method 2: Advanced regex-based XML parsing
function parseXMLWithRegex(xml) {
  // XML parsing utilities
  var XMLUtils = {
    // Extract single element value
    extractValue: function(xml, tagName, attributes) {
      var attrPattern = '';
      if (attributes) {
        for (var attr in attributes) {
          attrPattern += '(?=.*' + attr + '=["\']' + attributes[attr] + '["\'])';
        }
      }
      
      var pattern = '<' + tagName + attrPattern + '[^>]*>([\\s\\S]*?)</' + tagName + '>';
      var regex = new RegExp(pattern, 'i');
      var match = xml.match(regex);
      return match ? match[1].trim() : null;
    },
    
    // Extract all matching elements
    extractAll: function(xml, tagName, attributes) {
      var attrPattern = '';
      if (attributes) {
        for (var attr in attributes) {
          attrPattern += '(?=.*' + attr + '=["\']' + attributes[attr] + '["\'])';
        }
      }
      
      var pattern = '<' + tagName + attrPattern + '[^>]*>([\\s\\S]*?)</' + tagName + '>';
      var regex = new RegExp(pattern, 'gi');
      var items = [];
      var match;
      
      while ((match = regex.exec(xml)) !== null) {
        items.push(match[1].trim());
      }
      
      return items;
    },
    
    // Extract element attributes
    extractAttributes: function(xml, tagName) {
      var pattern = '<' + tagName + '([^>]*)>';
      var match = xml.match(new RegExp(pattern, 'i'));
      
      if (!match) return {};
      
      var attrString = match[1];
      var attributes = {};
      var attrRegex = /(\w+)=["']([^"']*)["']/g;
      var attrMatch;
      
      while ((attrMatch = attrRegex.exec(attrString)) !== null) {
        attributes[attrMatch[1]] = attrMatch[2];
      }
      
      return attributes;
    },
    
    // Parse RSS/Atom feeds
    parseRSSFeed: function(xml) {
      var feed = {
        title: this.extractValue(xml, 'title'),
        description: this.extractValue(xml, 'description'),
        link: this.extractValue(xml, 'link'),
        items: []
      };
      
      var itemsXML = this.extractAll(xml, 'item');
      
      for (var i = 0; i < itemsXML.length; i++) {
        var itemXML = itemsXML[i];
        var item = {
          title: this.extractValue(itemXML, 'title'),
          description: this.extractValue(itemXML, 'description'),
          link: this.extractValue(itemXML, 'link'),
          pubDate: this.extractValue(itemXML, 'pubDate'),
          guid: this.extractValue(itemXML, 'guid')
        };
        feed.items.push(item);
      }
      
      return feed;
    },
    
    // Decode XML entities
    decodeEntities: function(text) {
      if (!text) return '';
      
      var entities = {
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&apos;': "'",
        '&#39;': "'"
      };
      
      return text.replace(/&[^;]+;/g, function(entity) {
        return entities[entity] || entity;
      });
    }
  };
  
  // Parse RSS feed example
  var feed = XMLUtils.parseRSSFeed(xml);
  console.log('Feed title:', feed.title);
  console.log('Feed items:', feed.items.length);
  
  feed.items.forEach(function(item, index) {
    console.log('Item ' + index + ':', {
      title: XMLUtils.decodeEntities(item.title),
      link: item.link
    });
  });
}

// Method 3: SOAP/Complex XML parsing
function parseSOAPResponse(xml) {
  var html = require('./utils/html2'); // plugin-local wrapper, not part of Movian
  
  try {
    var document = html.parse(xml);
    
    // Navigate SOAP envelope structure with the plugin-local selector helpers.
    var envelope = document.querySelector('soap\\:Envelope, Envelope');
    var body = envelope ? envelope.querySelector('soap\\:Body, Body') : null;
    
    if (body) {
      // Extract response data
      var responseElements = body.querySelectorAll('*');
      var responseData = {};
      
      for (var i = 0; i < responseElements.length; i++) {
        var element = responseElements[i];
        var tagName = element.nodeName.toLowerCase();
        var textContent = element.textContent.trim();
        
        if (textContent && !element.children.length) {
          responseData[tagName] = textContent;
        }
      }
      
      return responseData;
    }
    
  } catch (error) {
    console.error('SOAP parsing error:', error);
  }
  
  return null;
}
```

## XML Processing

Movian provides dedicated XML processing capabilities through built-in modules:

### movian/xml Module

The `movian/xml` module provides XML parsing using the native htsmsg system:

```javascript
var xml = require('movian/xml');
var http = require('movian/http');

http.request('https://api.example.com/data.xml', {}, function(error, response) {
  if (error) return;
  
  var xmlString = response.toString();
  
  // Parse XML using htsmsg-based parser
  var xmlDoc = xml.parse(xmlString);
  
  // Navigate from the document's root element.
  var channel = xmlDoc.rss.channel;
  var title = String(channel.title || '');
  
  // Filter nodes by name
  var allItems = channel.filterNodes('item');
  console.log('Found items:', allItems.length);
  
  // Process each item
  for (var i = 0; i < allItems.length; i++) {
    var item = allItems[i];
    console.log('Item ' + i + ':', {
      title: String(item.title || ''),
      description: String(item.description || ''),
      link: String(item.link || '')
    });
  }
  
  // Debug XML structure
  xmlDoc.dump(); // Print XML structure to console
});
```

#### XML Module API Reference

**Core Functions:**

- `xml.parse(xmlString)` - Parse XML string into htsmsg object
- `xml.htsmsg(htsmsgObject)` - Wrap existing htsmsg object

**XML Object Methods:**

- `toString()` - Convert to string representation
- `valueOf()` - Get primitive value
- `dump()` - Print XML structure for debugging
- `filterNodes(nodeName)` - Get all child nodes with specific name
- `length` - Number of child fields (attributes and elements)

**Property Access:**

- Direct property access: `xmlDoc.elementName`
- Numeric indexing: `xmlDoc[0]`, `xmlDoc[1]`
- Dynamic property access: `xmlDoc['element-name']`

### movian/xmlrpc Module
The wrapper returns a decoded params list and throws when HTTP, XML parsing, or XML-RPC fault handling fails. Its conversion supports string, boolean, double, int, struct and array values; unsupported XML-RPC types throw. Outbound values support only strings, integers, structs and arrays; strings are not XML-escaped, booleans are written as integers, and double/null are not serialized.


Only struct and array params survive; scalar top-level params and scalar array items are silently dropped, while scalar struct members are kept.

The `movian/xmlrpc` module provides XML-RPC client functionality:


```javascript
var xmlrpc = require('movian/xmlrpc');

// Example arguments supported by the wrapper: string, integer, and array.
var param1 = 'example';
var param2 = 1;
var param3 = ['item'];
// XML-RPC errors are thrown; successful calls return the decoded params list.
try {
  var result = xmlrpc.call(
    'http://api.example.com/xmlrpc',
    'methodName',
    param1,
    param2,
    param3
  );
  console.log('First response parameter:', result[0]);
} catch (error) {
  console.error('XML-RPC failed:', error);
}
```

#### XML-RPC Examples

`getBlogPosts` is illustrative; the server's response shape depends on its API. Responses containing `dateTime.iso8601` or `base64` are rejected by `movian/xmlrpc`.

!!! warning "XML-RPC does not verify certificates"
    `xmlrpc.call()` has no `verifySSL` option and never verifies the server certificate, even over HTTPS. The examples below send a password, so use them only on a network you trust.

```javascript
// Example: WordPress XML-RPC API
var xmlrpc = require('movian/xmlrpc');

function getBlogPosts(blogUrl, username, password) {
  try {
    var result = xmlrpc.call(
      blogUrl + '/xmlrpc.php',
      'wp.getPosts',
      0,  // Blog ID
      username,
      password,
      {
        post_type: 'post',
        post_status: 'publish',
        number: 10
      }
    );
    
    var posts = result[0] || [];
    var out = [];
    for (var i = 0; i < posts.length; i++) {
      var post = posts[i];
      out.push({
        title: String(post.post_title || ''),
        content: String(post.post_content || '')
      });
    }
    return out;
    
  } catch (error) {
    console.error('XML-RPC call failed:', error);
    return [];
  }
}

// Example: MetaWeblog API
function publishPost(apiUrl, username, password, postData) {
  // Faults throw. The wrapper cannot return the scalar post ID.
  xmlrpc.call(
    apiUrl,
    'metaWeblog.newPost',
    '1',
    username,
    password,
    {
      title: postData.title,
      description: postData.content,
      categories: postData.categories || []
    },
    true  // Serialized as an integer by this wrapper.
  );
}
```

### XML vs HTML Parsing Comparison

| Feature | movian/xml | movian/html | html2.js (Enhanced) |
|---------|------------|-------------|---------------------|
| **Parser Engine** | htsmsg-based | Gumbo | Not checked |
| **DOM API** | ❌ Proxy-based | ⚠️ Limited | ✅ Full W3C-like |
| **CSS Selectors** | ❌ No | ❌ No | ✅ Complete |
| **Method Naming** | N/A | Both singular/plural aliases | Not checked |
| **XML Support** | Native XML | HTML parser | Not checked |
| **Performance** | Not measured | Not checked | Not measured |
| **Memory Usage** | Not measured | Not checked | Not measured |
| **Error Handling** | Errors thrown by wrapper | Parse errors not exposed | Not checked |

#### Built-in HTML Lookup Aliases

The built-in `movian/html` module provides both singular and plural aliases for tag and class lookup:

```javascript
// Both spellings are built-in aliases in movian/html.
var html = require('movian/html');
var root = html.parse('<div></div>').root;
var elements = root.getElementByTagName('div');
var elementsPlural = root.getElementsByTagName('div');
var items = root.getElementByClassName('item');
var itemsPlural = root.getElementsByClassName('item');
```

CSS selectors and other unsupported helpers require a parser bundled with your plugin; `html2.js` is not part of Movian.

📖 **See Also**: [Detailed HTML Modules Comparison](html-modules-comparison.md) for complete feature analysis and migration guide.

## WebSocket Support

Movian provides WebSocket support through the `websocket` module:

```javascript
var WebSocket = require('websocket').w3cwebsocket;

// Create WebSocket connection
var ws = new WebSocket('wss://api.example.com/websocket', 'protocol-name');

// Connection opened
ws.onopen = function() {
  console.log('WebSocket connected');
  ws.send('Hello Server!');
};

// Message received
ws.oninput = function(event) {
  console.log('Received:', event.data);
  
  // Echo back
  ws.send('Echo: ' + event.data);
};

// Connection closed
ws.onclose = function() {
  console.log('WebSocket disconnected');
};

// Send data only after onopen, as shown above.
// Close the connection from an action or after receiving the desired message.
```

## Real-World Plugin Example

Here's a complete example based on the Anilibria plugin:

```javascript
var http = require('movian/http');
// Plugin configuration
var config = {
  apiUrl: 'https://api.anilibria.tv',
  userAgent: 'Movian-Plugin/1.0',
  cacheTime: 300 // Example plugin cache policy, not a Movian default.
};

// API client object
var apiClient = {
  defaultHeaders: {
    'Accept': 'application/json',
    'User-Agent': config.userAgent,
    'Content-Type': 'application/json'
  },

  request: function(url, options, callback) {
    var requestOptions = {
      method: 'GET',
      headers: {},
      compression: true,
      caching: true,
      cacheTime: config.cacheTime
    };
    var header;

    for (header in this.defaultHeaders) {
      requestOptions.headers[header] = this.defaultHeaders[header];
    }

    // Copy non-header options, then merge headers with the defaults.
    if (options) {
      for (var key in options) {
        if (key !== 'headers') requestOptions[key] = options[key];
      }
      if (options.headers) {
        for (header in options.headers) {
          requestOptions.headers[header] = options.headers[header];
        }
      }
    }

    http.request(url, requestOptions, function(error, response) {
      if (error) {
        console.error('API request failed:', error);
        callback(error, null);
        return;
      }

      if (response.statuscode >= 400) {
        var err = new Error('HTTP ' + response.statuscode);
        callback(err, null);
        return;
      }

      var data;
      try {
        data = JSON.parse(response.toString());
      } catch (parseError) {
        callback(parseError, null);
        return;
      }
      callback(null, data);
    });
  },

  searchAnime: function(query, callback) {
    var url = config.apiUrl + '/public/api/index.php';
    var options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'
      },
      postdata: {
        query: 'search',
        search: query,
        filter: 'id,code,names,poster'
      }
    };

    this.request(url, options, callback);
  },

  getCatalog: function(pageNum, callback) {
    var url = config.apiUrl + '/anime/catalog/releases';
    var options = {
      args: {
        limit: 20,
        'f[sorting]': 'FRESH_AT_DESC',
        page: pageNum || 1
      }
    };

    this.request(url, options, callback);
  }
};

// Usage examples
apiClient.searchAnime('naruto', function(error, results) {
  if (error) {
    console.error('Search failed:', error);
    return;
  }
  
  console.log('Found', results.length, 'results');
  results.forEach(function(anime) {
    console.log('- ' + anime.names.ru);
  });
});

apiClient.getCatalog(1, function(error, data) {
  if (error) {
    console.error('Catalog failed:', error);
    return;
  }
  
  console.log('Catalog loaded:', data.data.length, 'items');
});
```

## Best Practices

### 1. Error Handling

Always implement proper error handling:

```javascript
http.request(url, options, function(error, response) {
  // Check for network/connection errors
  if (error) {
    console.error('Network error:', error);
    return;
  }
  
  // Check HTTP status codes
  if (response.statuscode >= 400) {
    console.error('HTTP error:', response.statuscode);
    return;
  }
  
  // Check content type if expecting JSON
  if (response.contenttype && response.contenttype.indexOf('application/json') === -1) {
    console.warn('Unexpected content type:', response.contenttype);
  }
  
  // Parse response safely
  try {
    var data = JSON.parse(response.toString());
    // Process data
  } catch (parseError) {
    console.error('Parse error:', parseError);
  }
});
```

### 2. Use Caching Appropriately

```javascript
// Cache static content
http.request(imageUrl, {
  caching: true,
  cacheTime: 86400  // 24 hours
});

// Don't cache dynamic content
http.request(apiUrl, {
  caching: false  // or omit caching option
});

// Cache API responses briefly
http.request(apiUrl, {
  caching: true,
  cacheTime: 300  // 5 minutes
});
```

### 3. Set Appropriate Headers
`Accept-Encoding` is controlled by `compression: true` (gzip); do not send a manual `Accept-Encoding: gzip, deflate` request header.


```javascript
var options = {
  compression: true,  // Requests gzip; no manual Accept-Encoding header needed.
  headers: {
    'User-Agent': 'YourPlugin/1.0 (Movian)',
    'Accept': 'application/json',
    'Accept-Language': 'en-US,en;q=0.9'
  }
};
```

### 4. Handle Rate Limiting

```javascript
var requestQueue = [];
var isProcessing = false;
var lastRequestTime = 0;
var minInterval = 1000; // 1 second between requests

function queueRequest(url, options, callback) {
  requestQueue.push({url: url, options: options, callback: callback});
  processQueue();
}

function processQueue() {
  if (isProcessing || requestQueue.length === 0) return;
  
  isProcessing = true;
  var now = Date.now();
  var timeSinceLastRequest = now - lastRequestTime;
  
  if (timeSinceLastRequest < minInterval) {
    setTimeout(function() {
      isProcessing = false;
      processQueue();
    }, minInterval - timeSinceLastRequest);
    return;
  }
  
  var request = requestQueue.shift();
  lastRequestTime = Date.now();
  
  http.request(request.url, request.options, function(error, response) {
    request.callback(error, response);
    isProcessing = false;
    processQueue();
  });
}
```

## Source Code References

The HTTP implementation in Movian is primarily located in:

- **Native Implementation**: `src/ecmascript/es_io.c`
    - `es_http_req()` reads the HTTP request options and dispatches synchronous or asynchronous requests.
    - The same file implements HTTP inspectors.

- **JavaScript Modules**:
    - `res/ecmascript/modules/movian/http.js` - Main HTTP module
    - `res/ecmascript/modules/http.js` - Node.js compatible module
    - `res/ecmascript/modules/websocket.js` - WebSocket support

- **HTTP Client**: `src/fileaccess/fa_http.c` and `src/fileaccess/http_client.h`
    - Core HTTP functionality
    - SSL/TLS support
    - Authentication handling
    - Caching integration

## Version Compatibility

The current source provides `movian/http`, the top-level `http` compatibility module, and HTTP inspectors. This source check does not establish their first supported release or runtime compatibility across Movian versions; those claims require historical or runtime evidence.