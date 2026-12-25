# Frequently Asked Questions (FAQ)

**Source revision:** movian6, commit 08cbfc5fd

## Overview

This FAQ addresses common questions from developers working with Movian. For specific error messages and troubleshooting procedures, see the [Troubleshooting Reference](troubleshooting.md).

## Quick Navigation

- [General Questions](#general-questions)
- [Getting Started](#getting-started)
- [Plugin Development](#plugin-development)
- [View Files & UI](#view-files--ui)
- [Build & Installation](#build--installation)
- [Platform-Specific](#platform-specific)
- [Performance & Optimization](#performance--optimization)
- [Architecture & Design](#architecture--design)

---

## General Questions

### What is Movian?

Movian is a cross-platform media player with a powerful plugin system and customizable UI. It supports:

- **Multiple platforms**: Linux, macOS, Android, Raspberry Pi, PlayStation 3
- **Plugin architecture**: JavaScript-based extensions for content providers
- **Custom UI**: Skins defined by view files and resource files
- **Media playback**: FFmpeg/libav and platform decoders
- **Network protocols**: HTTP, HTTPS, WebSocket, and more

**Key Features**:

- GLW rendering through the graphics backend selected by the build
- SQLite database for persistent storage
- Built-in HTTP client and HTML parser
- Property-based reactive UI system


### How is Movian different from other media players?

Player comparisons depend on the device, enabled codecs, and use case.

### What programming languages do I need to know?

**For Plugin Development**:

- **JavaScript (ES5)**: Primary language for plugins
- **JSON**: Plugin manifests and configuration
- **HTML/XML**: Content parsing (optional)

**For UI Customization**:

- **View file syntax**: JavaScript-like declarative UI language
- **GLW attributes**: Understanding of layout, styling, and positioning in view files

**For Core Development**:

- **C**: Core application and native modules
- **OpenGL**: Graphics rendering (advanced)
- **Platform APIs**: System programming for supported platforms

**Learning Path**:

- Beginners: Start with JavaScript plugins
- Intermediate: Add custom view files and UI
- Advanced: Contribute to C/C++ core


### Where can I get help?

**Official Resources**:

- **Documentation**: This documentation site (you're here!)
- **Source Code**: https://github.com/andoma/movian
- **Issue Tracker**: GitHub Issues for bug reports

**Community Resources**:

- **Plugin Examples**: Study existing plugins in the repository
- **Source Analysis**: Read the Movian source code

**Best Practices for Getting Help**:

1. Check this FAQ and [Troubleshooting Guide](troubleshooting.md) first
2. Search existing GitHub issues
3. Provide minimal reproducible examples
4. Include Movian version, platform, and error logs
5. Show what you've already tried

---

## Getting Started

### How do I start developing for Movian?

**Quick Start Path**:

1. **Install Movian**: Follow the [Installation Guide](../installation/README.md)
2. **Choose Your Focus**:
    - **Plugins**: Read [Plugin Architecture](../plugins/architecture.md)
    - **UI/Themes**: Read [View Files Syntax](../ui/view-files/syntax-reference.md)
    - **Core**: Read [Architecture Overview](../architecture/overview.md)
3. **Study Examples**:
    - Plugin: [Hello World Example](../plugins/examples/hello-world/README.md)
    - UI: [Basic Layout Example](../ui/examples/basic-layout.view)
4. **Build Something**: Start with a simple plugin or view file
5. **Test and Iterate**: Use Movian's built-in debugging tools

**Recommended First Projects**:

- Simple content provider plugin (RSS feed reader)
- Custom page layout for existing plugin
- Theme color customization


### What's the fastest way to create a plugin?

**5-Minute Plugin**:

1. **Create plugin directory**:
```bash
mkdir my-plugin
cd my-plugin
```

2. **Create plugin.json**:
```json
{
  "id": "my_plugin",
  "version": "1.0.0",
  "type": "ecmascript",
  "apiversion": 2,
  "file": "plugin.js",
  "title": "My Plugin",
  "synopsis": "A simple plugin",
  "description": "My first Movian plugin",
  "author": "Your Name",
  "homepage": "https://example.com"
}
```

3. **Create plugin.js** (API v2):
```javascript
var service = require('movian/service');
var page = require('movian/page');
var route = Plugin.id + ':start';

service.create('My Service', route, 'video', true, null);

new page.Route(route, function(page) {
  page.type = 'directory';
  page.metadata.title = 'My Plugin';
  page.appendPassiveItem('label', null, { title: 'It works' });
  page.loading = false;
});
```

4. **Run it**: `movian -p /path/to/my-plugin`

See [Plugin Examples](../plugins/examples/README.md) for more complete implementations.

### Why do routes use `Plugin.id`?

Movian identifies a plugin as its manifest `id` plus its `origin`, exposed to the plugin as `Plugin.id`. Use that value as the route prefix so a service and its `page.Route` refer to the same plugin-owned URL:

```javascript
var page = require('movian/page');
var route = Plugin.id + ':catalog';

new page.Route(route, function(page) {
  page.type = 'directory';
  page.metadata.title = 'Catalog';
  page.loading = false;
});
```

When the route is added to the main menu, pass the same `route` string to `service.create()`. A hard-coded route prefix can collide with another plugin's routes.

### Do I need to compile Movian to develop plugins?

**No!** Plugins are JavaScript files that run in Movian's runtime.

**Development Workflow**:

1. Write JavaScript plugin code
2. Start `movian -p /path/to/my-plugin`
3. After a change, restart or reload the plugin
4. Test and debug

**When You DO Need to Compile**:

- Modifying core C/C++ code
- Adding new native APIs
- Platform-specific features
- Performance-critical operations

**Plugin Development is Interpreted**:

- No compilation step
- Fast iteration cycle
- Easy debugging with console.log()
- Supported targets include Linux, macOS, Android, Raspberry Pi, and PlayStation 3


### Where do I put my plugin files?

**During development**, keep the plugin in any folder and start `movian -p /path/to/plugin`.

**Installed plugins** are stored as ZIP files under `~/.hts/showtime/mrp/installed/` (Linux and macOS). Movian manages this directory; do not copy files there by hand.

**Plugin Directory Structure**:
```
plugins/
└── my-plugin/
    ├── plugin.json          # Required: Plugin manifest
    ├── plugin.js            # Required: Main plugin code
    ├── logo.png             # Optional: Plugin icon
    ├── views/               # Optional: Custom view files
    │   └── page.view
    └── lib/                 # Optional: Helper modules
        └── utils.js
```



---

## Plugin Development

### What JavaScript version does Movian support?

**ECMAScript 5 (ES5)** is the primary supported version.

**Supported Features**:

- ✅ Functions, objects, arrays
- ✅ Closures and callbacks
- ✅ JSON parsing
- ✅ Regular expressions
- ✅ try/catch error handling
- ✅ setTimeout/setInterval

**NOT Supported**:

- ❌ ES6+ features (arrow functions, classes, `let`; `const` is accepted but not block-scoped, so write `var`)
- ❌ async/await
- ❌ Promises (use callbacks instead)
- ❌ Modules (use require() instead)
- ❌ Template literals

**Code Style**:
```javascript
// ✅ Use ES5 syntax
var myFunction = function(param) {
  return param + 1;
};
```

<!-- not-es5: shows syntax that fails -->
```javascript
// ❌ Don't use ES6+
const myFunction = (param) => param + 1;
```


### How do I debug my plugin?

**Debugging Techniques**:

1. **Console Logging**:
```javascript
console.log("Debug message:", variable);
console.error("Error occurred:", error);
```

2. **Check Movian Logs**:
```bash
# Linux
tail -f ~/.cache/movian/log/movian-0.log

# macOS
tail -f ~/Library/Caches/Movian/log/movian-0.log
```

3. **Try-Catch Blocks**:
```javascript
try {
  // Your code
  var result = riskyOperation();
} catch (e) {
  console.error("Error:", e.message);
  console.error("Stack:", e.stack);
}
```

4. **Property Inspection**:
```javascript
// Dump object properties
for (var key in obj) {
  console.log(key + ":", obj[key]);
}
```

5. **Network Debugging**:
```javascript
var http = require('movian/http');

// Inside a function that receives url
var response = http.request(url);
console.log("Status:", response.statuscode);
console.log("Headers:", JSON.stringify(response.headers));
console.log("Body:", response.toString());
```

**Common Debug Patterns**:

- Add logging at function entry/exit
- Log API responses before parsing
- Validate data types before operations
- Use descriptive error messages

See [Debugging Plugins](../guides/debugging-plugins.md) for more techniques.


### How do I make HTTP requests in plugins?

**Basic HTTP Request**:
```javascript
var http = require('movian/http');
var url = 'https://api.example.com/data';
var response = http.request(url, {
  headers: {
    'User-Agent': 'Movian Plugin/1.0'
  }
});

if (response.statuscode < 400) { // 0 and 304 mean a cached answer
  var data = JSON.parse(response.toString());
  console.log(data);
}
```

**POST Request with Data**:
```javascript
var http = require('movian/http');
var url = 'https://api.example.com/data';
var response = http.request(url, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  // A string body is text/plain unless Content-Type is set.
  postdata: JSON.stringify({ key: 'value' })
});
console.log(response.statuscode);
```

**Asynchronous Request**:
```javascript
var http = require('movian/http');

function getJson(url, callback) {
  http.request(url, { noFail: true }, function(err, response) {
    if (err) {
      callback(err);
      return;
    }
    if (response.statuscode < 200 || response.statuscode >= 300) {
      callback(new Error('HTTP ' + response.statuscode));
      return;
    }
    var data;
    try {
      data = JSON.parse(response.toString());
    } catch (e) {
      callback(e);
      return;
    }
    callback(null, data);
  });
}

getJson('https://api.example.com/data', function(err, data) {
  if (err) {
    console.error(String(err));
    return;
  }
  console.log(data);
});
```

**Error Handling**:
```javascript
var http = require('movian/http');

function getData(url) {
  try {
    var response = http.request(url, { noFail: true });
    if (response.statuscode >= 400) { // 0 and 304 mean a cached answer
      throw new Error('HTTP ' + response.statuscode);
    }
    return response.toString();
  } catch (e) {
    console.error('Request failed:', e.message);
    return null;
  }
}
```

**Best Practices**:

- Always set User-Agent header
- Use a callback for asynchronous requests; a request without a callback blocks the plugin's JavaScript context
- `cacheTime`, when set, is a number of seconds
- With the default `noFail: false`, HTTP error statuses throw; set `noFail: true` to inspect the response status.
- A callback receives an error for a failed request and a response for a completed request.
- Parse responses safely
- Cache responses when possible

See [HTTP API Reference](../plugins/api/http-api.md) for complete documentation.


### How do I parse HTML/XML in plugins?

**HTML Parsing with Gumbo**:
```javascript
var html = require('movian/html');
var http = require('movian/http');
var response = http.request('https://example.com/videos');
var dom = html.parse(response.toString());

var titles = dom.root.getElementByClassName('title');
for (var i = 0; i < titles.length; i++) {
  console.log(titles[i].textContent);
}
```

**XML Parsing**:
```javascript
var xml = require('movian/xml');
var http = require('movian/http');
var response = http.request('https://example.com/feed.xml');
var doc = xml.parse(response.toString());
var channel = doc.rss.channel;
var items = channel.filterNodes('item');
for (var i = 0; i < items.length; i++) {
  var title = String(items[i].title);
  var link = String(items[i].link);
  console.log(title, link);
}
```

**JSON Parsing** (simplest):
```javascript
var http = require('movian/http');
var response = http.request('https://api.example.com/data');
var data = JSON.parse(response.toString());
console.log(data.results[0].title);
```

The HTTP body is read with `response.toString()`. `html.parse()` returns a document with `root`; its `getElementByClassName()` method returns an array of nodes. `xml.parse()` exposes element names as properties, and `filterNodes()` selects repeated child nodes.

**Parsing Tips**:

- Use `JSON.parse()` for JSON responses.
- For HTML, use `movian/html` and its class or tag lookup methods.
- For XML, access elements by name and use `filterNodes()` for repeated children.
- Handle malformed responses with `try/catch`.

See [HTTP API Documentation](../plugins/api/http-api.md) for parsing examples.


### How do I store persistent data?

**Key-Value Store** (simple data):
```javascript
var store = require('movian/store').create('prefs');

store.username = 'john';
store.settings = JSON.stringify({ theme: 'dark' });

var username = store.username;
var settings = JSON.parse(store.settings || '{}');
```

**SQLite Database** (complex data):
```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('videos');

db.query('CREATE TABLE IF NOT EXISTS videos (id INTEGER PRIMARY KEY, title TEXT, url TEXT)');
db.query('INSERT INTO videos (title, url) VALUES (?, ?)', 'Video Title', 'https://example.com/video.mp4');
db.query('SELECT * FROM videos WHERE title LIKE ?', '%search%');
for (var row = db.step(); row; row = db.step()) {
  console.log(row.title);
}
db.close();
```

**Settings API** (user preferences):
```javascript
var settings = require('movian/settings');
var group = new settings.globalSettings(Plugin.id, 'My Plugin', null, 'Options');

var apiKey = '';
var cacheEnabled = true;

group.createString('apiKey', 'API Key', '', function(v) {
  apiKey = v;
});

group.createBool('enableCache', 'Enable Cache', true, function(v) {
  cacheEnabled = v;
});
```

**Storage Comparison**:

- **store**: Simple key-value data persisted by plugin key
- **movian/sqlite**: Relational data and queries
- **settings**: User-configurable preferences

See [Storage API Reference](../plugins/api/storage-api.md) for details.

`store` keeps simple plugin data as properties. SQLite is appropriate when data needs tables and queries; `query()` executes SQL and `step()` reads rows from a `SELECT`. The settings group methods create user-editable controls and call the supplied callback when a setting changes.



### How do I create pages and navigation?

**Basic Page Creation**:
```javascript
var page = require('movian/page');
new page.Route(Plugin.id + ':start', function(page) {
  page.type = 'directory';
  page.metadata.title = 'My Plugin';
  page.appendPassiveItem('label', null, { title: 'It works' });
  page.loading = false;
});
```

**Service Registration** (adds to main menu - API v2):
```javascript
var service = require('movian/service');

service.create('My Service', Plugin.id + ':start', 'video', true, null);
```

**Navigation Patterns**:
```javascript
// Fragment: fetchItems() and getVideoUrl() are plugin-defined functions.
var page = require('movian/page');

// Category -> Items
new page.Route(Plugin.id + ':category:(.*)', function(page, category) {
  page.type = 'directory';
  page.metadata.title = category;

  var items = fetchItems(category);
  items.forEach(function(item) {
    page.appendItem(item.url, 'video', {
      title: item.title,
      icon: item.thumbnail
    });
  });
  page.loading = false;
});

// Video playback
new page.Route(Plugin.id + ':video:(.*)', function(page, videoId) {
  page.type = 'video';
  page.source = 'videoparams:' + JSON.stringify({
    sources: [{
      url: getVideoUrl(videoId)
    }]
  });
  page.loading = false;
});
```

See [Page API Reference](../plugins/api/page-api.md) for complete documentation.


### What are the page item helpers?

`page.appendItem(url, type, metadata)` creates a navigable item and returns its `Item`. For a video item, Movian uses the URL or `videoparams:` value to open playback. `page.appendPassiveItem(type, data, metadata)` creates an item that does not navigate. `page.appendAction(title, callback, subtype)` adds an action whose callback runs on activation.

A service-backed route can expose passive information and an action:

```javascript
var service = require('movian/service');
var page = require('movian/page');
var url = Plugin.id + ':tools';

service.create('Tools', url, 'video', true, null);

new page.Route(url, function(page) {
  page.type = 'directory';
  page.metadata.title = 'Tools';
  page.appendPassiveItem('label', null, { title: 'Information' });
  page.appendAction('Refresh', function() {
    console.log('Refresh activated');
  });
  page.loading = false;
});
```

Each helper attaches the new item to the page's item list. Use `appendItem()` when selecting an entry should open another route or media URL; use a passive item for display-only information.

### How do I add page items incrementally?

`page.paginator` is a function that appends the next batch of entries. Keep the current offset in the route callback's closure and return whether more entries remain. This fragment expects `items` to be an array of objects with `url` and `title` fields:

```javascript
function addNextBatch(page, items) {
  var offset = 0;
  page.paginator = function() {
    var batch = items.slice(offset, offset + 20);
    batch.forEach(function(item) {
      page.appendItem(item.url, 'video', { title: item.title });
    });
    offset += batch.length;
    return offset < items.length;
  };
  page.paginator();       // first batch
  page.loading = false;
}
```

`page.metadata` describes the page itself, while the third argument to `appendItem()` describes one entry. A view that clones page nodes can read item metadata with `$self.metadata` and open the selected item URL with `navOpen($self.url)`.

For example, a page can publish one video entry:

```javascript
var page = require('movian/page');

new page.Route(Plugin.id + ':videos', function(page) {
  page.type = 'directory';
  page.metadata.title = 'Videos';
  page.appendItem('https://example.com/video.mp4', 'video', {
    title: 'Example video'
  });
  page.loading = false;
});
```

The example URL is a placeholder; replace it with a media URL that the player can open.

`appendItem()` takes its metadata as the third argument. A `video` item can use a direct media URL or a `videoparams:` URL containing a `sources` array. `appendAction()` is useful for commands such as refresh or playback controls; its callback runs when the item is activated. The stock skin does not send `Activate` to `page.onEvent` or `item.onEvent`; use `page.appendAction(title, callback)` for a plugin menu action.

---

## View Files & UI

### What are view files?

**View files** are declarative UI definitions using a JavaScript-like syntax. They define the visual layout and behavior of Movian's interface.

**Key Concepts**:

- **Widgets**: UI components (containers, labels, images, etc.)
- **Properties**: Widget attributes (width, color, alignment, etc.)
- **Expressions**: Dynamic values using variables and functions
- **Events**: User interaction handlers

**Simple Example**:
```view
widget(container_x, {
  spacing: 1em;
  
  widget(label, {
    caption: "Hello World";
    color: "#FFFFFF";
  });
  
  widget(image, {
    source: "logo.png";
    width: 100;
    height: 100;
  });
});
```

**View files are NOT**:

- XML (despite similar appearance)
- HTML (different rendering model)
- CSS (though concepts are similar)

See [View Files Syntax Reference](../ui/view-files/syntax-reference.md) for complete syntax.

A view file is parsed by GLW; its `widget()` expressions are declarative UI, not JavaScript statements. Keep plugin logic in an ES5 plugin file and use view expressions to bind the resulting page or item model to widgets.

### How do I create a custom skin?

**Minimal Skin Structure**:
```
my-skin/
├── universe.view          # Root entry point
├── theme.view             # Global configuration and macros
├── background.view        # Background layer
├── loading.view           # Loading indicator
└── pages/                 # Page templates
    ├── directory.view     # Directory listings
    ├── video.view         # Video playback
    ├── home.view          # Home page
    └── ...                 # one file per page type you open (see glwskins/flat/pages)
```

**universe.view** (entry point):
```view
#import "skin://theme.view"

widget(container_z, {
  widget(loader, { source: "skin://background.view"; });
  
  widget(playfield, {
    effect: blend;
    cloner($nav.pages, container_z, {
      widget(loader, {
        source: "skin://pages/" + $self.model.type + ".view";
      });
    });
  });
});
```

**theme.view** (configuration):
```view
// Color scheme
$ui.color1 = "#4192ff";
$ui.color2 = "#306cbe";

// Reusable macros
#define Button(LABEL) {
  widget(container_x, {
    widget(label, { caption: LABEL; });
  });
}
```

See [Creating Skins Guide](../ui/theming/creating-skins.md) for step-by-step instructions.

A `loader` widget displays the view named by its `source` attribute. Use `skin://` to address a resource in the selected skin. The `time` and `effect` attributes select the transition when the loaded view changes.


### What's the difference between #import and #include?

**#import** (recommended):

- Loads file only once (like C++ #pragma once)
- Prevents circular dependencies
- Used for shared macros and definitions
- Idempotent (safe to import multiple times)

```view
#import "skin://theme.view"      // Loaded once
#import "skin://theme.view"      // Skipped (already loaded)
```

**#include** (legacy):

- Loads file every time
- Can cause circular dependency issues
- Used for inline content
- Not idempotent

```view
#include "skin://header.view"    // Loaded
#include "skin://header.view"    // Loaded again (duplicate)
```

**Best Practices**:

- Use `#import` for macro definitions and shared code
- Use `#include` only when you need multiple copies
- Prefer `#import` in modern skins

**Common Pattern**:
```view
// theme.view
#define Button(LABEL) {
  widget(container_x, {
    widget(label, { caption: LABEL; });
  });
}

// page.view
#import "skin://theme.view"
Button("Click Me");
```

### How do I use variables in view files?

**Variable Types**:

1. **Global Variables** (system state):
```view
$ui.width                 // Screen width
$ui.height                // Screen height
$ui.pointerVisible        // Mouse visible
$nav.canGoBack           // Can navigate back
$core.audio.mastervolume // System volume
```

2. **Local Variables** (custom):
```view
$view.myCustomVar = "value";
$view.pageNumber = 1;
```

3. **Item Variables** (in cloners):
```view
widget(container_z, {
  cloner($nav.pages, container_z, {
    // $self refers to current item
    widget(label, {
      caption: $self.model.metadata.title;
    });
  });
});
```

**Variable Scope**:

- `$ui.*` - Global UI state
- `$nav.*` - Navigation state
- `$core.*` - Core system state
- `$view.*` - Variables local to the current view
- `$self.*` - Current item in a cloner, or the current page in a page view

See [Expressions Reference](../ui/view-files/expressions.md) for complete variable documentation.


### How do I handle user input and events?

**Event Handling**:
```view
widget(container_x, {
  focusable: true;
  
  // Activation (Enter/Click)
  onEvent(activate, {
    fireEvent(navOpen("mypage:url"));
  });
  
  // Navigation events
  onEvent(back, {
    $view.showMenu = false;
  });
  
  // Custom events
  onEvent(menu, {
    toggle($view.showSettings);
  });
});
```

**Common Events**:

- `activate` - Enter key or click
- `back` - Back button
- `menu` - Menu button
- `left`, `right`, `up`, `down` - Navigation
- `itemMenu` - Context menu

**Focus Management**:
```view
widget(container_x, {
  id: "myButton";
  focusable: true;
  clickable: $ui.pointerVisible;
  
  // Visual feedback
  alpha: 0.5 + 0.5 * isNavFocused();
});

// Focus programmatically
focus("myButton");
```

**Interactive States**:
```view
widget(displacement, {
  scaling: [1 + 0.1 * isHovered(), 1 + 0.1 * isHovered(), 1];
  widget(label, {
    caption: "Title";
    alpha: 0.8 + 0.2 * isHovered();
    color: select(isNavFocused(), "#FFFFFF", "#CCCCCC");
  });
});
```

### How do I debug a view file?

Run Movian with diagnostic logging, open the page that loads the view, and inspect the log. A parser error identifies the view file and line, followed by the parser message. Fix the reported syntax or attribute and reload the view.

```bash
movian -d 2>&1 | tee movian.log
```

See [Event Handlers](../ui/view-files/syntax-reference.md#event-handlers) for common event types.


### How do I create animations?

**Smooth Transitions with iir()**:
```view
widget(label, {
  caption: "Title";
  // Smooth fade in/out
  alpha: iir($view.visible, 4);
  
  // The color switches at once on hover
  color: select(isHovered(), "#FFFFFF", "#808080");
});
widget(displacement, {
  // Smooth scaling
  scaling: [iir(isNavFocused() ? 1.2 : 1.0, 8),
            iir(isNavFocused() ? 1.2 : 1.0, 8), 1];
});
```

**iir() Parameters**:

- First argument: Target value
- Second argument: Speed (higher = slower)
- Optional third: spring mode - jumps up immediately, eases down

**Loader Transitions**:
```view
$view.currentPage = "skin://pages/home.view";
widget(loader, {
  source: $view.currentPage;
  time: 0.3;              // Transition duration
  effect: blend;          // Fade effect
  noInitialTransform: true;
});
```

**Transform Animations**:
```view
widget(displacement, {
  // Slide in from right
  translation: [iir($view.visible ? 0 : 100, 4), 0, 0];
  
  // Zoom effect
  scaling: [iir($view.visible ? 1.0 : 0.8, 6),
            iir($view.visible ? 1.0 : 0.8, 6),
            1];
});
```

**Animation Best Practices**:

- `iir(value, divisor)` uses the divisor to control smoothing; a larger divisor is slower.
- The optional third argument enables spring mode: rises immediately and eases down.
- Keep animated expressions tied to values that change with the UI.
- Test animation behavior on the target device.

See [Animation Examples](../ui/examples/animations.view) for more patterns.

A video widget needs an `itemModel` binding. The built-in video view binds it to `$self.previous.itemModel`; custom views should bind the video widget to the corresponding media item model.

The `%` operator requires a nonzero numeric divisor. A zero or unset divisor causes Movian to crash, so compute the divisor from a value that is guaranteed to be nonzero.

---

## Build & Installation

### What are the minimum system requirements?

Build targets include Linux, macOS, Android (API 16 and later), Raspberry Pi, and PlayStation 3. The source tree does not specify minimum hardware requirements; dependencies differ by target and are listed in the [Installation Guide](../installation/README.md).

Native builds use GNU Make. The desktop configure scripts are `./configure.linux` and `./configure.osx`; Android, Raspberry Pi, and PlayStation 3 use separate scripts.

### How long does it take to build Movian?

Build time varies with CPU, disk speed, available memory, selected features, and compiler settings.

For a native build, run the platform's configure script and then `make`. Configuration generates the build files and selects features; subsequent `make` runs rebuild changed targets.

```bash
./configure.linux
make -j$(nproc)
```

`./configure.osx` is the corresponding macOS script. Use `./configure.linux --help` or `./configure.osx --help` to review options for that platform.

**Speed Up Builds**:
```bash
# Use parallel compilation
make -j$(nproc)           # Linux
make -j$(sysctl -n hw.ncpu)  # macOS

# Incremental builds (only changed files)
make

# Clean build (when needed)
make clean && make -j$(nproc)
```

**Factors Affecting Build Time**:

- CPU cores (more = faster)
- Disk speed (SSD vs HDD)
- Available RAM
- Enabled features
- Compiler optimization level


### Why does configure fail?

**Common Causes**:

1. **Missing Dependencies**:
```bash
# Error: "Package X not found"
# Solution: Install missing package
sudo apt-get install libX-dev  # Linux
brew install X                  # macOS
```

2. **PKG_CONFIG_PATH Issues**:
```bash
# Error: "Cannot find package config"
# Solution: Set PKG_CONFIG_PATH
export PKG_CONFIG_PATH=/usr/local/lib/pkgconfig:$PKG_CONFIG_PATH
```

3. **Unsupported Configure Option**:
```bash
# Check accepted options before enabling or disabling a feature
./configure --help
```

4. **Platform Detection**:
```bash
# Error: "Unknown platform"
# Solution: Use platform-specific configure
./configure.linux    # Linux
./configure.osx      # macOS
```

**Configure options**:
```bash
./configure --help
```

See [Installation Troubleshooting](../installation/troubleshooting.md) for platform-specific issues.

Configure option names are not interchangeable across platforms. Feature toggles are validated against `CONFIG_LIST` in `support/configure.inc`; an unsupported `--enable-*` or `--disable-*` option terminates configuration. Run the matching platform script with `--help` before adding flags from another platform's examples.

### Can I cross-compile Movian?

**Yes!** Movian supports cross-compilation for embedded targets.

For a native desktop build, use `./configure.linux` on Linux or `./configure.osx` on macOS. Both generate build files for GNU Make.

| Target | Configure script | Target selection |
|---|---|---|
| Linux | `./configure.linux` | Host platform |
| macOS | `./configure.osx` | Host platform |
| Android | `./configure.android` | `--kind=api16_armv7` or `--kind=api16_x86` |
| Raspberry Pi | `./configure.rpi` | `--toolchain=PREFIX`; optional `--sysroot=DIR` |
| PlayStation 3 | `./configure.ps3` | PS3 toolchain |

Use `--help` on the platform script to display its accepted options. The general configure code also accepts `--optlevel=LEVEL`; `--enable-*` and `--disable-*` names must be present in `CONFIG_LIST` in `support/configure.inc`.

**Android Cross-Compilation**:
```bash
./configure.android --sdk=/path/to/android-sdk --ndk=/path/to/ndk --kind=api16_armv7
make -j$(nproc)  # The script uses GCC 4.9, which newer NDKs no longer ship.
```

**Raspberry Pi Cross-Compilation**:
Run `./configure.rpi --help` to see its options. The toolchain prefix is required; a sysroot can be supplied when the toolchain does not provide one.
```bash
./configure.rpi --toolchain=/path/to/toolchain/bin/arm-linux-gnueabihf- --sysroot=/path/to/sysroot
make -j$(nproc)
```

**PlayStation 3 Cross-Compilation**:
The following is the final configure/build step after the PS3 toolchain has been installed and its required environment is set:
```bash
./configure.ps3

# Build
make -j$(nproc)
```

**Cross-Compilation Tips**:

- Use dedicated build machine
- Install target SDK/toolchain first
- Test on actual hardware
- Check platform-specific documentation

See [Cross-Platform Guide](../installation/cross-platform.md) for details.


---

## Platform-Specific

### Linux: Why can't I find libvdpau?

**Problem**: VDPAU (Video Decode and Presentation API for Unix) not found during configure.

**Solutions**:

**Ubuntu/Debian**:
```bash
sudo apt-get install libvdpau-dev libvdpau1
```

**Fedora/CentOS**:
```bash
sudo dnf install libvdpau-devel
```

**Arch Linux**:
```bash
sudo pacman -S libvdpau
```

**Check Installation**:
```bash
pkg-config --modversion vdpau
ldconfig -p | grep vdpau
```

**Disable VDPAU** (if not needed):
```bash
./configure --disable-vdpau
```



### macOS: Xcode Command Line Tools issues

**Problem**: "xcrun: error: invalid active developer path"

**Solution**:
```bash
# Install Xcode Command Line Tools
xcode-select --install

# Verify installation
xcode-select -p
# Should output: /Library/Developer/CommandLineTools

# If still issues, reset path
sudo xcode-select --reset
```

**Homebrew** can install the dependencies listed in the [macOS Installation Guide](../installation/macos.md).

The source tree does not specify a minimum macOS version.


### Windows

The source tree has no Windows port: `configure` supports Linux and macOS, with separate scripts for Android, Raspberry Pi, PlayStation 3, NaCl and sunxi. On Windows use Movian Go or WSL2, see [Windows](../installation/windows.md).

### Android: SDK and NDK

`./configure.android` needs the SDK (`--sdk` or `$ANDROID_HOME`), an NDK (`--ndk`, or `ndk-bundle` inside the SDK) and `--kind=api16_armv7` or `--kind=api16_x86`. The build sets minSdk 16 and targetSdk 26 and uses the GCC 4.9 toolchain, which newer NDKs no longer ship.
`api16_armv7` selects the ARMv7 build and `api16_x86` selects x86; both use API 16 as the minimum and target API 26. The script creates a GCC 4.9 standalone toolchain from the NDK, so a newer NDK that removed that toolchain cannot satisfy this build script.


### Raspberry Pi: Performance optimization

Playback support depends on the decoder available in the selected build and on the device.

**Build Options**:
```bash
./configure.rpi --toolchain=/path/to/toolchain/bin/arm-linux-gnueabihf- --sysroot=/path/to/sysroot --optlevel=2
make -j4

# Strip debug symbols (smaller binary)
strip build.rpi/movian
```

`--toolchain` is required by `configure.rpi` and is a filename prefix ending before `gcc`; `--sysroot` is optional and supplies target headers and libraries when they are not already provided by the toolchain. `--optlevel` is a common configure option.

**Runtime Optimizations**:

1. **Use a build suited to the target**:
    - Set `--optlevel` to choose a compiler optimization level.
    - The available configure options depend on the selected platform.
2. **Run without a desktop environment** (when appropriate):
```bash
sudo systemctl set-default multi-user.target
```



**Runtime Considerations**:

- Choose media that the available decoder supports.
- Keep plugin and view complexity appropriate for the device.


---

## Performance & Optimization

### How do I optimize plugin performance?

**Performance Patterns**:

1. **Cache HTTP Requests**:
```javascript
var http = require('movian/http');
var cache = {};

function fetchData(url) {
  if (cache[url]) {
    return cache[url];
  }
  
  var response = http.request(url);
  var data = JSON.parse(response.toString());
  cache[url] = data;
  return data;
}
```

2. **Batch Database Operations**:
```javascript
// Fragment: db is a sqlite.DB and items is data supplied by the plugin.
// Bind each SQL parameter as a separate argument.
db.query('BEGIN TRANSACTION');
for (var i = 0; i < items.length; i++) {
  db.query('INSERT INTO items VALUES (?, ?)', items[i].id, items[i].title);
}
db.query('COMMIT');
```

3. **Load page items incrementally**:
```javascript
var page = require('movian/page');
// fetchItems(category, offset, limit) is a plugin-defined function.
new page.Route(Plugin.id + ":category:(.*)", function(page, category) {
  page.type = "directory";
  
  // Load items on demand
  var offset = 0;
  var limit = 20;
  
  page.paginator = function() {
    var items = fetchItems(category, offset, limit);
    items.forEach(function(item) {
      page.appendItem(item.url, "video", item);
    });
    offset += limit;
    return items.length > 0;  // Return true if more items available
  };
  page.paginator();
  page.loading = false;
});
```

4. **Parse HTML with the supported DOM API**:
```javascript
// Fragment: response is an HttpResponse from movian/http.
var html = require('movian/html');
var dom = html.parse(response.toString());
var items = dom.root.getElementByClassName('item');
```

5. **Schedule work in manageable steps**:
```javascript
// processNextBatch() is a function defined by your plugin.
setTimeout(function() {
  processNextBatch();
}, 0);
```

See [Performance Optimization Guide](../guides/performance-optimization.md) for more techniques.


### How do I optimize view file performance?

**View File Optimization**:

1. **Keep view trees readable**:
```view
widget(container_x, {
  widget(label, { caption: "Text"; });
});
```

2. **Use supported view attributes**:
```view
widget(container_x, {
  alpha: (isHovered() ? 1.0 : 0.5) * (isNavFocused() ? 1.2 : 1.0);
});
```

3. **Render page items with a cloner**:
```view
widget(list_y, {
  cloner($self.model.nodes, container_x, {
    widget(label, { caption: $self.metadata.title; });
  });
});
```

4. **Choose loader or visibility behavior deliberately**:
```view
widget(loader, {
  source: select($view.visible, "content.view", "");
});

widget(container_x, {
  hidden: !$view.visible;
});
```

**Performance Monitoring**:

- Open the system info overlay (Sysinfo event) to see the frame rate
- Profile on target hardware
- Test with large datasets
- Monitor memory usage


### Why is my plugin slow?

**Common Performance Issues**:

1. **Load a list incrementally**:
```javascript
var page = require('movian/page');
// `urls` is a list produced by your plugin.
function loadPage(page, urls) {
  var offset = 0;
  page.paginator = function() {
    urls.slice(offset, offset + 10).forEach(function(url) {
      page.appendItem(url, "video", { title: url });
    });
    offset += 10;
    return offset < urls.length;
  };
  page.paginator();       // first batch
  page.loading = false;
}
```

2. **Parse a bounded HTML section**:
```javascript
var html = require('movian/html');
var largeHtmlString = '<div class="items"><div class="item">Example</div></div>';
var match = largeHtmlString.match(/<div class="items">([\s\S]*?)<\/div>/);
if (match) {
  var dom = html.parse(match[1]);
  var items = dom.root.getElementByClassName('item');
}
```

3. **Cache data within a plugin session**:
```javascript
var http = require('movian/http');
var page = require('movian/page');
var apiUrl = 'https://api.example.com/items/';
var itemCache = {};

function fetchItem(id) {
  if (!itemCache[id]) {
    itemCache[id] = http.request(apiUrl + id).toString();
  }
  return itemCache[id];
}

new page.Route(Plugin.id + ':item:(.*)', function(page, id) {
  page.type = 'directory';
  page.metadata.title = id;
  page.appendPassiveItem('label', null, { title: fetchItem(id) });
  page.loading = false;
});
```

4. **Use a prefix pattern with a title index**:
```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('items');
db.query('CREATE TABLE IF NOT EXISTS items (title TEXT)');
db.query('CREATE INDEX IF NOT EXISTS idx_title ON items(title)');
db.query('SELECT * FROM items WHERE title LIKE ?', 'search%');
db.close();
```

**Profiling Tips**:
```javascript
// Fragment: expensiveOperation() is defined by the plugin.
var start = Date.now();
expensiveOperation();
console.log("Took:", Date.now() - start, "ms");
```


---

## Architecture & Design

### How does the plugin system work internally?

**Plugin Lifecycle**:

```mermaid
graph TB
    A[Movian Starts] --> B[Load installed and -p plugins]
    B --> C[Read plugin.json]
    C --> D[Validate Manifest]
    D --> E[Load JavaScript File]
    E --> F[Initialize ECMAScript Context]
    F --> G[Execute Plugin Code]
    G --> H[Register Services/Routes]
    H --> I[Plugin Ready]
    
    I --> J[User Opens a route]
    J --> K[Route Handler Called]
    K --> L[Plugin Executes]
    L --> M[Update Page Properties]
```

**Key Components**:

1. **Plugin Loader** (`src/plugins.c`):
    - Scans plugin directories
    - Validates manifests
    - Manages plugin lifecycle

2. **ECMAScript Runtime** (`src/ecmascript/`):
    - Duktape JavaScript engine
    - Native module bindings
    - Sandboxed execution

3. **Service Registry** (`src/service.c`):
    - Registers plugin services
    - Routes navigation requests
    - Manages plugin pages

4. **Property System** (`src/prop/prop_core.c`):
    - Reactive data binding
    - UI updates
    - State management

**Access Restrictions**:

- The file API refuses paths outside the allowed locations.
- Plugin code can make HTTP requests through the HTTP API.
- File path restrictions do not isolate plugins from network access.


### How does the property system work?

**Property System Overview**:

The property system is Movian's reactive data binding mechanism that connects data to UI.

**Key Concepts**:

1. **Properties** - Observable data containers
2. **Subscriptions** - Listeners for property changes
3. **Bindings** - Automatic UI updates
4. **Propagation** - Change notification flow

**Property Types**:
```javascript
var prop = require('movian/prop');
var p = prop.createRoot();
p.title = "My Title";
p.count = 42;
```

**Property Operations** (continuing the setup above):
```javascript
prop.subscribeValue(p.title, function(value) {
  console.log("Title changed to:", value);
}, { autoDestroy: true });

p.title = "New Title";
console.log(String(p.title));
```

**UI Binding**:

```view
widget(label, {
  caption: $self.model.metadata.title;
});
```

Inside a `page.Route` callback, update the page model:

```javascript
page.metadata.title = "New Title";
```

**Property Tree**:
```
$global
├── $ui
│   ├── $ui.width
│   ├── $ui.height
│   └── $ui.pointerVisible
├── $nav
│   ├── $nav.pages
│   └── $nav.currentpage
└── $core
    ├── $core.audio
    └── $core.media
```

A page view reads page data through `$self.model`; an item created by a cloner exposes its fields through `$self`. `$view` is the local root for values owned by the current view. These scopes let a view bind to the model without creating parallel JavaScript variables.

**Property values and subscriptions**:

- Assigning a value to a property updates that property.
- `prop.subscribeValue()` calls its callback when the observed value changes.
- Pass `{ autoDestroy: true }` when a page-owned subscription should be released automatically.

See [Architecture Documentation](../architecture/components.md) for implementation details.

Property handles expose child properties through property access, and `String(propHandle)` converts a value property to text. Use `prop.subscribeValue()` to observe a value; subscriptions owned by a page can use `{ autoDestroy: true }` so they are released with that page.

### How do view events trigger navigation?

`onEvent()` handles a named UI event on a widget. A view handler block needs `fireEvent()` to dispatch an action such as opening a route:

```view
widget(container_x, {
  focusable: true;
  onEvent(activate, {
    fireEvent(navOpen("myplugin:tools"));  // Must match a route registered by the plugin.
  });
});
```

Use `onEvent(back, { ... })` for a back action. These are GLW widget handlers, not plugin `Page` or `Item` callbacks. The handler executes in the view expression context; use `$view.*` for view-local state and `$self.*` for the current page or item.

### What is the GLW rendering pipeline?

**GLW (OpenGL Widget) Rendering Flow**:

```mermaid
graph LR
    A[View File] --> B[Parser]
    B --> C[Widget Tree]
    C --> D[Layout Engine]
    D --> E[Render Queue]
    E --> F[OpenGL Commands]
    F --> G[GPU]
    G --> H[Screen]
    
    I[Property Changes] --> C
    J[User Input] --> C
```

**Pipeline Stages**:

1. **Parsing** (`glw_view_parser.c`):
    - Read view file syntax
    - Build widget tree
    - Resolve expressions

2. **Layout** (each widget's `gc_layout`):
    - Calculate widget positions
    - Apply constraints
    - Handle alignment

3. **Rendering** (`glw_renderer.c`):
    - Generate OpenGL commands
    - Apply transformations
    - Render textures

4. **Textures** (`glw_texture_loader.c`):
    - Load texture resources
    - Pass textures to the rendering backend

**Rendering backends** include OpenGL, OpenGL ES, RSX (PlayStation 3), and GX (Wii); see the `glw_backend_*` options in `support/configure.inc`.

See [GLW Architecture](../ui/glw-architecture.md) and [Rendering Pipeline](../ui/rendering-pipeline.md) for details.


### How does Movian handle media playback?

**Media Playback Architecture**:

```mermaid
graph TB
    A[Media URL] --> B[Backend Selection]
    B --> C{Protocol?}
    
    C -->|HTTP/HTTPS| D[HTTP Backend]
    C -->|File| E[File Backend]
    C -->|Plugin| F[Plugin Backend]
    
    D --> G[Demuxer]
    E --> G
    F --> G
    
    G --> H[Video Decoder]
    G --> I[Audio Decoder]
    G --> J[Subtitle Parser]
    
    H --> K[Video Renderer]
    I --> L[Audio Renderer]
    J --> M[Subtitle Renderer]
    
    K --> N[Display]
    L --> O[Audio Output]
    M --> N
```

**Key Components**:

1. **Backends** (`src/backend/`):
    - Protocol handlers (HTTP, file, etc.)
    - Stream management
    - Buffering

2. **Demuxers** (FFmpeg):
    - Container parsing (MP4, MKV, etc.)
    - Stream extraction
    - Metadata reading

3. **Decoders**:
    - Software: FFmpeg codecs
    - Platform-specific decoders are selected by the build and runtime.

4. **Renderers**:
    - Video: OpenGL textures
    - Audio: ALSA, PulseAudio, CoreAudio
    - Subtitles: GLW text rendering

Supported containers, codecs, and subtitle formats depend on the FFmpeg/libav configuration used by the build.

**Hardware Acceleration**:

- Linux: VDPAU
- macOS: VideoToolbox (`src/video/vtb.c`)
- Android: `src/arch/android/android_video_codec.c`
- Raspberry Pi: OMX

See [Architecture Overview](../architecture/overview.md) for media subsystem details.
The build and platform determine which demuxers and decoders are available. Movian's `-d` option enables diagnostic logging; use the log to see which decoder was selected for a playback attempt.


### How can I inspect media decoder selection?

Run Movian with `-d` and inspect its log for the decoder that was opened. The available decoder set depends on the platform and the features selected at configure time.

```bash
movian -d 2>&1 | tee movian.log
```

The video page must provide a `videoparams:` source with at least one usable URL. A video widget in a view also needs an `itemModel` binding.

### Can I contribute to Movian?

**Yes!** Contributions are welcome.

**Ways to Contribute**:

1. **Plugin Development**:
    - Create new content provider plugins
    - Share on GitHub
    - Submit to plugin repository

2. **Skin/Theme Creation**:
    - Design custom skins
    - Share with community
    - Document your approach

3. **Documentation**:
    - Improve existing docs
    - Add examples
    - Fix errors

4. **Core Development**:
    - Fix bugs
    - Add features
    - Optimize performance

5. **Testing**:
    - Report bugs
    - Test on different platforms
    - Verify fixes

**Contribution Process**:

1. **Fork Repository**:
```bash
git clone https://github.com/andoma/movian.git
cd movian
git checkout -b my-feature
```

2. **Make Changes**:
```bash
# Edit code
# Test changes
# Commit with descriptive message
git commit -m "Add feature X"
```

3. **Submit Pull Request**:
    - Push to your fork
    - Create PR on GitHub
    - Describe changes clearly
    - Reference related issues

**Contribution Guidelines**:

- Follow existing code style
- Add tests for new features
- Update documentation
- Keep commits focused
- Be responsive to feedback

**Getting Started**:

- Check "good first issue" labels
- Ask questions in discussions
- Read architecture documentation
- Study existing code

See [Contributing Guide](../CONTRIBUTING.md) for detailed guidelines.

---

## Additional Resources

### Documentation Index

- [Installation Guide](../installation/README.md)
- [Plugin Development](../plugins/README.md)
- [UI System](../ui/README.md)
- [Architecture](../architecture/README.md)
- [API Reference](api-index.md)
- [Troubleshooting](troubleshooting.md)

### External Links

- **GitHub**: https://github.com/andoma/movian
- **Source Code**: Browse online or clone locally
- **Issue Tracker**: Report bugs and request features

### Quick Reference

- [Glossary](glossary.md) - Technical terms
- [API Index](api-index.md) - All APIs
- [Element Index](element-index.md) - View file elements
- [Attribute Index](attribute-index.md) - Widget attributes

---

**Checked against:** movian6 source, commit 08cbfc5fd (source reading).

For specific error messages and detailed troubleshooting, see the [Troubleshooting Reference](troubleshooting.md).
