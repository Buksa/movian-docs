# Content Provider Plugin Example

An example media content provider for Movian. It uses an API placeholder, callback-configured settings, an in-memory cache, pagination, and search.

## Overview

This plugin showcases advanced content provider patterns including:

- **HTTP API Integration**: Synchronous `http.request` calls against the placeholder `https://api.example.com`
- **Caching**: An in-memory LRU cache with a fixed five-minute lifetime and 100-entry limit
- **Error Handling**: Route errors and user-facing messages for authentication, rate limits, and invalid JSON
- **Pagination**: A simulated asynchronous “Popular Content” page and a second page for movies
- **Media Metadata**: Movie and TV-show metadata generated from API-shaped sample data
- **Search**: Search across `/posts` and `/albums`, with relevance sorting and cached results
- **Settings**: API key, cache toggle, and page size, stored in callback-populated variables
- **Initialization Timing**: Logs elapsed time from plugin startup to the end of initialization
- **Resource Cleanup**: Movian releases the plugin's routes, services, and timers on unload

## Features Demonstrated

### 🌐 Advanced HTTP API Integration
- JSON requests use the `Accept` header and request compression
- Up to three attempts for transport failures and HTTP 5xx responses; `Core.sleep` waits in seconds
- HTTP status failures are checked after `noFail: true` returns the response
- An optional Bearer token is read from the API Key setting and stored as ordinary plugin settings
- `http.request` has no timeout option; requests without a callback block
- HTTP 401 and 429 errors receive specific messages; other failures use a general message
- URL query parameters are encoded by `utils.buildUrl`
- Requests are made directly with `http.request`; there is no HTTP Inspector hook in this example
- Transport exceptions are caught and retried before a route displays an error

### 💾 Advanced Caching System
- LRU (Least Recently Used) cache implementation with automatic eviction
- Fixed five-minute cache lifetime and 100-entry limit; only the enable/disable toggle is configurable
- Route-specific cache keys
- Cached values are reused while they are younger than five minutes
- Expired entries are deleted when read; a timer also removes expired entries
- Initialization logs the configured limits; it does not track cache hit/miss totals
- Entries store data, timestamp, and last-access time for LRU eviction

### 📺 Media Content Management
- Movie and TV show categorization
- Rich metadata handling (year, rating, genre, duration, etc.)
- Poster and backdrop values are generated as sample URLs; their availability is not guaranteed
- TV-show metadata includes season and episode counts; the detail route displays sample episodes
- Movie and episode items use a sample video URL; its availability is not guaranteed
- Content is transformed from API-shaped objects; `sanitizeText` converts to a string and truncates to 500 characters

### 🔍 Search and Discovery
- Search filters sample posts and albums by title/body text and sorts matches by relevance
- Search results open movie or TV-show detail routes
- The landing page and empty-result page include fixed suggested queries
- Search terms are URI-encoded when building routes and decoded with a fallback
- Trending items are generated from comment-shaped API data

### ⚡ Performance Features
- The “Popular Content” route uses a timer and `asyncPaginator`; its data is generated locally
- The movie page links to a route that loads the next slice from `/posts`
- The page-size setting accepts values from 5 to 100
- Routes set `loading` to false after successful loading and report failures through page errors
- Utility functions format values, build URLs, and copy selected object properties

### 🛠️ Professional Code Organization
- Modular utility functions for maximum reusability
- Centralized content transformation with validation
- Consistent error handling patterns across all routes
- Plugin manifest integration with proper metadata
- Settings callbacks populate the `config` object; only the integer setting has a numeric range
- Data transformation and page presentation are separated into helper functions and routes
- Logs report startup, settings changes, request activity, and initialization elapsed time

## Architectural Patterns Demonstrated

### 🏗️ Plugin Architecture Best Practices

This example demonstrates the architecture patterns used by this plugin:

#### 1. **Centralized Configuration Management**
```javascript
// All configuration in one place
var PLUGIN_PREFIX = 'content-provider';
var API_BASE_URL = 'https://api.example.com'; // placeholder; use an API with the documented response shapes
var CACHE_DURATION = 5 * 60 * 1000;
var MAX_CACHE_ENTRIES = 100;
```

