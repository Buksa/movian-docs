# Basic Plugin Template

This API v2 template loads with `movian -p`; it provides a starting point for learning and quick prototyping. Customize the service and route for your plugin.
API v2 uses the same ES5.1 JavaScript engine as API v1; it changes the available plugin API, not the language syntax.

## Features

- ✅ Minimal plugin.json configuration
- ✅ Basic service registration
- ✅ Simple page creation
- ✅ Logging and debugging setup
- ✅ Clean code structure with comments

## File Structure

```
basic-plugin/
├── plugin.json          # Plugin manifest
├── main.js             # Main plugin code
├── logo.png            # Plugin icon (optional)
└── README.md           # This file
```

## Installation

1. **Copy this template** to your development directory:
    ```bash
    cp -r basic-plugin/ ~/my-plugin/
    ```

2. **Customize plugin.json**:
    - Change `id`, `title`, `description`
    - Update `author` and `homepage`
    - Modify `version` as needed

3. **Edit main.js**:
    - Implement your plugin logic
    - Add service handlers
    - Create custom pages

4. **Run in Movian**:
    ```bash
    movian -p ~/my-plugin
    ```
    This development command loads the plugin from the given directory; no plugin-folder copy or enable step is needed.
    Its service appears on the home screen.
    The command expects this directory to contain `plugin.json` and its JavaScript entry file.

5. **Reload after editing**: Press Shift+F5, or restart Movian.

## Customization Guide

### Change Plugin Identity

Edit `plugin.json`:
```json
{
  "id": "com.yourname.yourplugin",
  "title": "Your Plugin Name",
  "description": "What your plugin does"
}
```

### Add Service Handler

In `main.js`:
```javascript
var page = require('movian/page');
var service = require('movian/service');
var logo = Plugin.path + "logo.png";

service.create("Your Service", "yourservice:start", "video", true, logo);

new page.Route("yourservice:(.*)$", function(p, path) {
  p.type = "directory";
  p.metadata.title = "Your Service";

  // Add your content here
  p.appendItem("yourservice:item1", "directory", {
    title: "Item 1"
  });
});
```
`Plugin.path` resolves the icon inside the plugin directory; add `logo.png` or remove the optional icon metadata.

### Add Settings

In `main.js`, create the setting in a group and keep its value in the callback. The callback receives the initial and updated value; `plugin.json` does not declare settings:
```javascript
var settings = require('movian/settings');
var username = "";
settings.globalSettings(Plugin.id, "Your Plugin Name", null, "Settings");
settings.createString("username", "Username", "", function(v) {
  username = v;
});
```
The callback runs with the stored/default value at registration and again when the user changes the setting.

## Development Tips
Global settings are saved by Movian; use the callback value instead of reading a property from the settings module.

1. **Enable Debug Logging**:
    ```javascript
    console.log("Debug message:", variable);
    ```

2. **Check Movian Logs**:
    - Start Movian from a terminal with `-d` and read the console output
    - Look for your plugin messages
   The core does not watch the directory for edits; Shift+F5 runs Reload Data.

3. **Reload Plugin**:
    - Press Shift+F5 (Reload Data) to reload a development plugin and its current page.
    - Or restart Movian.

4. **Test Error Handling**:
    ```javascript
    try {
      // Your code
    } catch(e) {
      console.error("Error:", e.message);
      page.error("Something went wrong");
    }
    ```

## Next Steps

- Add HTTP requests: See `docs/plugins/api/http-api.md`
- Create custom UI: See `docs/ui/examples/`
- Add persistent storage: See `docs/plugins/api/storage-api.md`
- Review best practices: See `docs/plugins/best-practices.md`

## Examples

Based on this template, you can create:

- Content aggregators
- Search services
- Media scrapers
- Custom navigation pages
- Settings interfaces

## Troubleshooting

**Plugin doesn't appear in Movian:**

- Check plugin.json syntax (use JSON validator)
- Verify file permissions
- Check Movian logs for errors

**Plugin crashes on load:**

- Check JavaScript syntax
- Review error messages in logs
- Add try-catch blocks

**Service doesn't register:**

- Verify service.create() parameters
- Check route pattern syntax
- Ensure logo file exists

## Resources

- **API Reference**: `docs/reference/api-index.md`
- **Plugin Architecture**: `docs/plugins/architecture.md`
- **More Examples**: `docs/plugins/examples/`
