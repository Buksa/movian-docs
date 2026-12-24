# Search Plugin Example

A comprehensive example demonstrating advanced search functionality in Movian plugins.

## Overview

This plugin showcases sophisticated search patterns including:

- **Multi-Source Search**: Aggregating results from multiple content sources
- **Search History**: Persistent storage of user search queries
- **Smart Suggestions**: Prefix matches from history and a fixed list
- **Result Sorting**: Relevance, year, rating, or title
- **Asynchronous Operations**: Callback-based search across simulated sources
- **Result Aggregation**: Collects callbacks from enabled sources; the cache helper below is standalone

## Features Demonstrated

### 🔍 Advanced Search Capabilities
- Multi-source search aggregation
- Configurable search sources (Movies, TV Shows, Music)
- Prefix-matched suggestions from history and a fixed list
- Search history with persistence
- Result sorting by relevance, year, rating, or title

### 💾 Data Persistence
- Search history storage using `movian/store`
- User preference persistence
- Configurable search behavior
- Standalone cache helper pattern; `main.js` does not use it

### ⚡ Asynchronous Architecture
- Callback-based search operations
- Parallel search execution across sources
- Non-blocking UI updates
- Error handling and recovery

### 🎛️ User Experience
- Intuitive search interface
- Popular search suggestions
- Category-specific search
- Search refinement options
- Loading state updates while source callbacks complete

## File Structure

```
search-plugin/
├── plugin.json          # Plugin manifest
├── main.js              # Main implementation
├── logo.png             # Not included; add one or remove "icon" from plugin.json
└── README.md            # This documentation
```

## Installation

Run the development plugin from its directory:
```bash
movian -p /path/to/search-plugin
```
"Advanced Search" appears on the home screen. Press Shift+F5 after editing.

## Configuration

Configure search behavior through: Settings → Applications and installed plugins → Search Plugin

### Search Sources
- **Search Movies**: Enable/disable movie search
- **Search TV Shows**: Enable/disable TV show search  
- **Search Music**: Enable/disable music search

### Search Behavior
- **Max Results Per Source**: Number of results from each source (5-100)
- **Save Search History**: Enable persistent search history
- **Show Search Suggestions**: Enable search suggestions
- **Default Sort Order**: Default result sorting method

## Architecture Overview

### Search Source Interface

Each source reports availability and completes through an error-first callback. This is an interface fragment; `config` is the shared object filled by settings callbacks. Call exactly once with results or an error.

- `enabled()` determines whether the aggregator starts this source.
- `options.maxResults` gives each source its per-query result limit.
- A successful callback has `(null, results)`; a failed callback receives an error.

```javascript
var searchSource = {
    name: "Source Name",
    enabled: function() {
        return config.enableSource;
    },
    search: function(query, options, callback) {
        var results = [];
        // Fill results, then call callback(null, results) or callback(error).
        callback(null, results);
    }
};
```

### Result Aggregation

This standalone aggregator passes the same options object to every source, logs failures, and retains results from successful sources. The built-in `performSearch` in `main.js` reports a source error.

- With no enabled sources, the callback receives an empty array immediately.
- Each started source must call back once so the pending count can reach zero.

```javascript
function parallelSearch(query, options, sources, callback) {
    var all = [], pending = sources.length;
    if (!pending) return callback(null, all);
    sources.forEach(function(source) {
        source.search(query, options, function(err, results) {
            if (err) console.log("Search failed for " + source.name + ": " + err.message);
            else all = all.concat(results);
            if (--pending === 0) callback(null, all);
        });
    });
}
```

### Search History Management

This fragment uses the `getSearchHistory()` helper in `main.js`. History is stored as a top-level array on `storage`, so assigning the new array schedules persistence.

- The newest query is first, and duplicate queries are removed.
- The stored list is limited to the last 50 queries.

```javascript
function addToSearchHistory(query) {
    if (!config.enableHistory) return;
    
    var history = getSearchHistory();
    
    // Remove duplicates and add to front
    history = history.filter(function(item) {
        return item.query !== query;
    });
    
    history.unshift({
        query: query,
        timestamp: Date.now(),
        count: 1
    });
    
    // Keep only last 50 searches
    storage.searchHistory = history.slice(0, 50);
}
```

