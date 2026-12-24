# Movian Performance Optimization Guide

!!! warning "Put `cloner(...)` inside a parent widget"
    Some examples show only a fragment that starts with `cloner(...)`. In a real view file it must stand inside a parent, for example `widget(list_y, { ... })`. At the top level of a view file it crashes the player.

## Overview

This guide covers performance optimization for Movian plugins, skins, and core code. Results depend on the device, data, and workload.

Code blocks are focused snippets unless they show a complete function; supply route values and helper functions named in each example.

**Target Audience**: Plugin developers, skin creators, and core contributors who want to optimize their code for performance, memory efficiency, and user experience.

**Performance Goals**:

- Set frame-time and memory budgets for the target device and workload
- Measure interaction latency and network use under representative conditions
- Account for battery impact on mobile and embedded devices

Set budgets for a defined device and workload. Revisit them when the dataset, cache state, or device changes.

## Table of Contents

1. [Performance Fundamentals](#performance-fundamentals)
2. [Plugin Performance Optimization](#plugin-performance-optimization)
3. [UI and Skin Performance](#ui-and-skin-performance)
4. [Network and I/O Optimization](#network-and-io-optimization)
5. [Memory Management](#memory-management)
6. [Profiling and Measurement](#profiling-and-measurement)
7. [Platform-Specific Optimizations](#platform-specific-optimizations)
8. [Common Performance Mistakes](#common-performance-mistakes)
9. [Performance Testing Checklist](#performance-testing-checklist)

---

## Performance Fundamentals

### Understanding Movian's Architecture

Movian's performance characteristics are determined by its multi-layered architecture:

```mermaid
graph TB
    A[JavaScript Plugin Layer] --> B[ECMAScript Runtime]
    B --> C[Native C/C Core]
    D[View Files] --> E[GLW Rendering Engine]
    E --> F[OpenGL Graphics]
    C --> G[Media Backends]
    C --> H[Network Layer]
    
    style A fill:#e1f5ff
    style D fill:#e1f5ff
    style C fill:#ffe1e1
    style E fill:#ffe1e1
```


**Performance Bottlenecks by Layer**:

1. **JavaScript Layer**: Inefficient algorithms, excessive object creation, blocking operations
2. **Native Bridge**: Frequent JS-to-native calls, large data transfers
3. **Rendering Layer**: Deep widget hierarchies, excessive alpha blending, unoptimized animations
4. **Network Layer**: Sequential requests, no caching, large payloads
5. **Media Layer**: Codec overhead, buffer management, seeking operations

### Performance Measurement Principles

**Key Metrics to Monitor**:

- **Frame Time**: Time required to render one frame
- **Memory Usage**: RAM consumed by plugins and skins
- **Network Latency**: Time from request to response
- **CPU Usage**: Processor utilization
- **Battery Drain**: Power consumption on mobile devices

**Measurement Tools**:

```javascript
// JavaScript performance measurement
var startTime = Date.now();
performOperation();
var duration = Date.now() - startTime;
console.log('Operation took ' + duration + 'ms');

// Plugin code has no memory API; see "Memory Usage Tracking" below.
```

### Prioritize Optimization

- Profile first, then optimize the actual hotspots
- Compare the same workload before and after a change
- Avoid optimizing code without a measured bottleneck

Record the device/build, input data, cache state, and operation being measured. Keep those conditions constant when comparing changes.

Separate plugin execution time from network latency, decoding, and rendering time when investigating a slow page. Otherwise a change to one layer can be mistaken for a gain in another.

---

## Plugin Performance Optimization

### JavaScript Execution Optimization

#### Minimize Object Creation

Creating result objects is appropriate when they are the returned values. In this example, the consumer needs only each item's title and URL.

❌ **Bad Practice** - Copies fields a caller may not need:
```javascript
function processItems(items) {
    return items.map(function(item) {
        return {
            title: item.title,
            url: item.url,
            metadata: {
                year: item.year,
                rating: item.rating
            }
        };
    });
}
```

✅ **Good Practice** - Copy only the fields this consumer needs:
```javascript
function processItems(items) {
    var results = [];
    for (var i = 0; i < items.length; i++) {
        var item = items[i];
        results.push({title: item.title, url: item.url});
    }
    return results;
}
```

Duktape uses reference counting for heap objects; create only required fields and avoid pools that are not actually reused.

Pooling keeps objects reachable. Reuse is safe only after every consumer has finished with an object; otherwise later writes can change data a caller still holds.

Returning an ordinary result object gives each caller independent data. Reuse a scratch object only for synchronous work that does not retain it.

#### Optimize Loop Performance


❌ **Bad Practice** - Inefficient loop with repeated property access:
```javascript
function processData(data) {
    for (var i = 0; i < data.items.length; i++) {
        if (data.items[i].enabled && data.items[i].visible) {
            processItem(data.items[i]);
        }
    }
}
```

✅ **Good Practice** - Cache length and references:
```javascript
function processData(data) {
    var items = data.items;
    var length = items.length;
    
    for (var i = 0; i < length; i++) {
        var item = items[i];
        if (item.enabled && item.visible) {
            processItem(item);
        }
    }
}
```

Caching the array and its length avoids repeated property lookups.

#### Debounce Expensive Operations

Limit the frequency of expensive operations triggered by user input or events.

```javascript
// Debounce utility function
function debounce(func, delay) {
    var timeoutId = null;
    
    return function() {
        var context = this;
        var args = arguments;
        
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        
        timeoutId = setTimeout(function() {
            func.apply(context, args);
            timeoutId = null;
        }, delay);
    };
}

// Usage: Debounce search to avoid excessive API calls
var debouncedSearch = debounce(function(query) {
    performSearch(query);
}, 300); // Wait 300ms after user stops typing

// In search handler
function handleSearchInput(query) {
    debouncedSearch(query);
}
```


#### Async Operations and Non-Blocking Code

Plugin JavaScript does not run on the UI thread. A synchronous request still holds up plugin work, and `setTimeout` does not make it non-blocking because timer callbacks share one thread.

❌ **Bad Practice** - Waits for requests in turn:
```javascript
var http = require('movian/http');
var data = http.request(url1);
```

✅ **Good Practice** - Start requests with callbacks:
```javascript
var http = require('movian/http');

function loadContent(page) {
    // url1, url2, url3 and processData() are supplied by the plugin.
    var urls = [url1, url2, url3];
    var results = [];
    var pending = urls.length;
    var failed = false;
    page.loading = true;

    urls.forEach(function(u, i) {
        http.request(u, {}, function(err, response) {
            if (failed) return;
            if (err) {
                failed = true;
                page.error(err);
                return;
            }
            results[i] = response;
            if (--pending === 0) {
                page.loading = false;
                processData(results[0], results[1], results[2]);
            }
        });
    });
}
```

**The three requests run in parallel.**

Callbacks can finish in any order; indexed result slots preserve the URL order passed to `processData()`.

### Efficient Data Structures

Choose appropriate data structures for your use case.


**Use Objects for Fast Lookups**:

❌ **Bad Practice** - O(n) array search:
```javascript
var items = [
    { id: '1', title: 'Item 1' },
    { id: '2', title: 'Item 2' },
    // ... 1000 items
];

function findItem(id) {
    for (var i = 0; i < items.length; i++) {
        if (items[i].id === id) {
            return items[i];
        }
    }
    return null;
}
```

✅ **Good Practice** - O(1) object lookup:
```javascript
var itemsById = {
    '1': { id: '1', title: 'Item 1' },
    '2': { id: '2', title: 'Item 2' }
    // ... 1000 items
};

function findItem(id) {
    return itemsById[id] || null;
}
```

Lookup by id no longer grows with the number of items.

### Pagination and Lazy Loading

Use `page.asyncPaginator` to load another page when the user reaches the end of the current list.

```javascript
var http = require('movian/http');

function createBrowsePage(page, apiEndpoint) {
    page.type = "directory";
    page.metadata.title = "Browse Content";

    var offset = 0;
    var limit = 25;
    var isLoading = false;

    function loadMoreItems() {
        if (isLoading) return;
        isLoading = true;
        page.loading = true;

        http.request(apiEndpoint, {args: {offset: offset, limit: limit}}, function(err, response) {
            isLoading = false;
            page.loading = false;
            if (err) {
                console.error('Failed to load items: ' + err);
                page.haveMore(false);
                return;
            }
            try {
                var data = JSON.parse(response.toString());
                data.items.forEach(function(item) {
                    page.appendItem(item.url, item.type, {
                        title: item.title,
                        icon: item.thumbnail
                    });
                });
                offset += data.items.length;
                page.haveMore(data.items.length === limit);
            } catch (e) {
                console.error('Unexpected answer: ' + e);
                page.haveMore(false);
            }
        });
    }

    page.asyncPaginator = loadMoreItems;
    loadMoreItems();
}
```

The in-flight flag prevents overlapping page loads, and a short final page disables further pagination. If the first answer arrives almost at once (from the cache or a local server), the list may not be on screen yet and the first `haveMore(true)` is lost: scrolling then loads nothing. In that case call `page.haveMore(true)` once more from `setTimeout()` about half a second after the first batch.

**Benefits**:

- Loads the first page before requesting more items
- Requests the next page as the user reaches the end of the list
- Avoids scheduling additional synchronous requests with `setTimeout`


---

## UI and Skin Performance

### Widget Hierarchy Optimization

Every widget contributes layout and render work. The stock flat skin nests up to nine widget/cloner levels in `universe.view` and `pages/home.view`; remove wrappers that do nothing. Frame time also depends on the device, content, and work per frame.

Depth alone is not an FPS threshold. Keep containers needed for layout, clipping, focus, or styling; remove wrappers that only forward to one child.

❌ **Bad Practice** - 8 levels deep:
```view
widget(container_z, {
  widget(container_y, {
    widget(container_x, {
      widget(container_z, {
        widget(container_y, {
          widget(container_x, {
            widget(container_z, {
              widget(label, {
                caption: "Hello";
              });
            });
          });
        });
      });
    });
  });
});
```

✅ **Good Practice** - 2 levels deep:
```view
widget(container_y, {
  widget(label, {
    caption: "Hello";
  });
});
```

**Optimization Strategy**: Flatten hierarchies by:

1. Removing unnecessary container wrappers
2. Using layout attributes instead of nested containers
3. Combining multiple simple widgets into single complex widgets

### Conditional Rendering and Lazy Loading

Only render what's visible to the user.


✅ **Good Practice** - Conditional loading:
```view
// Load OSD only when visible
widget(loader, {
  autohide: true;
  source: select($clone.osdpage > 0, "skin://osd/osd_main.view", "");
});

// Load the settings view only while it is needed.
widget(loader, {
  autohide: true;
  source: select($ui.showSettings, "skin://pages/settings.view", "");
});

// Use translate() for multiple conditions
widget(loader, {
  autohide: true;
  source: translate($clone.osdpage, "",
                    2, "skin://osd/osd_settings_subs.view",
                    3, "skin://osd/osd_settings_audio.view",
                    4, "skin://osd/osd_settings_video.view");
});
```

An empty source avoids creating the loaded view until the condition selects it.

Use `hidden` for visibility only; changing `source` controls whether the loader creates the view. `autohide` hides the loader while it has no loaded view.

### Optimize Cloner Performance

The `cloner()` widget creates instances for each item in a collection.

❌ **Bad Practice** - Complex inline templates:
```view
cloner($self.items, container_z, {
  height: 3em;
  
  widget(container_z, {
    widget(quad, { color: 0; alpha: 0.5; });
    
    widget(container_x, {
      padding: 1em;
      spacing: 0.5em;
      
      widget(image, {
        width: 2em;
        height: 2em;
        source: $self.icon;
      });
      
      widget(container_y, {
        widget(label, { caption: $self.title; });
        widget(label, { caption: $self.subtitle; });
      });
    });
  });
});
```

✅ **Good Practice** - External templates with optimization:
```view
cloner($self.items, loader, {
  hidden: !$self.enabled;  // hides the item; it is still created
  source: "skin://items/list-item.view";
  time: 0.3;
  noInitialTransform: true;  // Skip initial animation
});
```

Fewer rendered items mean less widget work per frame; hiding an item does not skip its creation or source loading.

If a disabled item's view should not be created, select an empty source instead of hiding a loaded template:
```view
cloner($self.items, loader, {
  source: select($self.enabled, "skin://items/list-item.view", "");
});
```


### Animation Optimization

Animations can significantly impact performance if not optimized.

**Use iir() for Smooth Interpolation**:

```view
// Smooth fade with interpolation
alpha: iir($visible, 4);

// Smooth color transition
color: iir(isNavFocused(), 8, true);

// Smooth scaling
scaling: [iir($highlighted, 6), iir($highlighted, 6), 1];
```

**Animation Speed Guidelines** (the second argument is a divisor: smaller is faster):

- **Fast** (2-3): Button highlights, hover effects
- **Normal** (4-6): Fades, transitions, page changes
- **Slow** (8-16): Background changes, large movements

❌ **Bad Practice** - Too many simultaneous animations:
```view
widget(container_z, {
  alpha: iir($visible, 4);
  scaling: [iir($scale, 4), iir($scale, 4), 1];
  rotation: iir($rotation, 4);
  color: iir($color, 4, true);
  translation: [iir($x, 4), iir($y, 4), 0];
  // 5 animations on one widget - too much!
});
```

✅ **Good Practice** - Focus on key animations:
```view
widget(container_z, {
  alpha: iir($visible, 4);
  // Single, effective animation
});
```

Fewer animated properties require fewer interpolation updates per frame.

### Reduce Alpha Blending

Alpha blending (transparency) is computationally expensive.

❌ **Bad Practice** - Multiple transparent layers:
```view
widget(container_z, {
  widget(quad, { alpha: 0.9; color: 0; });
  widget(quad, { alpha: 0.8; color: 0; });
  widget(quad, { alpha: 0.7; color: 0; });
  widget(quad, { alpha: 0.6; color: 0; });
  // 4 transparent layers - expensive!
});
```

✅ **Good Practice** - Minimize transparency:
```view
widget(container_z, {
  widget(quad, { alpha: 0.8; color: 0; });
  // Single background layer
  // Opaque content on top
});
```

Removing overlapping transparent layers reduces compositing work.


### Use filterConstraint Attributes

`filterConstraintX: true` makes the parent ignore the width this widget requests; `filterConstraintY: true` does the same for height. These attributes change layout and are not performance switches.

✅ **Good Practice**:
```view
widget(container_x, {
  widget(label, {
    filterConstraintX: true;  // parent ignores this label's requested width
    caption: $self.dynamicText;
  });
  
  widget(image, {
    filterConstraintX: true;
    filterConstraintY: true;
    source: $self.thumbnail;
  });
});
```

**When to Use**:

- A child whose content size must not stretch its parent

### Image and Asset Optimization

**Choose Appropriate Formats**:

- **SVG**: Icons, logos, simple graphics (scalable, small)
- **PNG**: Screenshots, complex images with transparency
- **JPEG**: Photos, backgrounds without transparency

**Optimize Image Loading**:
```view
widget(image, {
  source: $self.metadata.icon;
  width: 10em;   // Specify dimensions
  height: 10em;
  aspectConstraint: true;  // Maintain aspect ratio
});
```

**Cache Common Assets**:
```view
// universe.view - Define once, use everywhere
$ui.iconPlay = "skin://icons/ic_play_arrow_48px.svg";
$ui.iconPause = "skin://icons/ic_pause_48px.svg";
$ui.iconSettings = "skin://icons/ic_settings_48px.svg";

// Usage in components
widget(icon, {
  source: $ui.iconPlay;  // one place to change the path
});
```

Appropriately sized images can reduce the bytes transferred and decoded.

---

## Network and I/O Optimization

### HTTP Request Optimization

Network requests are often the slowest part of plugin operations. A request without a callback blocks plugin work until it returns; use callbacks for interactive routes. The plugin HTTP API has no timeout option, so check errors and update the page accordingly.


#### Batch Requests

❌ **Bad Practice** - Sequential individual requests:
```javascript
var http = require('movian/http');

function fetchMultipleItems(ids) {
    var results = [];
    for (var i = 0; i < ids.length; i++) {
        var response = http.request(API_BASE + '/items/' + ids[i]);
        results.push(JSON.parse(response.toString()));
    }
    return results;
}
// 10 items = 10 round trips
```

✅ **Good Practice** - Batch request:
```javascript
var http = require('movian/http');

function fetchMultipleItems(ids) {
    var response = http.request(API_BASE + '/items/batch', {
        method: 'POST',
        postdata: JSON.stringify({ ids: ids }),
        headers: { 'Content-Type': 'application/json' }
    });
    return JSON.parse(response.toString());
}
// 10 items = 1 round trip (only if your server has a batch endpoint)
```

Fewer round trips are possible when the server provides a batch endpoint.

The endpoint and its request format are service-specific. If no batch endpoint exists, a client cannot merge unrelated URLs into one request.

Both examples use synchronous requests; use callbacks for interactive routes that should remain responsive while the server works.

#### Implement Smart Caching

```javascript
var Cache = {
    data: {},
    maxAge: 5 * 60 * 1000,  // 5 minutes
    maxSize: 100,
    
    get: function(key) {
        var cached = this.data[key];
        if (!cached) return null;
        
        var age = Date.now() - cached.timestamp;
        if (age > this.maxAge) {
            delete this.data[key];
            return null;
        }
        
        return cached.value;
    },
    
    set: function(key, value) {
        this.data[key] = {
            value: value,
            timestamp: Date.now()
        };
        
        this.cleanup();
    },
    
    cleanup: function() {
        var keys = Object.keys(this.data);
        if (keys.length <= this.maxSize) return;
        
        // Remove oldest entries
        var sorted = keys.sort(function(a, b) {
            return this.data[a].timestamp - this.data[b].timestamp;
        }.bind(this));
        
        var toRemove = sorted.slice(0, keys.length - this.maxSize);
        for (var i = 0; i < toRemove.length; i++) {
            delete this.data[toRemove[i]];
        }
    },
    
    clear: function() {
        this.data = {};
    }
};

// Usage
var http = require('movian/http');

function fetchData(url) {
    var cached = Cache.get(url);
    if (cached) {
        console.log('Cache hit: ' + url);
        return cached;
    }
    
    console.log('Cache miss: ' + url);
    var response = http.request(url);
    var data = JSON.parse(response.toString());
    Cache.set(url, data);
    return data;
}
```

Repeated URLs are not requested again until `maxAge` expires.

This in-memory cache is local to the plugin context. It does not persist across plugin restarts or share values with other plugin contexts.


#### Retries

The plugin API has no request timeout option, and this example does not implement a connection pool. Use asynchronous callbacks and timers instead of a busy wait.

```javascript
var http = require('movian/http');

var HttpClient = {
    maxRetries: 3,
    retryDelay: 1000,

    request: function(url, options, callback) {
        var self = this;
        var attempt = 0;

        function run() {
            http.request(url, options, function(err, response) {
                if (err && ++attempt < self.maxRetries) {
                    console.log('Request failed, retrying (' + attempt + '/' + self.maxRetries + ')');
                    setTimeout(run, self.retryDelay * Math.pow(2, attempt - 1));
                    return;
                }
                callback(err, response);
            });
        }
        run();
    }
};
```

#### Compress Request/Response Data

Set `compression: true` to request gzip. Movian decompresses gzip, not deflate; a custom `Accept-Encoding` header is unnecessary. This synchronous helper waits for the response in the plugin context, so use the callback form for slow requests.

```javascript
var http = require('movian/http');

function fetchCompressedData(url) {
    var response = http.request(url, {compression: true});
    return JSON.parse(response.toString());
}
```

Gzip can reduce transferred bytes when the server supports it.

### Persistent Storage Optimization

Use Movian's storage APIs efficiently.

```javascript
var store = require('movian/store');
var storage = store.create('my-plugin-data');

// Each property assignment is separate; the store saves the file about 5 seconds after a change.
function saveMultipleSettings(settings) {
    Object.keys(settings).forEach(function(key) {
        storage[key] = settings[key];
    });
}

// Use appropriate data types
function saveData() {
    // ✅ Store as JSON for complex objects
    storage.userData = JSON.stringify({
        preferences: userPreferences,
        history: userHistory
    });
    
    // ✅ Store primitives directly
    storage.lastUpdate = Date.now();
    storage.enabled = true;
}
```

---

## Memory Management

### Prevent Memory Leaks

Memory leaks are a common cause of performance degradation over time.


#### Unbounded Cache Growth

❌ **Bad Practice** - Unbounded cache:
```javascript
var cache = {};

function cacheData(key, data) {
    cache[key] = data;  // Never cleaned up - memory leak!
}
```

✅ **Good Practice** - Bounded cache with LRU eviction:
```javascript
var cache = {};
var cacheKeys = [];
var MAX_CACHE_SIZE = 100;

function cacheData(key, data) {
    // Add to cache
    cache[key] = {
        data: data,
        timestamp: Date.now()
    };
    
    // Track key order
    var index = cacheKeys.indexOf(key);
    if (index > -1) {
        cacheKeys.splice(index, 1);
    }
    cacheKeys.push(key);
    
    // Evict oldest if over limit
    if (cacheKeys.length > MAX_CACHE_SIZE) {
        var oldestKey = cacheKeys.shift();
        delete cache[oldestKey];
    }
}
```

#### Event Listener Cleanup

`page.onEvent()` registers a handler for events sent to the page's `eventSink` and returns no subscription handle. Its internal property subscription is destroyed with the page. Names are case-sensitive. The standard skin does not send key presses such as `Activate` or `Play` there: your own view must send the event with `deliverEvent()`. To run code when the user selects a row, use `page.appendAction(title, callback)`.

```javascript
function setupPage(page) {
    // Your own view sends it: deliverEvent($self.eventSink, "refresh")
    page.onEvent('refresh', function() {
        // Handler code
    });
}
```

Release subscriptions created separately from `page.onEvent()` according to the lifetime of the property they observe.

`page.onEvent()` is scoped to the page root. A native property subscription attached elsewhere has a different lifetime; do not expect it to be cancelled just because a route stops being visible.

For a separately created subscription, retain its handle and destroy it when the observed property or owning resource is done.

### Optimize String Operations

When building output from many fragments, collect the parts and join them once.

❌ **Bad Practice** - Repeated concatenation:
```javascript
function buildHtml(items) {
    var html = '';
    for (var i = 0; i < items.length; i++) {
        html += '<div>' + items[i].title + '</div>';  // Creates new string each time
    }
    return html;
}
```

✅ **Good Practice** - Array join:
```javascript
function buildHtml(items) {
    var parts = [];
    for (var i = 0; i < items.length; i++) {
        parts.push('<div>' + items[i].title + '</div>');
    }
    return parts.join('');  // Join the collected parts
}
```

`join('')` builds the output from collected parts instead of repeated `+=` concatenation.


### Garbage Collection Optimization

Duktape uses reference counting for heap objects. Keep only references that are needed; an object pool retains objects and is safe only when callers no longer hold them.

The example releases a scratch object only after the synchronous consumer returns. Do not return pooled objects or retain them in a result array unless ownership is transferred and the pool no longer reuses them.

```javascript
var ObjectPool = {
    pool: [],

    acquire: function() {
        return this.pool.length > 0 ? this.pool.pop() : {};
    },

    release: function(obj) {
        for (var key in obj) {
            delete obj[key];
        }
        this.pool.push(obj);
    }
};

function processItems(items) {
    for (var i = 0; i < items.length; i++) {
        var scratch = ObjectPool.acquire();
        scratch.title = items[i].title;
        scratch.url = items[i].url;
        doSomething(scratch);  // must not retain this object
        ObjectPool.release(scratch);
    }
}
```

---

## Profiling and Measurement

### JavaScript Performance Profiling

```javascript
var Profiler = {
    timers: {},
    
    start: function(label) {
        this.timers[label] = Date.now();
    },
    
    end: function(label) {
        if (!this.timers[label]) {
            console.error('Timer not found: ' + label);
            return;
        }
        
        var duration = Date.now() - this.timers[label];
        console.log('[PROFILE] ' + label + ': ' + duration + 'ms');
        delete this.timers[label];
        return duration;
    },
    
    measure: function(label, func) {
        this.start(label);
        try {
            return func();
        } finally {
            this.end(label);
        }
    }
};

// Usage
Profiler.start('fetchData');
var data = fetchData();
Profiler.end('fetchData');

// Or with measure
var result = Profiler.measure('processData', function() {
    return processData(data);
});
```

### Memory Usage Tracking

Plugin code has no `process.memoryUsage()` API. With Movian's HTTP server enabled, these endpoints expose ECMAScript context memory:

- `http://<device-ip>:42000/api/ecmascript/stats` reports current and peak bytes for each context, plus rooted ECMAScript objects and native-object counts.
- `http://<device-ip>:42000/api/ecmascript/gc` runs garbage collection in each context and returns `OK`.

A stats response includes blocks like:

```text
--- plugin-id@origin ------------------------
  Memory usage, current: 12345 bytes, peak: 23456
  Rooted Ecmascript objects: 42
```

The values are per context; use repeated readings under the same workload to compare changes.

Each `---` block is one ECMAScript context. `current` is active context memory and `peak` is its high-water value; the rooted-object count is a separate count, not a byte total.
The `/api/ecmascript/gc` endpoint invokes collection for all active contexts. Compare stats under the same workload rather than treating one collection as a standalone leak test.

These values describe ECMAScript allocations, not total process resident memory. The GC endpoint can change the sample by collecting objects, so record whether it was called.


### UI Performance Monitoring

```view
widget(label, { caption: fmt("framerate: %d", int($ui.framerate)); });
```

---

## Platform-Specific Optimizations

### TV and Set-Top Box Optimization

Movian views have no `$ui.platform` value, so a skin cannot identify a TV or set-top box directly. Adapt to view properties such as `$ui.aspect`, `$ui.width`, and `$ui.height` instead.

These values describe the view, not the device category. A desktop window and a television can have the same aspect ratio.

```view
array({
  childTilesX: $ui.aspect > 1 ? 5 : 2;
  childTilesY: 4;
  cloner($core.services.stable, container_z, {
    // item widgets
  });
});
```

The stock Flat skin uses screen aspect ratio when choosing tile counts; it does not infer a device category.

Use viewport dimensions for layout sizing and aspect ratio for tile arrangement. These conditions select layout values; they are not performance guarantees.

Use the same layout rule for a windowed desktop or a large television when their aspect ratios match. Add a user setting when a feature truly needs an explicit choice.

### Mobile Device Optimization

`$ui.aspect` can distinguish landscape from portrait layout, but it does not identify a phone. These conditions change which layout is visible.

Use the same rule for any device with that aspect ratio. Hiding a widget changes visibility, not whether a non-loader source has already been created.

For content that should not be loaded while hidden, make the source conditional on the relevant property instead of toggling `hidden`.

```view
widget(container_x, {
  hidden: $ui.aspect <= 1;
});

widget(container_y, {
  hidden: $ui.aspect > 1;
});
```

### Desktop Optimization

There is no `$ui.platform == "desktop"` test. The `blur` attribute takes a value from 0 to 1 on an image widget; a `quad` does not use it.

If an effect should be optional, drive it from a real setting or view property. Do not infer desktop hardware from screen dimensions.

`blur: 0` leaves an image sharp; values up to `1` apply more blur. Keep the effect on an image widget rather than a `quad`.

```view
widget(image, {
  source: $self.model.metadata.backdrop;
  blur: 0.5;
});
```


---

## Common Performance Mistakes

### Mistake 1: Premature Optimization

❌ **Problem**: Optimizing before identifying bottlenecks.

```javascript
// Spending hours optimizing this function
function formatTitle(title) {
    return title.toUpperCase();  // Already fast enough
}
```

✅ **Solution**: Profile first, optimize second.

```javascript
// Profile to find real bottlenecks
Profiler.start('loadPage');
loadPage();
Profiler.end('loadPage');  // Inspect the measured duration before deciding what to change.
```

### Mistake 2: Synchronous Operations in Plugin Code

❌ **Problem**: A synchronous request holds up the plugin context while it waits; it does not block the UI thread.

```javascript
var http = require('movian/http');

function loadContent(page) {
    page.loading = true;
    for (var i = 0; i < 10; i++) {
        var data = http.request(url + i);
        processData(data);
    }
    page.loading = false;
}
```

✅ **Solution**: Use callback-based requests rather than wrapping synchronous requests in `setTimeout`.

```javascript
var http = require('movian/http');

function loadContent(page) {
    var i = 0;
    page.loading = true;

    function next() {
        if (i === 10) {
            page.loading = false;
            return;
        }
        http.request(url + i, {}, function(err, response) {
            if (err) {
                page.error(err);
                return;
            }
            processData(response);
            i++;
            next();
        });
    }
    next();
}
```

### Mistake 3: Not Using Caching

❌ **Problem**: Repeated expensive operations.

```javascript
var http = require('movian/http');

function getItemDetails(id) {
    // Fetches from network every time
    var response = http.request(API_URL + '/items/' + id);
    return JSON.parse(response.toString());
}
```

✅ **Solution**: Implement caching.

```javascript
var http = require('movian/http');
var cache = {};

function getItemDetails(id) {
    if (cache[id]) {
        return cache[id];
    }
    
    var response = http.request(API_URL + '/items/' + id);
    var data = JSON.parse(response.toString());
    cache[id] = data;
    return data;
}
```

### Mistake 4: Inefficient DOM/Widget Updates

❌ **Problem**: Updating widgets in loops.

```view
// Updates layout 100 times
cloner($self.items, container_z, {
  widget(label, {
    caption: $self.title;
  });
  widget(label, {
    caption: $self.subtitle;
  });
  widget(label, {
    caption: $self.description;
  });
  // Many widgets per item
});
```

✅ **Solution**: Use efficient templates.

```view
cloner($self.items, loader, {
  source: "skin://items/efficient-item.view";
  noInitialTransform: true;
});
```


### Mistake 5: Memory Leaks

❌ **Problem**: Unbounded data structures.

```javascript
var allItems = [];

function addItem(item) {
    allItems.push(item);  // Never cleaned up
}
```

✅ **Solution**: Implement cleanup and limits.

```javascript
var allItems = [];
var MAX_ITEMS = 1000;

function addItem(item) {
    allItems.push(item);
    
    // Remove oldest items if over limit
    if (allItems.length > MAX_ITEMS) {
        allItems.shift();
    }
}

function cleanup() {
    allItems = [];
}
```

### Mistake 6: Not Debouncing User Input

❌ **Problem**: If your own view reports each keystroke to the plugin, you get one API call per key.

```javascript
function handleSearchInput(query) {
    // Called on every keystroke
    performSearch(query);  // Makes API call
}
```

✅ **Solution**: Debounce input.

```javascript
var searchTimeout = null;

function handleSearchInput(query) {
    if (searchTimeout) {
        if (searchTimeout) clearTimeout(searchTimeout);
    }
    
    searchTimeout = setTimeout(function() {
        performSearch(query);
    }, 300);  // Wait 300ms after user stops typing
}
```

---

## Performance Testing Checklist

Use this checklist to ensure optimal performance:

### Plugin Performance
- [ ] Profile code to identify bottlenecks
- [ ] Implement caching for repeated operations
- [ ] Use async patterns for long operations
- [ ] Batch network requests when possible
- [ ] Debounce user input handlers
- [ ] Implement pagination for large datasets
- [ ] Optimize loops and data structures
- [ ] Stop your timers when their owning page model is destroyed
- [ ] Limit cache size to prevent memory leaks
- [ ] Test with slow network conditions

### UI Performance
- [ ] Remove wrapper widgets that do nothing
- [ ] Use `filterConstraintX/Y` only when a child must not resize its parent
- [ ] Load expensive view sources conditionally; use `autohide: true` while no view is loaded
- [ ] Use `noInitialTransform: true` on large lists
- [ ] Avoid redundant animated properties
- [ ] Avoid overlapping transparent layers
- [ ] Optimize image formats and sizes
- [ ] Keep commonly used asset paths in one place
- [ ] Use external templates to share layout, not as a guaranteed speed optimization
- [ ] Test on target devices (TV, mobile, desktop)

### Memory Management
- [ ] Implement bounded caches with LRU eviction
- [ ] Release subscriptions created outside `page.onEvent()`
- [ ] Use object pools only when reuse is safe and justified by profiling
- [ ] Monitor memory usage during testing
- [ ] Test for memory leaks over extended use
- [ ] Limit data structure sizes
- [ ] Release resources when not needed

### Network Optimization
- [ ] Implement smart caching strategy
- [ ] Batch API requests when possible
- [ ] Enable gzip with `compression: true` when supported by the server
- [ ] Handle callback errors; `http.request` has no timeout option
- [ ] Implement retry logic with backoff
- [ ] Minimize payload sizes
- [ ] Test with slow/unreliable connections


### Performance Targets

Choose budgets for the target device and workload, then compare repeated runs with the same data and conditions.

Record the build, device, data set, and cache state with each comparison. Use the same steps before and after a change, and report memory, latency, and frame time as separate measurements.

**Plugin Measurements**:

- Startup and page-navigation duration
- Memory usage and retained objects
- Request count and response latency

**UI Measurements**:

- Frame time and layout changes
- Animation behavior on target devices

**Network Measurements**:

- Response latency, payload size, cache reuse, and concurrency

Record the request method and response status with latency. A cached response and a network response are different paths and should not be compared as the same run.

---

## Conclusion

Performance optimization is an ongoing process that requires:

1. **Measurement**: Profile and measure before optimizing
2. **Focus**: Optimize the hotspots shown by profiling
3. **Testing**: Test on target devices and conditions
4. **Iteration**: Continuously monitor and improve

Use the smallest change that addresses the measured bottleneck. Re-check correctness and user-visible behavior after changing a hot path.

Prefer a simpler implementation when the measured difference is insignificant. Re-test the same route after changing code, data flow, or skin layout.

**Key Takeaways**:

- **Plugin Development**: Use caching, async patterns, and efficient data structures
- **UI Development**: Minimize widget nesting, use lazy loading, optimize animations
- **Network**: Batch requests, implement caching, use compression
- **Memory**: Prevent leaks, use bounded caches, clean up resources
- **Platform**: Adapt optimizations for TV, mobile, and desktop

**Performance is a Feature**: Users notice slow, unresponsive applications. Investing in performance optimization improves user satisfaction and adoption.

---

## Additional Resources

### Related Documentation
- [Plugin Best Practices](../plugins/best-practices.md) - Plugin development patterns
- [Skin Performance Best Practices](skin-performance-best-practices.md) - UI optimization
- [Debugging View Files](debugging-view-files.md) - UI troubleshooting
- [GLW Architecture](../ui/glw-architecture.md) - Rendering system details
- [API Reference](../reference/api-index.md) - Complete API documentation

### Performance Tools
- Profiler utility (included in this guide)
- Movian ECMAScript memory statistics (`/api/ecmascript/stats` and `/api/ecmascript/gc`)
- View syntax check: `mdev check views --skin path/to/skin FILES...`
- Live frame-rate property: `$ui.framerate`

### Example Code
- Optimized plugin examples: `docs/plugins/examples/`
- Efficient skin templates: `docs/ui/theming/examples/`
- Documentation and offline fixture checks: `make test` (there is no separate performance test suite)

---
