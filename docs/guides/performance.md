# Performance Guide

Comprehensive guide to optimizing Movian plugin and UI performance.

## Overview

Performance optimization focuses on:
- Fast loading times
- Smooth UI rendering
- Efficient memory usage
- Responsive interactions
- Network efficiency

Code blocks are focused fragments, not complete plugin files; provide surrounding route values and helper functions such as `page`, `url`, and `processData`.

## Plugin Performance

### Async Operations

```javascript
var http = require('movian/http');

// Fragment inside a route; `page`, `url`, and `processData` come from the plugin.
page.loading = true;
http.request(url, {}, function(err, response) {
    page.loading = false;
    if (err) {
        page.error(err);
        return;
    }
    processData(response);
});

// This synchronous form blocks the plugin until the response arrives.
var response = http.request(url);
```

### Caching

```javascript
var cache = {};

function getCachedData(key) {
    if (cache[key]) {
        return cache[key];
    }
    
    var data = fetchData(key);
    cache[key] = data;
    return data;
}
```

### Lazy Loading

```javascript
// Fragment inside a page.Route callback; `url` is the API endpoint.
var http = require('movian/http');
var offset = 0, limit = 20, busy = false;

function loader() {
    if (busy) return;
    busy = true;
    page.loading = true;
    http.request(url, {args: {offset: offset, limit: limit}}, function(err, response) {
        busy = false;
        page.loading = false;
        if (err) {
            page.haveMore(false);
            return;
        }
        try {
            var items = JSON.parse(response.toString()).items;
            items.forEach(function(it) {
                page.appendItem(it.url, 'video', {title: it.title});
            });
            offset += items.length;
            page.haveMore(items.length === limit);
        } catch (e) {
            console.error('Unexpected answer: ' + e);
            page.haveMore(false);
        }
    });
}

page.type = 'directory';
page.asyncPaginator = loader;
loader();
```

If the first answer arrives almost at once (from the cache or a local server), the list may not be on screen yet and the first `haveMore(true)` is lost: scrolling then loads nothing. In that case call `page.haveMore(true)` once more from `setTimeout()` about half a second after the first batch.

## UI Performance

### Minimize Updates

```javascript
// Each assignment is a separate property write; an alias is not a batch update.
page.metadata.title = "Title";
page.metadata.icon = "icon.png";
page.metadata.background = "bg.jpg";
```

### Efficient Rendering

```view
// The widget remains created in the tree while it is hidden.
widget(container_x, {
    hidden: !$condition;
});

// Avoid excessive nesting
// Keep widget hierarchy shallow
```

## Database Performance

### Use Indexes

```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('cache');
db.query("CREATE TABLE IF NOT EXISTS cache(id INTEGER PRIMARY KEY, value TEXT, timestamp INTEGER)");
db.query("CREATE INDEX IF NOT EXISTS idx_timestamp ON cache(timestamp)");
```

### Query Parameters

`query()` prepares each statement and binds the values passed after the SQL string.

```javascript
db.query("SELECT value FROM cache WHERE id = ?", 1);
var row;
while ((row = db.step()) !== null) {
    console.log(row.value);
}
```

### Transactions

```javascript
db.query("BEGIN");
db.query("INSERT INTO cache(value, timestamp) VALUES(?, ?)", "a", Date.now());
db.query("INSERT INTO cache(value, timestamp) VALUES(?, ?)", "b", Date.now());
db.query("COMMIT");
```

## Network Performance

### Request Throttling

```javascript
var http = require('movian/http');
var activeRequests = 0;
// Example cap only; choose a limit for the service and workload.
var MAX_CONCURRENT = 4;

function throttledRequest(url, callback) {
    if (activeRequests >= MAX_CONCURRENT) {
        setTimeout(function() {
            throttledRequest(url, callback);
        }, 100);
        return;
    }
    
    activeRequests++;
    http.request(url, {}, function(err, response) {
        activeRequests--;
        callback(err, response);
    });
}
```

### Compression

```javascript
var http = require('movian/http');

http.request(url, {
    compression: true
});
```

## Memory Management

### Limit Cache Size

```javascript
var MAX_CACHE_SIZE = 100;

if (Object.keys(cache).length > MAX_CACHE_SIZE) {
    // Remove oldest entries
    var oldest = Object.keys(cache)[0];
    delete cache[oldest];
}
```

### Clean Up Resources

The native subscription reports property destruction. Leaving a page in navigation history does not necessarily destroy its model, so this is not a callback for every navigation.

```javascript
var prop = require('native/prop');
var timer = setInterval(refresh, 5000);   // refresh() is your function

// native/prop.subscribe reports 'destroyed' when this property is destroyed.
prop.subscribe(page.model.loading, function(op) {
    if (op === 'destroyed') clearInterval(timer);
}, {autoDestroy: true});
```

## Profiling

### Timing

```javascript
var start = Date.now();
performOperation();
console.log("Took " + (Date.now() - start) + "ms");
```

### Memory Usage

```javascript
function getCacheSize() {
    return JSON.stringify(cache).length;
}
```

## Best Practices

- Use async operations
- Cache frequently accessed data
- Minimize UI updates
- Use database indexes
- Throttle network requests
- Clean up resources
- Profile performance bottlenecks

## See Also

- [Performance API](../plugins/api/performance.md)
- [Best Practices](../plugins/best-practices.md)
- [HTTP Networking](http-networking.md)