#### 2. **HTTP Request Options**
```javascript
// Request options are set directly in makeRequest() through movian/http.
var requestOptions = {
    noFail: true,
    compression: true,
    headers: { 'Accept': 'application/json' }
};
```

#### 3. **Bounded Retry Logic**
```javascript
// Fragment: makeRequest() below uses this synchronous retry loop.
for (var attempt = 1; ; attempt++) {
    var response = null;
    var failure = null;
    try {
        response = http.request(url, requestOptions);
    } catch (error) {
        failure = error;
    }
    if (response && response.statuscode < 500) break;
    if (attempt >= maxRetries) {
        throw failure || new Error("HTTP error: " + response.statuscode);
    }
    Core.sleep(attempt); // seconds
}
```

#### 4. **LRU Cache Implementation**
```javascript
// Memory-efficient caching with automatic cleanup
function setCachedData(key, data) {
    var cacheKeys = Object.keys(cache);
    if (cacheKeys.length >= MAX_CACHE_ENTRIES) {
        var oldestKey = cacheKeys.reduce(function(oldest, current) {
            return cache[current].lastAccess < cache[oldest].lastAccess ? current : oldest;
        });
        delete cache[oldestKey];
    }
    var now = Date.now();
    cache[key] = { data: data, timestamp: now, lastAccess: now };
}
```

#### 5. **Content Validation Pipeline**
```javascript
// Fragment: posts and validateContent() are supplied by the surrounding route.
movies = posts.map(function(post) {
    try {
        return transformToMovie(post);
    } catch (error) {
        return null;
    }
}).filter(function(movie) {
    return movie && validateContent(movie, 'movie');
});
```

#### 6. **Centralized Error Handling**
```javascript
// Fragment matching main.js: the two recognized HTTP statuses get specific text.
function handlePageError(page, error, context) {
    console.error("Error in " + (context || "unknown context") + ": " + error.message);
    var userMessage = "An error occurred";
    if (error.message.indexOf('HTTP error: 401') !== -1) {
        userMessage = "Authentication failed. Please check your API key.";
    } else if (error.message.indexOf('HTTP error: 429') !== -1) {
        userMessage = "Too many requests. Please wait a moment and try again.";
    }
    page.error(userMessage);
    page.loading = false;
}
```

### 🎯 Plugin Patterns

#### Pattern 1: **Service Registration** (Standard Pattern)
```javascript
// Create main service entry point
service.create(plugin.title, PLUGIN_PREFIX + ":start", "video", true, Plugin.path + "logo.png");
```

#### Pattern 2: **Settings Management**
```javascript
// Fragment: these callbacks initialize the configuration used by the routes.
var config = {};
settings.createString("apiKey", "API Key", "", function(value) {
    config.apiKey = value;
});
settings.createBool("enableCache", "Enable Caching", true, function(value) {
    config.enableCache = value;
});
settings.createInt("itemsPerPage", "Items Per Page", 20, 5, 100, 5, "", function(value) {
    config.itemsPerPage = value;
});
```

#### Pattern 3: **Route Organization** (Scalable Structure)
```javascript
// Hierarchical route structure
PLUGIN_PREFIX + ':start'           // Main menu
PLUGIN_PREFIX + ':movies'          // Category pages
PLUGIN_PREFIX + ':movie:123'       // Individual items
PLUGIN_PREFIX + ':search:query'    // Search results
```

#### Pattern 4: **Async Pagination** (Performance Pattern)
```javascript
// Fragment: loadMoreContent appends items before reporting whether more remain.
page.asyncPaginator = loadMoreContent;
loadMoreContent();
```

#### Pattern 5: **Search Integration** (User Experience)
```javascript
// Global search integration
new page.Searcher(plugin.title, Plugin.path + "logo.png", function(page, query) {
    page.appendItem(PLUGIN_PREFIX + ':search:' + encodeURIComponent(query), "directory", {
        title: 'Search "' + query + '" in ' + plugin.title
    });
    page.entries = 1;
    page.loading = false;
});
```

## File Structure

```
content-provider/
├── plugin.json          # Plugin manifest
├── main.js              # Main implementation
├── logo.png             # Empty placeholder; replace with a valid image if desired
└── README.md            # This documentation
```

## Installation

Run the example as a plugin using its folder:

```sh
movian -p /path/to/content-provider
```

