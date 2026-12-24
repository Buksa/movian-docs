# Content Provider Template

This API v2 template loads with `movian -p`; replace the `https://api.example.com/v1` placeholder with an endpoint that returns the documented JSON shapes before opening content routes.

A complete template for creating media content provider plugins. This template demonstrates how to fetch content from external APIs, parse responses, and present media items in Movian.

## Features

- ✅ HTTP API integration
- ✅ JSON response parsing through `api.js` and item normalization through `parser.js`; its HTML helpers are unused
- ✅ Media item presentation
- ✅ Search functionality
- ✅ Pagination support
- ✅ Error handling
- ✅ Caching strategy
- ✅ Settings integration

## File Structure

```
content-provider/
├── plugin.json          # Plugin manifest with settings
├── main.js             # Main plugin logic
├── api.js              # API client module
├── parser.js           # Content parsing module
├── logo.png            # Not included; add one or remove "icon" from plugin.json
└── README.md           # This file
```

## Use Cases

This template is perfect for:

- Video streaming services
- Podcast aggregators
- Music libraries
- News feeds
- Photo galleries
- Any content from REST APIs

## Quick Start

1. **Copy template**:
    ```bash
    cp -r content-provider/ ~/my-content-plugin/
    ```

2. **Configure API**:
    Edit `api.js` with your API endpoint:
    ```javascript
    var API_BASE = "https://api.example.com/v1";
    ```

3. **Update plugin.json**:
    - Change the plugin ID, title, synopsis, and other manifest details.
    - Settings are created in `main.js`, not declared in `plugin.json`.

4. **Implement parser**:
    Edit `parser.js` to parse your API responses

5. **Test**:
    ```bash
    movian -p ~/my-content-plugin
    ```
    The service appears on the home screen; press Shift+F5 after editing.

## Configuration

### API Settings

In `main.js`, after requiring `api`, create settings in the plugin's global settings group:
```javascript
var settings = require('movian/settings');
var api = require('./api');
var config = api.config;
settings.globalSettings(Plugin.id, "Content Provider", Plugin.path + "logo.png", "Media content provider");
settings.createString("apiKey", "API Key", "", function(v) { config.apiKey = v; });
settings.createInt("itemsPerPage", "Items Per Page", 20, 10, 100, 10, "", function(v) {
  config.itemsPerPage = v;
});
settings.createBool("enableCache", "Enable Caching", true, function(v) {
  config.enableCache = !!v;
});
settings.createMultiOpt("quality", "Video Quality", [
  ["480p", "480p"], ["720p", "720p"], ["1080p", "1080p", true], ["4K", "4K"]
], function(v) { config.quality = v; });
```
`itemsPerPage` controls category page size, `enableCache` toggles the in-memory response cache, and `quality` is passed to `api.getStreamUrl()` when item details do not contain a direct stream URL.

### Custom Categories

In `main.js`, edit the `categories` array inside the `:start` route and add matching titles in `getCategoryTitle()`.

## API Integration
The examples below are fragments for the existing route and API helpers; fill in the marked placeholders before using them.

The snippets below assume these API v2 modules are required once in `main.js`:
```javascript
var http = require('movian/http');
var html = require('movian/html');
```

### Making Requests

```javascript
// GET request
var response = http.request(url, {
  method: 'GET',
  headers: {
    'User-Agent': 'Movian Plugin',
    'Authorization': 'Bearer ' + apiKey
  }
});

// POST request
var response = http.request(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  postdata: JSON.stringify({ query: searchTerm })
});
```

### Parsing Responses

```javascript
// JSON parsing
var data = JSON.parse(response.toString());

// HTML parsing
var dom = html.parse(response.toString());
var items = dom.root.getElementByTagName('div');
```

## Content Types

### Video Items

```javascript
page.appendItem(videoUrl, "video", {
  title: "Video Title",
  icon: thumbnailUrl,
  description: "Video description",
  duration: 3600,  // seconds
  year: 2024
});
```

