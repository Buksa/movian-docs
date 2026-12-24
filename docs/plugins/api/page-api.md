# Page API Reference

The Page API is the core interface for creating and managing pages in Movian plugins. Pages represent navigable screens that display content to users.
Metadata display depends on the skin: values such as `rating`, `genre`, `tagline`, `track` and `year` are shown only when the active skin reads them.


## Overview

Pages in Movian are created through route handlers and can display various types of content including:

- Directory listings
- Video/audio items
- Search results
- Settings pages
- Custom UI views

## Creating Pages

### Route Registration

```javascript
new page.Route(pattern, handler);
```

**Parameters:**

- `pattern` (string): regular expression anchored at the start; add `$` for a full-URL match. Registering the same pattern twice throws.
- `handler` (function): Function called when route is accessed

**Example:**

```javascript
new page.Route("myplugin:start", function(page) {
  page.type = "directory";
  page.metadata.title = "My Plugin";
  page.loading = false;
});
```

### Route Patterns

#### Simple Routes

```javascript
new page.Route("myplugin:home", function(page) {
  // Handle myplugin:home
});
```

#### Wildcard Routes

```javascript
new page.Route("myplugin:category:(.*)", function(page, categoryId) {
  // categoryId contains the matched wildcard
  page.metadata.title = "Category: " + categoryId;
});
```

#### Multiple Wildcards

```javascript
new page.Route("myplugin:item:(.*):(.*)", function(page, type, id) {
  // type and id contain matched wildcards
  console.log("Type:", type, "ID:", id);
});
```

#### When Two Routes Match

Movian opens the route with the longest plain text before its first special character (`( ) [ ] * ? + $`). The order in your file does not matter:

```javascript
new page.Route("myplugin:item:(.*)", showItem);
new page.Route("myplugin:item:new", showNewItem); // wins for myplugin:item:new
```

If that plain text is equally long, the route registered **last** wins. Do not rely on this; make the addresses different.

A pattern is fixed at the start but open at the end: `myplugin:start` also opens for `myplugin:started`. Add `$` to stop there: `myplugin:start$`.

## Page Object

### Properties

#### page.type

Sets the page type, which determines how content is displayed.

```javascript
page.type = "directory";  // List of items
page.type = "video";      // Video player
page.type = "image";      // Image viewer
// The type must have a matching skin view; "audio" is not in the bundled flat skin.
```

**Valid Types:**

- `"directory"` - Item list/grid
- `"video"` - Video playback
- `"audio"` - No page view is bundled in the flat skin
- `"image"` - Image display
- `"raw"` - Custom GLW view

#### page.contents

Specifies how items are organized on the page.

```javascript
page.model.contents = "grid";  // Also: images, album, artist, tvseason, searchresults
```

#### page.loading

Controls the loading indicator.

```javascript
page.loading = true;   // Show loading spinner
page.loading = false;  // Hide loading spinner
```

**Important:** Always set to `false` when done loading content.

#### page.metadata

Object containing page metadata.

```javascript
page.metadata.title = "Page Title";
page.metadata.icon = "http://example.com/icon.png";
page.metadata.background = "http://example.com/bg.jpg";
page.metadata.logo = Plugin.path + "logo.png";
```

**Metadata Properties:**

- `title` (string): Page title
- `icon` (string): Page icon URL
- `background` (string): Background image URL
- `logo` (string): Logo image URL
- `glwview` (string): Custom view file path

#### page.entries

A writable counter on the page root; appendItem() does not update it.

```javascript
page.entries = 25;  // Your counter; appendItem() does not update it.
```

### Methods

#### page.appendItem()

Adds an item to the page.

```javascript
page.appendItem(url, type, metadata);
```

**Parameters:**

- `url` (string): Item URL/route
- `type` (string): Item type
- `metadata` (object): Item metadata

**Item Types:**

- `"video"` - Video item
- `"audio"` - Audio item
- `"directory"` - Subdirectory
- `"separator"` - Visual separator
- `"label"` - Text label

**Example:**

```javascript
page.appendItem("myplugin:video:123", "video", {
  title: "Video Title",
  icon: "http://example.com/thumb.jpg",
  duration: 3600,
  description: "Video description"
});
```