## Implementation Examples

### Custom Search Source

Add a new search source for your content:

`searchSources` and `config` are declared in `main.js`; this fragment also needs an `enableMySource` setting callback. Replace the placeholder endpoint with your service.

- The placeholder response must contain an `items` array with the fields mapped below.
- The callback receives either an error or a normalized results array.

```javascript
var http = require('movian/http');

searchSources.mySource = {
    name: "My Content Source",
    enabled: function() { return config.enableMySource; },
    search: function(query, options, callback) {
        http.request('https://api.example.com/search', {
            args: { q: query, limit: options.maxResults || 20 }
        }, function(err, response) {
            if (err) return callback(new Error(err));
            var results;
            try {
                results = JSON.parse(response.toString()).items.map(function(item) {
                    return {
                        type: 'video',
                        title: item.title,
                        description: item.synopsis,
                        year: item.release_year,
                        rating: item.rating,
                        poster: item.poster_url,
                        url: item.stream_url,
                        relevance: item.score,
                        source: 'mySource'
                    };
                });
            } catch (e) {
                return callback(e);
            }
            callback(null, results);
        });
    }
};
```

### Advanced Result Filtering

This helper is optional and is not called by `main.js`; the built-in search implementation sorts results but does not filter them.

- The helper supports year bounds, minimum rating, genre, and result type.
- Add a filter step to a real source only when those fields are present.

```javascript
function filterResults(results, filters) {
    return results.filter(function(result) {
        // Year range filter
        if (filters.yearMin && result.year < filters.yearMin) return false;
        if (filters.yearMax && result.year > filters.yearMax) return false;
        
        // Rating filter
        if (filters.minRating && parseFloat(result.rating) < filters.minRating) return false;
        
        // Genre filter
        if (filters.genre && result.genre !== filters.genre) return false;
        
        // Content type filter
        if (filters.type && result.type !== filters.type) return false;
        
        return true;
    });
}
```

### Search Analytics

This fragment assumes `storage` is the object returned by `store.create(...)`. Clone it before changing nested values, then assign the clone back to `storage.searchAnalytics` so the store proxy observes the update.

- The helper counts each query and accumulates result totals by source.
- Call it from a source or route that has the query, count, and source names.

```javascript
function trackSearchAnalytics(query, resultCount, sources) {
    var analytics = JSON.parse(JSON.stringify(storage.searchAnalytics || {}));
    
    // Track popular queries
    if (!analytics.popularQueries) analytics.popularQueries = {};
    analytics.popularQueries[query] = (analytics.popularQueries[query] || 0) + 1;
    
    // Track source performance
    if (!analytics.sourceStats) analytics.sourceStats = {};
    sources.forEach(function(source) {
        if (!analytics.sourceStats[source]) {
            analytics.sourceStats[source] = { searches: 0, totalResults: 0 };
        }
        analytics.sourceStats[source].searches++;
        analytics.sourceStats[source].totalResults += resultCount;
    });
    
    storage.searchAnalytics = analytics;
}
```

## Performance Optimization

### Result Caching

This is a standalone in-memory cache helper; `main.js` does not call it.
Entries expire after ten minutes; cache keys include both the query and enabled source names.

- `getCachedResults` returns `null` when the entry has expired or has no key.
- The cache is process-local and is lost when Movian unloads the plugin.

```javascript
var searchCache = {};
var CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

function getCachedResults(query, sources) {
    var cacheKey = query + ':' + sources.join(',');
    var cached = searchCache[cacheKey];
    
    if (cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
        return cached.results;
    }
    
    return null;
}

function setCachedResults(query, sources, results) {
    var cacheKey = query + ':' + sources.join(',');
    searchCache[cacheKey] = {
        results: results,
        timestamp: Date.now()
    };
}
```

### Debounced Search

The search route's `performSearch(query, options, callback)` accepts the same callback after this delay.
`clearTimeout` cancels a pending call before the next timer is scheduled; only the latest query reaches the search function.
The default delay is 300 milliseconds.

