# Getting Started with Movian Plugins

This guide will help you create your first Movian plugin and understand the basics of plugin development.

## Prerequisites

Before you start developing plugins, make sure you have:

- Movian installed on your system
- Basic knowledge of JavaScript
- A text editor or IDE
- Understanding of JSON format

## Plugin Basics

A Movian plugin is a JavaScript application that extends Movian's functionality. Plugins can:

- Add new content sources
- Provide search capabilities
- Create custom UI pages
- Integrate with external services
- Add settings and configuration options

## Your First Plugin

### 1. Create Plugin Directory

Create a new directory for your plugin:

```
my-first-plugin/
├── plugin.json
├── main.js
└── icon.png        (optional; square PNG for examples that use an icon)
```

### 2. Create plugin.json

The `plugin.json` file is the manifest that describes your plugin:

```json
{
  "id": "com.example.myfirstplugin",
  "version": "1.0.0",
  "apiversion": 2,
  "title": "My First Plugin",
  "synopsis": "A simple example plugin",
  "description": "This is my first Movian plugin",
  "author": "Your Name",
  "homepage": "https://example.com",
  "type": "ecmascript",
  "file": "main.js",
  "apiversion": 2
}
```

The app itself does not read `"homepage"`; it is kept for people and repository tools.

**Note**: `"apiversion"` defaults to `1` when omitted. Set it to `2` for a new plugin to skip the legacy layer.

### 3. Create main.js

The main JavaScript file contains your plugin logic:

```javascript
// Import required modules
var service = require('movian/service');
var page = require('movian/page');

// Create service (adds to main menu)
// Note: Plugin is a global object, no need to require it
service.create("My First Plugin", "myfirstplugin:start", "video", true);

// Route handler
new page.Route("myfirstplugin:start", function(page) {
  page.type = "directory";
  // list layout is the default; for a grid use page.model.contents = "grid";
  page.metadata.title = "My First Plugin";

  page.appendPassiveItem("label", null, {
    title: "Welcome to My First Plugin!"
  });

  page.appendPassiveItem("label", null, {
    title: "This is a simple example plugin"
  });

  page.loading = false;
});
```

### 4. Run Your Plugin

Start Movian and point it at your plugin directory:

```bash
movian -p /path/to/my-first-plugin
```

The plugin is loaded from that directory for this run, and "My First Plugin" appears on the home screen. After editing the code, press Shift+F5 to reload it.

To install it permanently, pack the files into a `.zip` with `plugin.json` at the archive root and open that archive from inside Movian. Movian stores an installed copy in its persistent data directory.

## Next Steps

Now that you've created your first plugin, explore these topics:

- [Plugin Architecture](architecture.md) - Understand how plugins work
- [API Reference](api/core-api.md) - Learn about available APIs
- [Examples](examples/hello-world/README.md) - Study working examples
- [Best Practices](best-practices.md) - Write better plugins

## Common Tasks

### Adding a Settings Page

```javascript
var settings = require('movian/settings');

// Note: Plugin is a global object
var mySettings = new settings.globalSettings(Plugin.id, "My Plugin Settings",
  Plugin.path + "icon.png", "My Plugin Configuration");

mySettings.createString("apikey", "API Key", "", function(v) {
  // Handle setting change
});
```

### Making HTTP Requests

```javascript
var http = require('movian/http');

var response = http.request("https://api.example.com/data", {
  method: "GET",
  headers: {
    "User-Agent": "Movian Plugin"
  }
});

var data = JSON.parse(response.toString());
```

### Creating Pages

```javascript
var page = require('movian/page');

new page.Route("myplugin:page:(.*)", function(page, id) {
  page.type = "directory";
  page.metadata.title = "Page " + id;
  
  // Replace this placeholder with a playable video URL or a route of your own.
  page.appendItem("https://example.com/video.mp4", "video", {
    title: "Video Item",
    icon: "http://example.com/icon.png"
  });
  
  page.loading = false;
});
```

## Troubleshooting

### Plugin Not Appearing

- Check that `plugin.json` is valid JSON
- Verify the plugin ID is unique
- Check Movian logs for errors

### JavaScript Errors

- Use `console.log()` for debugging
- Check the Movian log file
- Verify all required fields in plugin.json

### API Not Working

- Ensure you're using the correct API methods
- Check API documentation for parameter requirements
- Verify network connectivity for HTTP requests

## Resources

- [Complete API Reference](api/core-api.md)
- [Plugin Examples](examples/README.md)

## See Also

- [Plugin Architecture](architecture.md)
- [HTTP & Networking](api/http-api.md)
- [Page API](api/page-api.md)
- [Settings API](api/settings-api.md)