### Directory Items

```javascript
page.appendItem(PREFIX + ":category:" + id, "directory", {
  title: "Category Name",
  icon: iconUrl
});
```

### Playable Items

```javascript
page.appendItem("videoparams:" + JSON.stringify({
  title: "Video Title",
  canonicalUrl: PREFIX + ":video:" + id,
  sources: [{
    url: streamUrl,
    mimetype: "video/mp4"
  }]
}), "video", {
  title: "Video Title",
  icon: thumbnailUrl
});
```

## Advanced Features

### Pagination

```javascript
function loadPage(page, pageNum) {
  var offset = (pageNum - 1) * ITEMS_PER_PAGE;
  var url = API_BASE + "/items?offset=" + offset;
  
  var response = http.request(url);
  var data = JSON.parse(response.toString());
  
  data.items.forEach(function(item) {
    page.appendItem(/* ... */);
  });
  
  // Add "Load More" if more items exist
  if (data.hasMore) {
    page.appendItem(PREFIX + ":page:" + (pageNum + 1), "directory", {
      title: "Load More..."
    });
  }
}
```

### Caching

```javascript
var cache = {};
var CACHE_DURATION = 3600; // 1 hour

function getCachedData(key) {
  if (cache[key] && (Date.now() - cache[key].time) < CACHE_DURATION * 1000) {
    return cache[key].data;
  }
  return null;
}

function setCachedData(key, data) {
  cache[key] = {
    data: data,
    time: Date.now()
  };
}
```

### Search Implementation

The following is a fragment of `main.js`; it uses the existing `api` and `addMediaItem` helpers.

```javascript
new page.Route(PREFIX + ":search:(.*)$", function(page, query) {
  page.type = "directory";
  try { query = decodeURIComponent(query); } catch (e) {}
  page.metadata.title = "Search: " + query;
  var results = api.search(query);
  results.forEach(function(item) { addMediaItem(page, item); });
  page.loading = false;
});

new page.Searcher(PLUGIN_NAME, logo, function(page, query) {
  page.appendItem(PREFIX + ":search:" + encodeURIComponent(query), "directory", {
    title: "Search " + query
  });
  page.entries = 1;
  page.loading = false;
});
```

## Error Handling

```javascript
function safeRequest(url) {
  try {
    var response = http.request(url, { noFail: true });
    if (response.statuscode >= 400) {
      throw new Error("HTTP " + response.statuscode);
    }
    return response;
  } catch(e) {
    console.error("Request failed:", e.message);
    return null;
  }
}
```

## Testing

1. **Test API connection**:
    ```javascript
    console.log("Testing API...");
    var response = http.request(API_BASE + "/test");
    console.log("Status:", response.statuscode);
    ```

2. **Validate JSON**:
    ```javascript
    try {
      var data = JSON.parse(response.toString());
      console.log("Valid JSON, items:", data.length);
    } catch(e) {
      console.error("Invalid JSON:", e.message);
    }
    ```

3. **Check item rendering**:
    - Open plugin in Movian
    - Verify items appear correctly
    - Test navigation and playback

## Performance Tips

1. **Lazy loading**: Load content only when needed
2. **Caching**: Cache API responses
3. **Pagination**: Don't load all items at once
4. **Thumbnails**: Use appropriate image sizes
5. **Timeouts**: `http.request` has no timeout option.

## Troubleshooting

**No items appear:**

- Check API response format
- Verify parsing logic
- Check console logs

**Slow loading:**

- Implement caching
- Reduce items per page
- Optimize API requests

**Playback fails:**

- Verify video URL format
- Check mimetype
- Test URL in browser

## Resources

- **HTTP API**: `docs/plugins/api/http-api.md`
- **Parsing**: `docs/plugins/best-practices.md`
- **Examples**: `docs/plugins/examples/content-provider/`