```javascript
var searchTimeout;

function debouncedSearch(query, callback, delay) {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(function() {
        performSearch(query, {}, callback);
    }, delay || 300);
}
```

### Parallel vs Sequential Search

The main implementation starts enabled sources in parallel and waits for their callbacks. A sequential variant is not used here.
This is useful when sources are independent; each request still uses its own callback.

```javascript
function parallelSearch(query, options, sources, callback) {
    var all = [], pending = sources.length;
    if (!pending) return callback(null, all);
    sources.forEach(function(source) {
        source.search(query, options, function(err, results) {
            if (err) console.log("Search failed for " + source.name + ": " + err.message);
            else all = all.concat(results);
            if (--pending === 0) callback(null, all);
        });
    });
}
```

## Error Handling Strategies

### Graceful Degradation

The main route reports a source error. For partial results instead, use the callback aggregator shown in Result Aggregation: log a failed source, keep successful results, and call back after every source settles.
The standalone aggregator omits a failed source's results while allowing other source callbacks to complete.

### Retry Logic

Retries use the source callback contract; `1000 * retries` is linear backoff in milliseconds.
`maxRetries` counts retries after the first attempt. The last callback receives the final error if every attempt fails.
For `maxRetries = 3`, the source is called at most four times.

```javascript
function searchWithRetry(source, query, options, maxRetries, callback) {
    var retries = 0;
    function attempt() {
        source.search(query, options, function(err, results) {
            if (err && retries < maxRetries) {
                retries++;
                setTimeout(attempt, 1000 * retries);
                return;
            }
            callback(err, results);
        });
    }
    attempt();
}
```

## Testing and Validation

### Mock Search Sources

This fragment replaces an existing source's callback function while test mode is enabled.
The assignment is deliberately made to the existing source property, not a function declaration inside the conditional.

```javascript
var TEST_MODE = true;

if (TEST_MODE) {
    searchSources.movies.search = function(query, options, callback) {
        callback(null, [{
            type: 'movie',
            title: 'Test Movie: ' + query,
            description: 'Mock movie result',
            year: 2023,
            rating: '8.5',
            relevance: 0.9,
            source: 'movies'
        }]);
    };
}
```

### Performance Monitoring

Wrap a callback-based search source to measure the completed request and forward its error and results unchanged.
The wrapper does not change the source result shape and logs a warning when elapsed time exceeds five seconds.
It logs elapsed milliseconds and the number of returned results.

```javascript
function monitorSearchPerformance(searchFunction) {
    return function(query, options, callback) {
        var startTime = Date.now();
        searchFunction(query, options, function(err, results) {
            var duration = Date.now() - startTime;
            console.log("Search completed in " + duration + "ms, " +
                        (results ? results.length : 0) + " results");
            if (duration > 5000) {
                console.warn("Slow search detected: " + duration + "ms for query '" + query + "'");
            }
            callback(err, results);
        });
    };
}
```

## Compatibility

- **API Version**: 2 (ECMAScript)
- **Storage**: Uses `movian/store` for persistence
- **Network**: Built-in sources use simulated results; the custom-source snippet uses an API placeholder
- **Compatibility**: Checked against movian6 sources

## Common Use Cases

### Content Discovery Demo
- Aggregate simulated movie, TV, and music results
- Search the built-in sources from one query
- Suggest history prefixes and a fixed list of common terms

### Media Library Extension
- Replace simulated callbacks with a source for a real library
- Sort returned metadata by relevance, year, rating, or title
- Add filtering in an application-specific source

### Live Content Extension
- Adapt the callback source example to a live-content API
- Return current results through the same callback contract
- Add any required authentication in the source's settings

## Related Documentation

- [HTTP API Reference](../../api/http-api.md)
- [Storage API Reference](../../api/storage-api.md)
- [Settings API Reference](../../api/settings-api.md)
- [Page API Reference](../../api/page-api.md)
- [Plugin Best Practices](../../best-practices.md)

## License

This example is provided as documentation and may be freely used and modified.