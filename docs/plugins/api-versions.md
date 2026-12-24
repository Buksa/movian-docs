# Movian Plugin API Versions

## Overview

Movian supports two ECMAScript API versions for plugins:

- **API v2**: Modern CommonJS-based API (recommended)
- **API v1**: Legacy API with global objects (deprecated, emulated)

All new plugins should use **API v2**. Both versions run on the same Duktape ES5.1 engine; v2 skips the legacy layer.

## API Version Comparison

| Aspect | API v1 (Legacy) | API v2 (Modern) |
|--------|----------------|-----------------|
| **Status** | ⚠️ Deprecated (emulated) | ✅ Recommended |
| **Module System** | Global objects (`require()` also works) | CommonJS `require()` |
| **Performance** | Extra wrapper functions | No wrapper layer |
| **Global Objects** | `showtime`, `plugin` | `Plugin`, `Core`, `console` |
| **ECMAScript** | ES5.1 (same engine) | ES5.1 (same engine) |
| **Declared In** | `"apiversion": 1` | `"apiversion": 2` |
| **Compatibility** | Emulated by wrapper | Native runtime |

## API v1 (Legacy)

**Status**: ⚠️ Deprecated (emulated via compatibility layer)  
**Declared in plugin.json**: `"apiversion": 1`

### Characteristics

- **Global `showtime` object** with utility methods
- **Global `plugin` object** with plugin-specific methods
- `require()` also works; legacy APIs are additionally available as globals
- **Emulated** by `movian/res/ecmascript/legacy/api-v1.js`
- Extra wrapper layer for legacy API calls
- ES5.1, the same engine as API v2

### Example

`plugin.json`:

```json
{
  "id": "my-plugin",
  "version": "1.0",
  "type": "ecmascript",
  "file": "main.js",
  "apiversion": 1,
  "title": "My Plugin"
}
```

```javascript
// main.js (API v1)
var service = plugin.createService("My Plugin", "myplugin:start", "video", true);

plugin.addURI("myplugin:start", function(page) {
  var response = showtime.httpGet("https://api.example.com/api");
  page.type = "directory";
  page.metadata.title = "My Plugin";
  page.appendPassiveItem("label", null, { title: "API response received" });
  page.loading = false;
});
```

### Deprecated Methods

All `showtime.*` and `plugin.*` methods are deprecated. See [API Differences](api-differences.md) for complete mapping to API v2.

## API v2 (Modern)

**Status**: ✅ Recommended  
**Declared in plugin.json**: `"apiversion": 2`

### Characteristics

- **CommonJS module system** with `require()`
- **Standard ECMAScript** (JSON, console, etc.)
- **Global `Plugin` object** (capital P) with plugin metadata
- **Global `Core` object** with system information
- No API v1 wrapper layer
- Uses the same ES5.1 engine and debugging APIs as API v1

### Example

`plugin.json`:

```json
{
  "id": "my-plugin",
  "version": "1.0",
  "type": "ecmascript",
  "file": "main.js",
  "apiversion": 2,
  "title": "My Plugin"
}
```

```javascript
// main.js (API v2)
var http = require('movian/http');
var service = require('movian/service');
var page = require('movian/page');

service.create("My Plugin", "myplugin:start", "video", true);

new page.Route("myplugin:start", function(page) {
  page.type = "directory";
  page.metadata.title = "My Plugin";

  var response = http.request("https://api.example.com/api");
  // Fragment: handle the response shape returned by your API here.
  page.appendPassiveItem("label", null, { title: "API response received" });
  page.loading = false;
});
```

### Module System

API v2 uses CommonJS modules:

```javascript
// Core modules (movian/*)
var http = require('movian/http');
var service = require('movian/service');
var page = require('movian/page');
var store = require('movian/store');
var settings = require('movian/settings');

// Native modules (native/*)
var fs = require('native/fs');
var crypto = require('native/crypto');
var io = require('native/io');
var popup = require('native/popup');
var string = require('native/string');
```

See [API Reference](api/README.md) for complete module documentation.

## Version Detection

### In Source Code

From `src/plugins.c:712`:

```c
int version = htsmsg_get_u32_or_default(ctrl, "apiversion", 1);
```

Only the value `1` changes behavior: it loads the legacy layer first (`src/ecmascript/ecmascript.c:916`).