“Content Provider Plugin Example” appears on the home page. The repository's `logo.png` is an empty placeholder; no usable image is included.


## Configuration

The plugin includes several configurable settings:

- **API Key**: Optional Bearer token stored as a normal plugin setting (not encrypted by this example)
- **Enable Caching**: Toggle caching on/off for performance
- **Items Per Page**: Number of items to load per page (5-100)

Access settings through: Settings → Applications and installed plugins → Content Provider Plugin Example.

## Code Architecture

### Utility Functions

```javascript
var utils = {
    formatDuration: function(seconds) {
        if (!seconds) return '';
        var hours = Math.floor(seconds / 3600);
        var minutes = Math.floor((seconds % 3600) / 60);
        var secs = seconds % 60;
        
        if (hours > 0) {
            return hours + 'h ' + minutes + 'm';
        }
        return minutes + 'm ' + secs + 's';
    },
    
    buildUrl: function(endpoint, params) {
        var url = API_BASE_URL + endpoint;
        if (params) {
            var queryString = [];
            for (var key in params) {
                if (params.hasOwnProperty(key)) {
                    queryString.push(encodeURIComponent(key) + '=' + encodeURIComponent(params[key]));
                }
            }
            if (queryString.length > 0) {
                url += '?' + queryString.join('&');
            }
        }
        return url;
    },
    
    sanitizeText: function(text) {
        if (!text) return '';
        return String(text).substring(0, 500);
    },

    extend: function(target, source) {
        for (var key in source) {
            if (source.hasOwnProperty(key)) target[key] = source[key];
        }
        return target;
    }
};
```

### HTTP Request Helper

```javascript
function makeRequest(url, options) {
    var maxRetries = 3;
    var requestOptions = {
        noFail: true,
        compression: true,
        headers: { 'Accept': 'application/json' }
    };

    if (config.apiKey && config.apiKey.trim()) {
        requestOptions.headers['Authorization'] = 'Bearer ' + config.apiKey.trim();
    }
    if (options) {
        var headers = utils.extend(requestOptions.headers, options.headers || {});
        utils.extend(requestOptions, options);
        requestOptions.headers = headers;
    }

    for (var attempt = 1; ; attempt++) {
        var response = null;
        var failure = null;
        try {
            response = http.request(url, requestOptions);
        } catch (e) {
            failure = e;
        }

        if (response && response.statuscode < 500) break;
        if (attempt >= maxRetries) {
            throw failure || new Error("HTTP error: " + response.statuscode);
        }
        Core.sleep(attempt); // seconds
    }

    if (response.statuscode >= 400) {
        throw new Error("HTTP error: " + response.statuscode);
    }

    var responseText = response.toString();
    if (!responseText || responseText.trim() === '') {
        throw new Error("Empty response from server");
    }
    return JSON.parse(responseText);
}
```

### Content Transformation

```javascript
function transformToMovie(post) {
    return {
        id: post.id,
        title: utils.sanitizeText(post.title),
        description: utils.sanitizeText(post.body),
        year: 2020 + (post.id % 5),
        rating: (7.0 + (post.id % 30) / 10).toFixed(1),
        genre: ["Action", "Drama", "Comedy", "Thriller", "Sci-Fi"][post.id % 5],
        poster: "https://via.placeholder.com/300x450/0066cc/ffffff?text=Movie+" + post.id,
        duration: 90 + (post.id % 60) // Generated in minutes; video metadata uses seconds
    };
}
```

### Caching Implementation

```javascript
var cache = {};
var CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Fragment: config is populated by the settings callbacks shown above.
function getCachedData(key) {
    if (!config.enableCache) return null;

    var cached = cache[key];
    if (cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
        cached.lastAccess = Date.now();
        return cached.data;
    }
    if (cached) delete cache[key];
    return null;
}

// Fragment: main.js evicts the oldest lastAccess entry before this insertion.
function setCachedData(key, data) {
    if (!config.enableCache) return;
    var now = Date.now();
    cache[key] = { data: data, timestamp: now, lastAccess: now };
}
```

### Async Content Loading

