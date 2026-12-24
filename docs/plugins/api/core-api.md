# Core Plugin API Reference

This document provides comprehensive reference for Movian's core plugin APIs including service registration, page management, and property system.

## Table of Contents

- [Service API](#service-api)
- [Page API](#page-api)
- [Property (Prop) API](#property-prop-api)
- [Error Handling](#error-handling)
- [Examples](#examples)

---

## Service API

The Service API allows plugins to register services that appear in Movian's main interface.

### Module: `movian/service`

**Source References:**

- Native implementation: `src/ecmascript/es_service.c`
- JavaScript wrapper: `res/ecmascript/modules/movian/service.js`

### Functions

#### `service.create(title, url, type, enabled, icon)`

Creates and registers a new service in Movian's interface.

**Parameters:**

- `title` (string): Display name for the service
- `url` (string): URL that will be opened when service is accessed
- `type` (string): Service type (e.g., 'directory', 'video', 'music')
- `enabled` (boolean): Whether the service is initially enabled
- `icon` (string, optional): Path to service icon

**Returns:**

- `Service`: Service object with control methods

**Example:**
```javascript
var service = require('movian/service');

var myService = service.create(
  'My Video Service',           // title
  'plugin:myplugin:browse',     // url
  'video',                      // type
  true,                         // enabled
  Plugin.path + 'icon.png'      // icon
);
```

**Source Reference:** `es_service_create()` in `src/ecmascript/es_service.c`

### Service Object Methods

#### `service.destroy()`

Removes the service from Movian's interface and cleans up resources.

**Example:**
```javascript
myService.destroy();
```

#### `service.enabled` (property)

The setter enables or disables the service. The current JavaScript wrapper getter calls the native getter but does not return its result, so reading `service.enabled` yields `undefined`.

**Type:** setting accepts a boolean; getter currently returns no value.

**Example:**
```javascript
// Get current state
var isEnabled = myService.enabled;

// Set enabled state
myService.enabled = false;
```

**Native setter:** `es_service_enable()` in `src/ecmascript/es_service.c`

**JavaScript `enabled` getter:** `enabled.get` in `res/ecmascript/modules/movian/service.js`

---

## Page API

The Page API provides functionality for creating and managing content pages within Movian.

### Module: `movian/page`

**Source References:**

- JavaScript implementation: `res/ecmascript/modules/movian/page.js`
- Native route handling: `src/ecmascript/es_route.c`

### Classes

#### `Page`

Represents a content page that can display items, handle navigation, and manage user interaction.

**Constructor:** Created automatically by Route handlers

**Properties:**

- `type` (string): Page type
- `metadata` (object): Page metadata under `page.model`
- `loading` (boolean): Loading state indicator under `page.model`
- `entries` (number): Counter set by the plugin; appendItem() does not update it
- `paginator` (function): Synchronous pagination callback

### Page Methods

#### `page.appendItem(url, type, metadata)`

Adds a new item to the page.

**Parameters:**

- `url` (string): Item URL for navigation
- `type` (string): Item type ('video', 'directory', 'separator', 'list', etc.)
- `metadata` (object): Item metadata

**Returns:**

- `Item`: Created item object

**Example:**
```javascript
var item = page.appendItem(
  'videoparams:' + JSON.stringify({
    sources: [{url: 'http://example.com/video.mp4'}],
    title: 'Sample Video'
  }),
  'video',
  {
    title: 'Sample Video',
    description: 'A sample video file',
    icon: 'http://example.com/thumb.jpg'
  }
);
```

**Special Behavior for Video Items:**
For items with `type: 'video'`, appendItem() binds playback information separately from `bindVideoMetadata()`. It adds `playcount`, `lastplayed` and `restartpos` (in seconds) to `item.root`. The history key is the item URL; for a `videoparams:` URL it is `canonicalUrl`, or the first source URL if there is none. See the [canonicalUrl guide](../../guides/canonical_url_developer_guide.md) (in Russian).

**Source Reference:** `Page.prototype.appendItem` in `res/ecmascript/modules/movian/page.js`

#### `page.appendAction(title, func, subtype)`

Adds an action item that executes a function when activated.

**Parameters:**

- `title` (string): Action display name
- `func` (function): Function to execute when activated
- `subtype` (string, optional): Action subtype for styling

**Returns:**

- `Item`: Created action item

**Example:**
```javascript
page.appendAction('Refresh Content', function() {
  // Reload page content
  loadContent();
}, 'refresh');
```

#### `page.appendPassiveItem(type, data, metadata)`

Adds a passive item that displays data without navigation.

**Parameters:**

- `type` (string): Item type
- `data` (any): Item data payload
- `metadata` (object): Display metadata

**Returns:**

- `Item`: Created passive item

#### `page.getItems()`

Returns a copy of items added with appendItem() and appendPassiveItem(). Action items are not listed, and flush() does not clear this array.

**Returns:**

- `Array<Item>`: Copy of items array

**Example:**
```javascript
var allItems = page.getItems();
console.log('Page has ' + allItems.length + ' items');
```

#### `page.flush()`

Removes all items from the page.

**Example:**
```javascript
page.flush(); // Removes item nodes; getItems() still contains the previously added items.
```

#### `page.error(message)`
Calling page.error(message) sets model.loading to false, model.type to "openerror", and model.error to message.toString().


Sets the page to error state with the specified message.

**Parameters:**

- `message` (string): Error message to display

**Example:**
```javascript
page.error('Failed to load content: Network timeout');
```

#### `page.redirect(url)`

Redirects the page to a new URL.

**Parameters:**

- `url` (string): Target URL

**Example:**
```javascript
page.redirect('plugin:myplugin:settings');
```

#### `page.dump()`

Dumps the page's property tree to console for debugging.

**Example:**
```javascript
page.dump(); // Print page structure to console
```

### Route Registration

#### `new page.Route(pattern, callback)`

Registers a URL route handler for the plugin.

**Parameters:**

- `pattern` (string): URL pattern to match (regex supported)
- `callback` (function): Handler function receiving (page, ...args)

**Example:**
```javascript
var route = new page.Route('^plugin:myplugin:browse:(.*)$', function(page, category) {
  page.type = 'directory';
  page.metadata.title = 'Browse ' + category;
  
  // Load and display content for category
  loadCategoryContent(page, category);
});
```

### Search Integration

#### `new page.Searcher(title, icon, callback)`

Registers a search provider that appears in Movian's global search.

**Parameters:**

- `title` (string): Search provider name
- `icon` (string): Provider icon path
- `callback` (function): Search handler receiving (page, query)

**Example:**
```javascript
var searcher = new page.Searcher(
  'My Video Search',
  Plugin.path + 'search-icon.png',
  function(page, query) {
    page.type = 'directory';
    
    // Perform search and add results
    var results = searchVideos(query);
    results.forEach(function(video) {
      page.appendItem(video.url, 'video', video.metadata);
    });
  }
);
```

---

## Property (Prop) API

The Property API provides access to Movian's property tree system for data binding and state management.

### Module: `movian/prop`

**Source References:**

- JavaScript implementation: `res/ecmascript/modules/movian/prop.js`
- Native implementation: `src/ecmascript/es_prop.c`

### Global Properties

#### `prop.global`

Access to the global property tree containing system-wide properties.

**Type:** `Object` (Proxied property object)

**Example:**
```javascript
var prop = require('movian/prop');

// Access current time
var currentTime = prop.global.clock.unixtime.valueOf();

// Access current page URL
var currentUrl = String(prop.global.navigators.current.currentpage.url);
```

### Functions

#### `prop.createRoot(name)`

Creates a new root property node.

**Parameters:**

- `name` (string, optional): Property name

**Returns:**

- `Object`: New proxied property object; read plain values with `valueOf()` or `String()`

**Example:**
```javascript
var root = prop.createRoot('mydata');
root.title = 'My Title';
root.count = 42;
```

#### `prop.makeProp(nativeProp)`

Creates a proxied version of a raw native property object.

**Parameters:**

- `nativeProp` (Object): Raw native property object

**Returns:**

- `Object`: Proxied property object with get/set handlers

**Example:**
```javascript
// Usually called internally, but can be used to wrap native props
var proxied = prop.makeProp(rawNativeProp);
```

#### `prop.subscribe(target, callback, options)`

Subscribes to property changes and events.

**Parameters:**

- `target` (Object): Property object to monitor
- `callback` (function): Callback function receiving (type, value1, value2)
- `options` (Object, optional): Subscription options

**Options:**

- `autoDestroy` (boolean): Auto-cleanup when property is destroyed
- `noInitialUpdate` (boolean): Skip initial callback invocation
- `ignoreVoid` (boolean): Ignore void/undefined values
- `actionAsArray` (boolean): Receive action events as arrays

**Returns:**

- `Object`: Subscription handle for cleanup

**Example:**
```javascript
var subscription = prop.subscribe(item.root.eventSink, function(type, value) {
  if (type === 'action' && value.indexOf('Activate') !== -1) {
    console.log('Item was activated');
  }
}, {
  autoDestroy: true,
  actionAsArray: true
});
```

#### `prop.subscribeValue(target, callback, options)`

Subscribes specifically to property value changes.

**Parameters:**

- `target` (Object): Property object to monitor
- `callback` (function): Callback receiving new value
- `options` (Object, optional): Subscription options

**Example:**
```javascript
// mySetting is returned by pluginSettings.createBool(...).
prop.subscribeValue(mySetting.model.value, function(newValue) {
  console.log('Setting changed to:', newValue);
}, {
  ignoreVoid: true,
  autoDestroy: true
});
```

#### `prop.sendEvent(target, event, data)`

Sends an event to a property's event sink.

**Parameters:**

- `target` (Object): Target property object (usually eventSink)
- `event` (string): `'redirect'` or `'openurl'`; any other value throws
- `data` (any): Event data

**Example:**
```javascript
// Redirect events are handled by the current page's event sink.
prop.sendEvent(page.root.eventSink, 'redirect', 'plugin:myplugin:settings');
```

#### `prop.setParent(child, parent)`

Attaches a property as child of another property in the tree.

**Parameters:**

- `child` (Object): Child property object
- `parent` (Object): Parent property object

**Example:**
```javascript
var item = prop.createRoot();
item.type = 'video';
item.metadata.title = 'My Video';

// Attach to page's nodes
prop.setParent(item, page.model.nodes);
```

#### `prop.print(target)`

Prints property tree structure to console for debugging.

**Parameters:**

- `target` (Object): Property object to dump

**Example:**
```javascript
prop.print(page.root); // Debug page structure
```

#### `prop.isSame(prop1, prop2)`

Compares if two property objects refer to the same native object.

**Parameters:**

- `prop1` (Object): First property object
- `prop2` (Object): Second property object

**Returns:**

- `boolean`: True if both properties refer to the same native object

**Example:**
```javascript
var isSameItem = prop.isSame(item1.root, item2.root);
```

---

## Item API

Items represent individual content entries within pages.

### Item Properties

- `root` (Object): Root property object containing all item data
- `page` (Object): Reference to parent page
- `eventhandlers` (Object): Event handler registry

### Item Methods

#### `item.bindVideoMetadata(metadata)`

Binds looked-up video metadata to the item; it does not bind playback history.

**Parameters:**

- `metadata` (Object): `filename` or `title`, and optionally `year`, `season`, `episode`, `imdb`, `duration`. Other fields are ignored, so `restartpos` or `canonicalUrl` here do not set a resume position.

**Description:**
Binds looked-up video metadata to the item's root property. Playback history is bound separately by page.appendItem() for items of type `video`.

**Example:**
```javascript
item.bindVideoMetadata({
  title: 'My Movie',
  duration: 7200,
  year: 2023
});
```

#### `item.unbindVideoMetadata()`

Removes video metadata binding and cleans up resources.

**Example:**
```javascript
item.unbindVideoMetadata();
```

#### `item.dump()`

Dumps the item's property tree to console for debugging.

**Example:**
```javascript
item.dump(); // Print item structure
```

#### `item.enable()` / `item.disable()`

Enables or disables the item in the interface.

**Example:**
```javascript
item.enable();  // Make item selectable
item.disable(); // Sets root.enabled=false; visual appearance depends on the skin.
```

#### `item.addOptAction(title, func, subtype)`

Adds an action to the item's context menu.

**Parameters:**

- `title` (string): Action display name
- `func` (function): Function to execute
- `subtype` (string, optional): Action subtype

**Returns:**

- `Object`: Option node for further customization

**Example:**
```javascript
item.addOptAction('Mark as Favorite', function() {
  markAsFavorite(item);
}, 'favorite');
```

#### `item.addOptURL(title, url, subtype)`

Adds a URL navigation option to the item's context menu.

**Parameters:**

- `title` (string): Option display name
- `url` (string): Target URL
- `subtype` (string, optional): Option subtype

**Example:**
```javascript
item.addOptURL('View Details', 'plugin:myplugin:details:' + videoId); // videoId is your own value
```

#### `item.onEvent(type, callback)`

Registers a handler for events that a view sends to the item with `deliverEvent($self, "…")`.

The standard skin does not send `Activate` for items with a URL: it opens the URL. To run code when the user selects a row, use `page.appendAction(title, callback)`.

**Parameters:**

- `type` (string): Event name to match, exactly as your view sends it
- `callback` (function): Event handler function

**Example:**
```javascript
// Your own view sends it: deliverEvent($self, "favorite")
item.onEvent('favorite', function() {
  console.log('Item was marked as favorite');
});
```

---

## Error Handling

### Common Error Patterns

#### Service Creation Errors
```javascript
try {
  var service = require('movian/service').create(
    'My Service', 'plugin:myplugin:browse', 'video', true
  );
} catch (e) {
  console.log('Failed to create service:', String(e));
}
```

#### Page Loading Errors
```javascript
function loadContent(page) {
  try {
    // fetchData is your plugin's function.
    var data = fetchData();
    data.forEach(function(item) {
      page.appendItem(item.url, item.type, item.metadata);
    });
  } catch (e) {
    page.error('Failed to load content: ' + String(e));
  }
}
```

#### Property Access Errors
```javascript
try {
  // Reading a missing property creates it rather than throwing.
  var prop = require('movian/prop');
  if (prop.has(prop.global, 'some')) {
    var value = prop.global.some;
  }
} catch (e) {
  console.log('Property access failed:', String(e));
  // Handle missing property gracefully
}
```

### Error Types

- **Resource Errors**: Service/route registration failures
- **Property Errors**: Access to a destroyed property or assignment through a value node
- **Navigation Errors**: Invalid URLs or routing failures
- **Binding Errors**: Failed property subscriptions or bindings

---

## Examples

### Complete Plugin Example

```javascript
// plugin.js - Complete plugin demonstrating core APIs

var service = require('movian/service');
var page = require('movian/page');
var prop = require('movian/prop');

// Create main service
var myService = service.create(
  'My Video Plugin',
  'plugin:myvideo:browse',
  'video',
  true,
  Plugin.path + 'icon.png'
);

// Register browse route
var browseRoute = new page.Route('^plugin:myvideo:browse$', function(page) {
  page.type = 'directory';
  page.metadata.title = 'My Videos';
  page.metadata.icon = Plugin.path + 'icon.png';
  
  // Add some sample content
  page.appendItem(
    'videoparams:' + JSON.stringify({
      sources: [{url: 'http://example.com/video1.mp4'}],
      title: 'Sample Video 1'
    }),
    'video',
    {
      title: 'Sample Video 1',
      description: 'First sample video',
      duration: 3600
    }
  );
  
function loadContent(page) {
  page.appendItem('plugin:myvideo:video:sample1', 'video', {
    title: 'Sample Video 1'
  });
}

  // Add action for refreshing
  page.appendAction('Refresh', function() {
  page.flush();
  loadContent(page);
});
});

// Register search provider
var searcher = new page.Searcher(
  'My Video Search',
  Plugin.path + 'search-icon.png',
  function(page, query) {
    page.type = 'directory';
    
    // Simulate search
    if (query.toLowerCase().indexOf('sample') !== -1) {
      page.appendItem(
        'plugin:myvideo:video:sample1',
        'video',
        {
          title: 'Sample Video Result',
          description: 'Found in search: ' + query
        }
      );
    }
  }
);

// Register an API v2 route; Route handlers receive the page and regex captures.
new page.Route("plugin:myvideo:extra:(.*)", function(page, value) {
  page.type = 'directory';
  page.metadata.title = 'Additional route: ' + value;
});

```

### Advanced Property Binding Example

```javascript
// Advanced property binding and event handling

var prop = require('movian/prop');

function createInteractiveItem(page, data) {
  var item = page.appendItem(data.url, data.type, data.metadata);
  
  // Look up the poster, description and so on; history is already bound by appendItem
  if (data.type === 'video') {
    item.bindVideoMetadata(data.metadata);
  }
  
  // Add context menu options
  item.addOptAction('Mark as Watched', function() {
    // Update watch status
    item.root.playcount = (item.root.playcount || 0) + 1;
    // lastplayed is written by the player; assigning it here is not saved.
  });
  
  item.addOptAction('Add to Favorites', function() {
    // Add to favorites list
    var favorites = getFavoritesList();
    favorites.push(data.url);
    saveFavoritesList(favorites);
  });
  
  // Handle an event your own view sends: deliverEvent($self, "favorite")
  item.onEvent('favorite', function() {
    console.log('Favorite:', data.metadata.title);
  });
  
  // Subscribe to property changes
  prop.subscribeValue(item.root.playcount, function(count) {
    console.log('Play count updated:', count);
  }, {
    ignoreVoid: true,
    autoDestroy: true
  });
  
  return item;
}
```

---

## Version Compatibility

- First supported releases for these APIs are not established by movian6 source; behavior was checked against this source only.
- Historical API differences were not established from movian6 source.

## See Also

- [HTTP API Reference](http-api.md) - Network and HTTP functionality
- [Storage API Reference](storage-api.md) - Data persistence and storage
- [Settings API Reference](settings-api.md) - Configuration management
- [Plugin Development Guide](../getting-started.md) - Getting started with plugins