# Performance Optimization

Best practices for creating fast and efficient Movian plugins.

## Overview

Performance optimization focuses on:

- Fast page loading
- Efficient data processing
- Minimal memory usage
- Smooth UI updates
- Network efficiency

## Async Operations

### Use Async HTTP Requests

```javascript
// This runs in a Route handler; url and processData are plugin-defined.
var http = require('movian/http');
page.loading = true;
http.request(url, {}, function(err, response) {
    page.loading = false;
    if (!err) {
        processData(response);
    }
});

// BAD: Blocks plugin thread
var response = http.request(url);  // Synchronous
```

### Parallel Requests

```javascript
// url1, url2, and displayResults are plugin-defined.
var http = require('movian/http');
var pending = 2;
var results = {};

function checkComplete() {
    if (--pending === 0) {
        displayResults(results);
    }
}

http.request(url1, {}, function(err, response) {
    if (err) results.error1 = err;
    else results.data1 = response;
    checkComplete();
});

http.request(url2, {}, function(err, response) {
    if (err) results.error2 = err;
    else results.data2 = response;
    checkComplete();
});
```

## Caching Strategies

### Memory Cache

```javascript
var cache = {};
var CACHE_TTL = 3600000;  // Example plugin policy, not a Movian default.

function getCached(key) {
    var entry = cache[key];
    if (entry && Date.now() - entry.time < CACHE_TTL) {
        return entry.data;
    }
    return null;
}

function setCache(key, data) {
    cache[key] = {
        data: data,
        time: Date.now()
    };
}
```

### Persistent Cache

```javascript
var store = require('movian/store').create('cache');

function getCachedData(key) {
    var cached = store[key];
    if (cached) {
        var data = JSON.parse(cached);
        if (Date.now() - data.timestamp < 3600000) {
            return data.value;
        }
    }
    return null;
}

function setCachedData(key, value) {
    store[key] = JSON.stringify({
        value: value,
        timestamp: Date.now()
    });
}
```

## Data Processing

### Lazy Loading

Load the first batch yourself and let `page.asyncPaginator` load the rest.

```javascript
var pageApi = require('movian/page');
var http = require('movian/http');
var baseUrl = 'https://api.example.com/items';  // Replace with your API URL.

new pageApi.Route('myplugin:list', function(page) {
    page.type = 'directory';
    var offset = 0, busy = false;
    var limit = 20;  // Example page size, not a Movian limit.

    function loader() {
        if (busy) return;
        busy = true;
        page.loading = true;
        http.request(baseUrl, {args: {offset: offset, limit: limit}}, function(err, response) {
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

    page.asyncPaginator = loader;
    loader();
});
```

If the first answer arrives almost at once (from the cache or a local server), the list may not be on screen yet and the first `haveMore(true)` is lost: scrolling then loads nothing. In that case call `page.haveMore(true)` once more from `setTimeout()` about half a second after the first batch.

### Batch Operations

!!! warning "No transaction wrapper methods"
    The wrapper has no `begin()`, `commit()` or `rollback()` methods. It does pass SQL statements to SQLite, so use `db.query('BEGIN')`, `db.query('COMMIT')` and `db.query('ROLLBACK')` for transactions. This is source-checked, not runtime-tested.

```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('items');
db.query("CREATE TABLE IF NOT EXISTS items (value INTEGER)");
var values = [42, 43];  // Example rows supplied by your plugin.

// Group inserts in a SQLite transaction using SQL statements.
// Source-checked against es_sqlite_query() and es_sqlite_stmt_step(); not runtime-tested.
db.query("BEGIN");
try {
    for (var i = 0; i < values.length; i++) {
        db.query("INSERT INTO items VALUES (?)", values[i]);
    }
    db.query("COMMIT");
} catch (e) {
    db.query("ROLLBACK");
    throw e;
}
```

## Memory Management

### Avoid Memory Leaks

!!! warning "Not in movian6"
    `page.onDestroy()` is not part of the API. Attach subscriptions to the page property and pass `autoDestroy: true`.
```javascript
var prop = require('movian/prop');

function createPage(page) {
    prop.subscribe(page.root, function() {
        // Update page-derived state.
    }, { autoDestroy: true });
}
```

### Stop Timers with the Page

A timer keeps running after its page is gone. The native subscription reports when a property is destroyed. Leaving a page in the navigation history does not necessarily destroy its model, so this does not run on every navigation.

```javascript
var prop = require('native/prop');
var timer = setInterval(refresh, 5000);   // refresh() is your function

prop.subscribe(page.model.loading, function(op) {
    if (op === 'destroyed') clearInterval(timer);
}, {autoDestroy: true});
```

### Limit Cache Size