```javascript
new page.Route(PLUGIN_PREFIX + ':popular', function(page) {
    page.type = "directory";
    page.metadata.title = "Popular Content";
    var offset = 0;
    var itemsPerPage = config.itemsPerPage || 20;

    function loadMoreContent() {
        setTimeout(function() {
            if (offset >= 100) {
                page.haveMore(false);
                return;
            }

            var startId = offset + 1;
            var endId = Math.min(offset + itemsPerPage, 100);
            for (var i = startId; i <= endId; i++) {
                var isMovie = i % 2 === 0;
                var route = isMovie ? PLUGIN_PREFIX + ":movie:" + i :
                                      PLUGIN_PREFIX + ":show:" + i;
                page.appendItem(route, isMovie ? "video" : "directory", {
                    title: (isMovie ? "Popular Movie " : "Popular Show ") + i
                });
            }

            offset = endId;
            page.haveMore(offset < 100);
        }, 1500);
    }

    page.asyncPaginator = loadMoreContent;
    loadMoreContent();
});
```

### Trending Content Implementation

```javascript
new page.Route(PLUGIN_PREFIX + ':trending', function(page) {
    page.type = "directory";
    page.metadata.title = "Trending Now";
    
    try {
        var cacheKey = "trending_content";
        var cachedData = getCachedData(cacheKey);
        
        var trendingItems;
        if (cachedData) {
            trendingItems = cachedData;
        } else {
            var comments = makeRequest(utils.buildUrl('/comments', { _limit: 15 }));
            
            trendingItems = comments.map(function(comment, index) {
                var isMovie = index % 3 !== 0;
                var baseItem = isMovie ? 
                    transformToMovie({ id: comment.id, title: comment.name, body: comment.body }) :
                    transformToTVShow({ id: comment.id, title: comment.name });
                
                return {
                    id: baseItem.id,
                    title: baseItem.title,
                    description: utils.sanitizeText(comment.body),
                    type: isMovie ? 'movie' : 'show',
                    trendingRank: index + 1
                };
            });
            
            setCachedData(cacheKey, trendingItems);
        }
        
        // The route and item type are selected from each transformed item.
        trendingItems.forEach(function(item) {
            var route = item.type === 'movie' ?
                PLUGIN_PREFIX + ":movie:" + item.id :
                PLUGIN_PREFIX + ":show:" + item.id;
            page.appendItem(route, item.type === 'movie' ? "video" : "directory", {
                title: "#" + item.trendingRank + " " + item.title,
                description: item.description.substring(0, 100) + "..."
            });
        });

        page.loading = false;
    } catch (error) {
        page.error("Failed to load trending content: " + error.message);
    }
});
```

## API Integration Examples

### Real-World API Integration

To integrate with a real API service, modify the request helper:

```javascript
// Example: TMDB API Integration
var TMDB_BASE_URL = 'https://api.themoviedb.org/3';
// Fragment inside the plugin: config.apiKey comes from the settings callback.

function fetchMovies(page) {
    var url = TMDB_BASE_URL + '/movie/popular';
    return makeRequest(url, {
        args: {
            api_key: config.apiKey,
            page: page || 1
        }
    });
}

function fetchMovieDetails(movieId) {
    var url = TMDB_BASE_URL + '/movie/' + movieId;
    return makeRequest(url, {
        args: {
            api_key: config.apiKey,
            append_to_response: 'credits,videos'
        }
    });
}
```

### Content Transformation

Transform API responses to Movian format:

```javascript
function transformMovie(apiMovie) {
    return {
        title: apiMovie.title,
        description: apiMovie.overview,
        year: parseInt(apiMovie.release_date.split('-')[0], 10),
        rating: apiMovie.vote_average * 10, // Convert to Movian's 0-100 scale
        genre: apiMovie.genres.map(function(g) { return g.name; }).join(', '),
        poster: 'https://image.tmdb.org/t/p/w500' + apiMovie.poster_path,
        backdrop: 'https://image.tmdb.org/t/p/w1280' + apiMovie.backdrop_path
    };
}
```

## Error Handling Patterns

### Network Error Handling

```javascript
// Fragment: url, page, and makeRequest() come from the surrounding route.
try {
    var data = makeRequest(url);
    // Process data
} catch (error) {
    if (error.message.indexOf('HTTP error: 401') !== -1) {
        page.error("Authentication failed. Please check your API key.");
    } else if (error.message.indexOf('HTTP error: 429') !== -1) {
        page.error("Rate limit exceeded. Please try again later.");
    } else {
        page.error("Failed to load content: " + error.message);
    }
}
```