### Runtime Detection

The Movian runtime checks the `apiversion` field in `plugin.json` and loads the appropriate environment:

- **API v1**: Loads `res/ecmascript/legacy/api-v1.js` before the plugin
- **API v2**: Runs without the legacy wrapper; `require()` remains available

### In Plugin Code

```javascript
// API v2 - Check plugin metadata
console.log("Plugin ID:", Plugin.id);
console.log("Plugin Path:", Plugin.path);
console.log("Movian Version:", Core.currentVersionString);

// Access plugin.json data
var manifest = JSON.parse(Plugin.manifest);
console.log("API Version:", manifest.apiversion);
```

## Backward Compatibility

### API v2 Runtime with API v1 Plugins

✅ **Supported** - API v1 plugins run on API v2 runtime via emulation layer

The emulation layer (`api-v1.js`) provides:

- Global `showtime` object mapping to API v2 modules
- Global `plugin` object mapping to API v2 modules
- Automatic translation of method calls
- Wrappers for the API v1 methods listed in `api-v1.js`

API v2 removes the compatibility wrappers; no speed difference is claimed here.

### API v1 Runtime with API v2 Plugins

Use API v2 only with a Movian build that supports API v2; `apiversion` values other than `1` skip the legacy layer.

### Gradual Migration

✅ **Possible** - `require()` already works in API v1:

1. Keep `"apiversion": 1`
2. Replace `showtime.*` and `plugin.*` calls with `require()`d modules one at a time, testing each
3. When no `showtime` or `plugin` calls remain, set `"apiversion": 2`

See [Migration Guide](../guides/api-v1-to-v2-migration.md) for detailed steps.

## Compatibility Layer Details

### How API v1 Emulation Works

When a plugin declares `"apiversion": 1`, Movian loads `movian/res/ecmascript/legacy/api-v1.js` which:

1. **Creates global `showtime` object** with methods that call API v2 modules
2. **Creates global `plugin` object** with methods that call API v2 modules
3. **Translates parameters** between API v1 and API v2 formats
4. **Maintains compatibility** for all documented API v1 methods

### Example Translation

```javascript
// API v1 call
var response = showtime.httpGet(url, args, headers, ctrl);

// Translated to API v2
var http = require('movian/http');
var c = { args: args, headers: headers };
for(var p in ctrl) c[p] = ctrl[p];
var response = http.request(url, c);
```

### Emulation Limitations

- **Performance**: Extra function call overhead
- **Features**: None are hidden; `require()` works, and API v1 adds the legacy globals
- **Debugging**: Stack traces show emulation layer
- **Maintenance**: Emulation layer may lag behind API v2 updates

## Migration Path

### For New Plugins

**Always use API v2:**

```json
{
  "apiversion": 2
}
```

### For Existing API v1 Plugins

**Recommended**: Migrate to API v2

**Benefits**:

- ✅ No legacy wrapper layer
- ✅ Explicit module imports



See [API v1 to v2 Migration Guide](../guides/api-v1-to-v2-migration.md) for complete instructions.

## Version History

| Version | Status | Notes |
|---------|--------|-------|
| API v1 | Deprecated | Legacy globals and wrappers |
| API v2 | Current | Duktape, CommonJS modules |

## Recommendations

### For Plugin Developers

- ✅ **New plugins**: Use API v2
- ✅ **Existing plugins**: Migrate to API v2 when possible
- ⚠️ **Legacy plugins**: Continue working via emulation, but consider migration

### For Plugin Users

- ✅ Both API v1 and API v2 plugins work on modern Movian
- ✅ No action required from users
- ℹ️ API v2 plugins may perform better

## See Also

- [API v1 to v2 Migration Guide](../guides/api-v1-to-v2-migration.md) - Step-by-step migration
- [API Differences Reference](api-differences.md) - Complete API mapping
- [Plugin Architecture](architecture.md) - Overall plugin system
- [Manifest Reference](manifest-reference.md) - plugin.json specification
- [API Reference](api/README.md) - Complete API v2 documentation

## Source References

- **API v1 Emulation**: `res/ecmascript/legacy/api-v1.js`
- **`apiversion` handling**: `src/plugins.c:712`, `src/ecmascript/ecmascript.c:916`
- **Runtime Implementation**: `src/ecmascript/ecmascript.c`

---