```javascript
var cache = {};
var MAX_CACHE_SIZE = 100;  // Example plugin policy; not a Movian limit.
var cacheKeys = [];

function setCache(key, value) {
    if (cacheKeys.indexOf(key) === -1) {
        if (cacheKeys.length >= MAX_CACHE_SIZE) {
            var oldKey = cacheKeys.shift();
            delete cache[oldKey];
        }
        cacheKeys.push(key);
    }
    cache[key] = value;
}
```

## Network Optimization

### Request Throttling

```javascript
var http = require('movian/http');
var requestQueue = [];
var activeRequests = 0;
var MAX_CONCURRENT = 4;  // Example plugin policy; not a Movian limit.

function queueRequest(url, callback) {
    requestQueue.push({url: url, callback: callback});
    processQueue();
}

function processQueue() {
    while (activeRequests < MAX_CONCURRENT && requestQueue.length > 0) {
        var req = requestQueue.shift();
        activeRequests++;
        (function(request) {
            http.request(request.url, {}, function(err, response) {
                activeRequests--;
                request.callback(err, response);
                processQueue();
            });
        })(req);
    }
}
```

### Request Deduplication

```javascript
var http = require('movian/http');
var pendingRequests = {};

function deduplicatedRequest(url, callback) {
    if (pendingRequests[url]) {
        pendingRequests[url].push(callback);
        return;
    }
    
    pendingRequests[url] = [callback];
    
    http.request(url, {}, function(err, response) {
        var callbacks = pendingRequests[url];
        delete pendingRequests[url];
        
        callbacks.forEach(function(cb) {
            cb(err, response);
        });
    });
}
```

### Compression

`compression: true` asks the server for a compressed answer:

```javascript
var http = require('movian/http');
http.request(url, {compression: true}, function(err, response) {
    // response is already unpacked
});
```

## UI Performance

### Minimize Property Updates

```javascript
// Both forms perform three property updates; the local variable only avoids repeated proxy lookups.
var metadata = page.metadata;
metadata.title = "Title";
metadata.icon = "icon.png";
metadata.background = "bg.jpg";
// There is no batch-update API.
```

### Efficient Item Creation

```javascript
// appendItem() adds one item per call; preparing the data first does not reduce that work.
items.forEach(function(item) {
    page.appendItem(item.url, "video", {title: item.title});
});
```

## Database Optimization

### Use Indexes

```javascript
// Create indexes with the SQLite wrapper's query method.
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('cache');
db.query("CREATE TABLE IF NOT EXISTS cache (key TEXT, timestamp INTEGER)");
db.query("CREATE TABLE IF NOT EXISTS history (user_id INTEGER)");
db.query("CREATE INDEX IF NOT EXISTS idx_timestamp ON cache(timestamp)");
db.query("CREATE INDEX IF NOT EXISTS idx_user_id ON history(user_id)");
```

### Parameterized Queries

```javascript
// Parameterized queries are the supported SQLite wrapper surface.
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('users');
for (var i = 0; i < 1000; i++) {
    db.query("SELECT * FROM users WHERE id = ?", i);
    var row = db.step();
    // Process row when one is returned.
}
db.close();
```

## Profiling and Measurement

### Timing Operations

```javascript
function measureTime(name, func) {
    var start = Date.now();
    var result = func();
    var elapsed = Date.now() - start;
    console.log(name + " took " + elapsed + "ms");
    return result;
}

// Usage
measureTime("Data processing", function() {
    return processLargeDataset(data);
});
```

### Memory Usage

```javascript
// Monitor cache size
function getCacheSize() {
    var size = 0;
    for (var key in cache) {
        size += JSON.stringify(cache[key]).length;
    }
    return size;
}

console.log("Cache size:", getCacheSize(), "characters in JSON strings");
```

## Best Practices

### Do's ✅

- Use async HTTP requests; SQLite and store calls are synchronous
- Cache frequently accessed data
- Use parameterized `db.query()` calls for SQLite
- Create indexes on queried columns
- Use SQL `BEGIN`, `COMMIT` and `ROLLBACK` through `db.query()` for transactions; the wrapper has no transaction methods
- Limit cache size
- Throttle network requests
- Clean up resources
- Profile performance bottlenecks

### Don'ts ❌

- Don't block with synchronous operations
- Don't make excessive HTTP requests
- Don't store large objects in memory
- Don't update UI unnecessarily
- Don't ignore cache invalidation
- Don't leak subscriptions
- Don't use SELECT * in queries
- Don't call nonexistent `db.begin()`/`commit()` methods; issue transaction SQL with `db.query()`

## See Also

- [Performance Optimization](../../guides/performance-optimization.md) - Skins, images and platforms
- [Best Practices](../best-practices.md) - Development patterns
- [HTTP API](http-api.md) - Network operations
- [SQLite API](sqlite-api.md) - Database operations
- [Storage API](storage-api.md) - Data persistence
