# Plugin Examples

## API Version Note

All JavaScript examples use **API v2**; both API versions run on Duktape ES5.1.

If you have existing API v1 plugins, see the [Migration Guide](../../guides/api-v1-to-v2-migration.md).

---

## Available Examples

The sample videos are short public trailers from media.w3.org. The same file is used under several titles, so do not expect the title to match the picture.

### Basic (`01-basic/`)

- [Hello World](01-basic/01-hello-world/README.md)
- [Simple Video](01-basic/02-simple-video/README.md)
- [All Settings Types](01-basic/03-all-settings-types/README.md)

### Intermediate (`02-intermediate/`)

- [HTTP JSON API](02-intermediate/01-http-json-api/README.md)
- [HTML Parser](02-intermediate/02-html-parser/README.md)
- [SQLite Storage](02-intermediate/03-sqlite-storage/README.md)
- [Search Provider](02-intermediate/04-search-provider/README.md)
- [Pagination](02-intermediate/05-pagination/README.md)

### Advanced (`03-advanced/`)

- [WebSocket Client](03-advanced/01-websocket-client/README.md)
- [OAuth Authentication](03-advanced/02-oauth-authentication/README.md)
- [Subtitle Provider](03-advanced/03-subtitle-provider/README.md)
- [Video Scrobbler](03-advanced/04-video-scrobbler/README.md)

### [Hello World](hello-world/README.md)
Minimal plugin demonstrating basic concepts including service registration and simple page routing.

**Key Concepts**:

- Service creation
- Basic page routing
- Plugin structure

### [Content Provider](content-provider/README.md)
Media source integration showing how to fetch and display content from external sources.

**Key Concepts**:

- HTTP requests
- Content parsing
- Media item creation
- Page navigation

### [Search Plugin](search-plugin/README.md)
Search functionality implementation with query handling and result display.

**Key Concepts**:

- Search provider registration
- Query processing
- Result formatting
- Error handling

### [Configurable Plugin](configurable-plugin/README.md)
Settings and preferences management for user-configurable plugins.

**Key Concepts**:

- Settings creation
- User preferences
- Configuration persistence
- Settings UI

### [Advanced UI Plugin](advanced-ui-plugin/README.md)
Custom interface elements and advanced UI patterns.

**Key Concepts**:

- Custom UI components
- Advanced page layouts
- User interaction
- Rich content display

---

## Learning Path

1. **Start with Hello World** to understand basic structure
2. **Move to Content Provider** for media integration
3. **Try Search Plugin** for search functionality
4. **Explore Configurable Plugin** for settings
5. **Study Advanced UI Plugin** for custom interfaces
6. **Use the basic examples** for services, media items, and settings
7. **Use the intermediate examples** for HTTP, HTML, storage, search, and pagination
8. **Use the advanced examples** for WebSockets, OAuth, subtitles, and playback events

## Common Patterns

All examples demonstrate:

- ✅ API v2 syntax with `require()` modules
- ✅ Proper error handling
- ✅ ES5.1 code (what Duktape runs)
- ✅ `"apiversion": 2` in plugin.json

## API v2 Module Usage

All examples use the modern module system:

```javascript
// Common imports
var http = require('movian/http');
var service = require('movian/service');
var page = require('movian/page');
var store = require('movian/store');
var settings = require('movian/settings');

// Native modules
var popup = require('native/popup');
var string = require('native/string');
```

## Example Structure

Each example includes:

- `plugin.json` - Plugin manifest with `"apiversion": 2`
- `main.js` - Main plugin code using API v2
- `README.md` - Documentation and explanation
- When a `plugin.json` names an icon, place an image at that path; a square PNG is a safe choice.

## Testing Examples

To test an example:

1. Run Movian with the example folder: `movian -p <folder>`.
2. After editing, press Shift+F5.
3. Open the service or route described by that example's README.
4. Check the Movian log for errors.

## See Also

- [Plugin Architecture](../architecture.md) - Overall plugin system
- [API Reference](../api/README.md) - Complete API documentation
- [Best Practices](../best-practices.md) - Development guidelines
- [API Versions](../api-versions.md) - API version information
- [Migration Guide](../../guides/api-v1-to-v2-migration.md) - Upgrade from API v1

---

**Runtime**: JavaScript plugins use Duktape ES5.1; API v2 skips the API v1 compatibility layer.