#### page.appendPassiveItem()

Adds a non-interactive item (for display only).

```javascript
page.appendPassiveItem(type, data, metadata);
```

**Example:**

```javascript
page.appendPassiveItem("label", null, {
  title: "Information text"
});
```

#### page.appendAction()

Adds an action button to the page.

```javascript
page.appendAction(title, func, subtype);
```

**Parameters:**

- `title` (string): Button text
- `func` (function): Called on activation
- `subtype` (string, optional): Action discriminator

**Example:**

```javascript
page.appendAction("Refresh", function() {
  page.flush();
  loadContent(page);  // your function that repopulates the page
});
```

#### page.dump()

Dumps page information to console (debugging).

```javascript
page.dump();
```

#### page.error()

Displays an error message on the page.

```javascript
page.error(message);
```

**Example:**

```javascript
try {
  // Load content
} catch(e) {
  page.error("Failed to load content: " + String(e));
}
```

#### page.redirect()

Redirects to another page.

```javascript
page.redirect(url);
```

**Example:**

```javascript
page.redirect("myplugin:home");
```

## Page Events

### onEvent Handler

Handle page-specific events.

```javascript
page.onEvent("refresh", function() {
  // "refresh" must be sent by your own view with deliverEvent().
  loadContent(page);
});
```

The core does not emit `"refresh"`, `"back"` or `"search"`; use your own event names or core action names delivered to the page event sink.

## Item Metadata

### Video Items

```javascript
var videoMetadata = {
  title: "Video Title",
  icon: "http://example.com/thumb.jpg",
  description: "Video description",
  duration: 3600,  // seconds
  year: 2023,
  genre: "Action",
  rating: 8.5,
  tagline: "Movie tagline"
};
```

### Audio Items

```javascript
var audioMetadata = {
  title: "Song Title",
  artist: "Artist Name",
  album: "Album Name",
  icon: "http://example.com/cover.jpg",
  duration: 240,
  year: 2023,
  track: 5
};
```

### Directory Items

```javascript
var directoryMetadata = {
  title: "Folder Name",
  icon: "http://example.com/folder.png",
  description: "Folder description"
};
```

## Advanced Features

### Pagination

For in-place loading, set `page.paginator = function() { /* append next items */ return hasMore; };` For asynchronous pagination, set `page.asyncPaginator` and call `page.haveMore(more)` when the request completes; also call `page.haveMore(true)` to start pagination. A `page.haveMore(true)` sent before the list is on screen is lost, so delay it when the data is ready at once. For a poster grid, `mdev pagination` from the SDK copies a tested pager into your plugin: see [Pagination and Caching](../../guides/pagination-and-caching.md) (in Russian).

```javascript
new page.Route("myplugin:list:(.*)", function(page, offset) {
  offset = parseInt(offset) || 0;
  var limit = 20;
  
  // hasMoreItems comes from your data source.
  var hasMoreItems = true;
  // Load items
  for (var i = 0; i < limit; i++) {
    page.appendItem(/* ... */);
  }
  
  // Route to another page; this is a link, not in-place pagination.
  if (hasMoreItems) {
    page.appendItem("myplugin:list:" + (offset + limit), "directory", {
      title: "Load More..."
    });
  }
  
  page.loading = false;
});
```

### Search Integration

```javascript
new page.Route("myplugin:search:(.*)", function(page, query) {
  page.metadata.title = "Search: " + query;
  
  // Perform search
  var results = searchContent(query);
  
  results.forEach(function(item) {
    page.appendItem(item.url, "video", item);
  });
  
  page.loading = false;
});
```

### Custom Views

```javascript
new page.Route("myplugin:custom", function(page) {
  page.type = "directory";
  page.metadata.glwview = Plugin.path + "views/custom.view";
  
  // Page data accessible in view file
  page.metadata.customData = {
    items: [],
    config: {}
  };
  
  page.loading = false;
});
```

### Async Content Loading

```javascript
new page.Route("myplugin:async", function(page) {
  page.type = "directory";
  page.metadata.title = "Loading...";
  page.loading = true;
  
  // Simulate async operation
  setTimeout(function() {
    page.metadata.title = "Content Loaded";
    
    // Add items
    page.appendItem(/* ... */);
    
    page.loading = false;
  }, 1000);
});
```