### Cache Expiration and Network Errors

`getCachedData` deletes expired values before returning. The routes in this example do not retain a stale copy as a network-error fallback; they report the request failure with `page.error`.

## Performance Optimization

### Efficient Pagination

```javascript
// Load content in batches
var BATCH_SIZE = 20;
var currentBatch = 0;

// Fragment: fetchBatch(), displayBatch(), and page are supplied by surrounding code.
function loadBatch() {
    var start = currentBatch * BATCH_SIZE;
    var end = start + BATCH_SIZE;
    var cacheKey = 'batch_' + currentBatch;
    var cached = getCachedData(cacheKey);

    if (cached) {
        displayBatch(cached);
        currentBatch++;
        return;
    }

    fetchBatch(start, end, function(error, data) {
        if (error) {
            page.error(error.message);
            return;
        }
        setCachedData(cacheKey, data);
        displayBatch(data);
        currentBatch++;
    });
}
```

### Memory Management

```javascript
// Clean old cache entries
function cleanCache() {
    var now = Date.now();
    for (var key in cache) {
        if ((now - cache[key].timestamp) > CACHE_DURATION) {
            delete cache[key];
        }
    }
}

// Run cleanup periodically
setInterval(cleanCache, 10 * 60 * 1000); // Every 10 minutes
```

## Testing and Validation

### API Response Validation

```javascript
function validateMovieData(movie) {
    if (!movie.title || typeof movie.title !== 'string') {
        throw new Error('Invalid movie title');
    }
    
    if (movie.year && (movie.year < 1900 || movie.year > new Date().getFullYear() + 5)) {
        console.warn('Suspicious movie year: ' + movie.year);
    }
    
    if (movie.rating && (movie.rating < 0 || movie.rating > 100)) {
        movie.rating = Math.max(0, Math.min(100, movie.rating));
    }
    
    return movie;
}
```

### Plugin Testing

```javascript
// Test mode for development
var TEST_MODE = false; // Set to true for testing

if (TEST_MODE) {
    // Fragment: getMockData is supplied by the local test fixture.
    makeRequest = function(url, options) {
        return getMockData(url);
    };
}
```

## Compatibility

- **API Version**: 2 (ECMAScript)
- **Network**: Configure a service that returns the JSON shapes used by these routes.

## Common Issues and Solutions

### Authentication Problems
- Verify API key is correctly configured in settings
- Check API key permissions and rate limits
- Ensure proper header format for authentication

### Caching Issues
- Reload the plugin with Shift+F5 to clear its in-memory cache
- The cache uses fixed route-specific keys, a five-minute lifetime, and a 100-entry limit
- The cache toggle does not clear existing entries

### Network Requests
- `http.request` has no timeout option, and a request without a callback blocks
- The helper retries transport failures and HTTP 5xx responses up to three times
- Check Movian's log for request and route errors

## Common Pitfalls and Anti-Patterns

### ❌ What NOT to Do

#### 1. **Blocking Operations**
```javascript
// BAD: Synchronous operations that block UI
for (var i = 0; i < 1000; i++) {
    processItem(i); // Blocks UI thread
}

// GOOD: Async processing with batching
function processBatch(items, callback) {
    setTimeout(function() {
        var batch = items.splice(0, 20);
        batch.forEach(processItem);
        if (items.length > 0) {
            processBatch(items, callback);
        } else {
            callback();
        }
    }, 10);
}
```

#### 2. **Memory Leaks**
```javascript
// BAD: Unlimited cache growth
cache[key] = data; // Never cleaned up

// GOOD: The main.js cache tracks lastAccess and evicts its oldest entry.
var cacheKeys = Object.keys(cache);
if (cacheKeys.length >= MAX_CACHE_ENTRIES) {
    var oldestKey = cacheKeys.reduce(function(oldest, current) {
        return cache[current].lastAccess < cache[oldest].lastAccess ? current : oldest;
    });
    delete cache[oldestKey];
}
```