#### After the User Presses Back

Back does not destroy the page: Movian keeps it for Forward, `prop.isZombie()` stays `false`, and there is no "page closed" event. A timer or a late answer still runs. That is harmless when it only fills the old page, but not when it opens a dialog, starts playback or moves to another page.

Before such an action, check that this page is still on screen. The address alone is not enough: the user may have opened the same address again, so count the visits too:

```javascript
var page = require("movian/page");
var popup = require("movian/popup");
var prop = require("movian/prop");

// Subscribe once, when the plugin loads.
var currentUrl = null;
prop.subscribeValue(prop.global.navigators.current.currentpage.url, function(url) {
  currentUrl = url;
});
var visits = {}; // how many times each address was opened

new page.Route("myplugin:movie:(.*)", function(page, id) {
  var myUrl = "myplugin:movie:" + id;
  var visit = visits[myUrl] = (visits[myUrl] || 0) + 1;
  page.type = "directory";
  page.loading = false;

  setTimeout(function() {
    // The user has left, or opened this address again
    if (currentUrl !== myUrl || visits[myUrl] !== visit) return;
    popup.notify("Next episode is ready", 5);
  }, 4000);
});
```

### Dialogs Stop the Whole Plugin

`popup.message()` and `popup.textDialog()` wait for the user. Until the dialog is closed, nothing else in your plugin runs: no timers, no other pages. So:

- Set `page.loading = false` and add the rows **before** you show a dialog. Otherwise the page keeps its spinner behind it.
- Never open one at the top of the plugin file.
- The Cancel button is selected first, so an accidental press changes nothing.
- For news that needs no answer, use `popup.notify()`. It returns at once.

```javascript
var popup = require("native/popup");

new page.Route("myplugin:clear", function(page) {
  page.type = "directory";
  page.metadata.title = "History";
  page.loading = false;

  if (popup.message("Clear the history?", true, true)) { // OK and Cancel buttons
    popup.notify("History cleared", 3);
  }
});
```

## Best Practices

### Error Handling

Always handle errors gracefully:

```javascript
new page.Route("myplugin:content", function(page) {
  try {
    page.loading = true;
    
    var data = fetchData();
    
    data.forEach(function(item) {
      page.appendItem(item.url, "video", item);
    });
    
  } catch(e) {
    page.error("Failed to load content: " + String(e));
  } finally {
    page.loading = false;
  }
});
```

### Performance

- Set `page.loading = false` as soon as possible
- Load items incrementally for large lists
- Cache data when appropriate
- Avoid blocking operations in route handlers

### User Experience

- Provide meaningful titles and descriptions
- Use appropriate icons and thumbnails
- Show loading indicators for slow operations
- Handle empty results gracefully

```javascript
if (items.length === 0) {
  page.appendPassiveItem("label", null, {
    title: "No items found"
  });
}
```

## Examples

### Simple Video List

```javascript
new page.Route("myplugin:videos", function(page) {
  page.type = "directory";
  page.metadata.title = "Videos";
  
  var videos = [
    { id: "1", title: "Video 1", thumb: "http://..." },
    { id: "2", title: "Video 2", thumb: "http://..." }
  ];
  
  videos.forEach(function(video) {
    page.appendItem("myplugin:play:" + video.id, "video", {
      title: video.title,
      icon: video.thumb
    });
  });
  
  page.loading = false;
});
```

### Category Browser

```javascript
new page.Route("myplugin:categories", function(page) {
  page.type = "directory";
  page.metadata.title = "Categories";
  
  var categories = ["Action", "Comedy", "Drama"];
  
  categories.forEach(function(cat) {
    page.appendItem("myplugin:category:" + cat, "directory", {
      title: cat,
      icon: Plugin.path + "icons/" + cat.toLowerCase() + ".png"
    });
  });
  
  page.loading = false;
});
```

## See Also

- [Core API](core-api.md)
- [HTTP API](http-api.md)
- [Settings API](settings-api.md)
- [Plugin Examples](../examples/README.md)