#### 3. **Poor Error Handling**
```javascript
// BAD: Generic error messages
try {
    loadPage();
} catch (error) {
    page.error("Error occurred");
}

// GOOD: Specific, actionable error messages
try {
    loadPage();
} catch (error) {
    if (error.message.indexOf('network') !== -1) {
        page.error("Network connection failed. Please check your internet connection.");
    }
}
```

#### 4. **Inefficient API Usage**
```javascript
// BAD: Multiple API calls for related data
var movie = getMovie(id);
var director = getDirector(movie.directorId);
var cast = getCast(movie.id);

// GOOD: Batch requests or use APIs that return related data
var movieDetails = getMovieWithDetails(id); // Includes director and cast
```

#### 5. **Unsafe Data Handling**
```javascript
// BAD: Using external data without validation
page.appendItem(movie.url, "video", {
    title: movie.title // Could be undefined or malicious
});

// GOOD: Validate and sanitize all external data
page.appendItem(movie.url, "video", {
    title: utils.sanitizeText(movie.title) || "Unknown Title"
});
```

### ✅ Best Practices Summary

1. **Always validate external data** before using it
2. **Implement proper caching** with size limits and TTL
3. **Use retry logic** for network requests
4. **Provide user-friendly error messages** with actionable advice
5. **Log important events** for debugging
6. **Clean up resources** to prevent memory leaks
7. **Use consistent naming conventions** throughout the plugin
8. **Implement proper settings management** with validation
9. **Handle edge cases** gracefully
10. **Test with poor network conditions** and invalid data

## Troubleshooting

### Plugin Not Loading
- Check that all files are in the correct directory structure
- Verify `plugin.json` syntax is valid JSON
- Check Movian logs for JavaScript errors
- Confirm `plugin.json` declares ECMAScript API version 2 and inspect Movian's log for load errors
- Verify all required modules are available

### Network Issues
- Verify internet connection is working
- Replace `https://api.example.com` with a service that returns the documented response shapes
- Look for firewall or proxy blocking requests
- Check Movian's network settings

### Performance Issues
- Disable caching temporarily to test if cache is causing issues
- Reduce items per page in settings
- Check available memory if cache grows too large
- Monitor network request frequency

### Content Not Displaying
- Inspect the response format using the API service's own tools; Movian is not a browser
- Verify content transformation functions handle edge cases
- Look for missing or malformed metadata fields
- Test with different content types (movies vs TV shows)

### Development and Testing

#### Development Tips
- Enable debug logging: `console.log()` statements appear in Movian logs
- Replace `makeRequest` with a test stub only in a local development copy
- Test error conditions by temporarily breaking API URLs
- Validate JSON responses before parsing
- Monitor memory usage during development
- Test with different network conditions (slow, intermittent)

#### Testing Checklist

**Functionality Testing:**

- [ ] Plugin loads without errors
- [ ] All routes work correctly
- [ ] Search functionality returns relevant results
- [ ] Pagination works properly
- [ ] Settings are saved and applied correctly
- [ ] Cache improves performance on repeated requests

**Error Handling Testing:**

- [ ] Transport and HTTP failures are handled with the helper's retry limit
- [ ] Invalid API responses don't crash the plugin
- [ ] Authentication failures show appropriate messages
- [ ] Rate limiting is handled properly
- [ ] Malformed data is validated and rejected

**Performance Testing:**

- [ ] Large result sets don't block the UI
- [ ] Memory usage stays within reasonable bounds
- [ ] Cache cleanup prevents memory leaks
- [ ] Async operations don't cause race conditions

**User Experience Testing:**

- [ ] Loading states are shown appropriately
- [ ] Error messages are user-friendly and actionable
- [ ] Navigation is intuitive and consistent
- [ ] Content displays correctly with proper metadata

#### Validation Tools

The plugin runs inside Movian's ECMAScript runtime, not Node.js. Inspect Movian's log and the page state to diagnose a cache or route issue; `process.memoryUsage()` and `gc()` are not part of this example's runtime API.

## Related Documentation

- [HTTP API Reference](../../api/http-api.md)
- [Settings API Reference](../../api/settings-api.md)
- [Page API Reference](../../api/page-api.md)
- [Plugin Best Practices](../../best-practices.md)
- [Plugin Architecture Guide](../../architecture.md)

## License

This example is provided as documentation and may be freely used and modified.