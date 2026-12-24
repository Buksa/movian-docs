# Plugin Lifecycle

## Overview

Understanding the plugin lifecycle is crucial for developing robust Movian plugins. This document details the complete lifecycle from plugin discovery through execution and cleanup, including state transitions, error handling, and resource management.

## Lifecycle Phases

### 1. Discovery Phase

The plugin manager discovers plugins through multiple sources:

#### Repository Scanning
```c
// From plugins.c - plugin_load_repo()
static int plugin_load_repo(plugin_repo_t *pr) {
    // Fetch plugin metadata from remote repository
    // Parse plugin list and create plugin entries
    // Update plugin availability status
}
```

#### Installed Plugin Scanning
```c
// From plugins.c - plugin_load_installed()
static void plugin_load_installed(void) {
    // Scan <persistent>/mrp/installed for .zip packages
    // Load plugin.json from each archive
    // Create plugin entries for installed plugins
}
```

#### Development Plugin Loading
```c
// From plugins.c - plugins_init()
void plugins_init(char **devplugs) {
    // Load development plugins from specified paths
    // Enable debug mode (the file ACL stays on)
}
```

### 2. Installation Phase

When a user chooses to install a plugin:

#### Download Process
```c
// From plugins.c - plugin_install()
static int plugin_install(plugin_t *pl, const char *package) {
    // 1. Download plugin package from repository
    // 2. Validate ZIP file format
    // 3. Save as <persistent>/mrp/installed/<id>@<origin>.zip
    // 4. Load and validate plugin.json
    // 5. Update plugin state
}
```

#### Validation Steps
1. **Package Integrity**: Verify ZIP file format and structure
2. **Manifest Validation**: Parse and validate plugin.json
3. **Compatibility Check**: `showtimeVersion` from a repository entry decides whether Install is offered
4. **Blacklist Check**: Reject versions listed by the plugin blacklist

`<origin>` is `local` for a `.zip` opened from a file, and a hash of the full download address for a repository plugin. The same `id` with another address is therefore another plugin, with its own copy and its own saved data.

### 3. Loading Phase

Plugins are loaded at Movian startup, right after an install or upgrade, and (for `-p` plugins) on a manual reload:

#### Context Creation
```c
// From ecmascript.c - es_context_create()
static es_context_t *es_context_create(const char *id, int flags,
                                       const char *url, const char *storage) {
    // 1. Create ECMAScript execution context
    // 2. Initialize memory management
    // 3. Set up security sandbox
    // 4. Configure debug settings
}
```

#### Environment Setup
```c
// From ecmascript.c - es_create_env()
static void es_create_env(es_context_t *ec, const char *loaddir, 
                          const char *storage) {
    // 1. Create global objects and APIs
    // 2. Set up module resolution system
    // 3. Configure plugin-specific paths
    // 4. Add timers and console; modules are loaded later, by require()
}
```

#### Code Compilation and Execution
```c
// From ecmascript.c - ecmascript_plugin_load()
int ecmascript_plugin_load(const char *id, const char *url,
                           char *errbuf, size_t errlen,
                           int version, const char *manifest, int flags) {
    // 1. Create plugin execution context
    // 2. Set up Plugin global object
    // 3. Load API compatibility layer (if needed)
    // 4. Compile and execute main plugin file
}
```

### 4. Execution Phase

During execution, plugins interact with Movian's systems:

#### Service Registration
Plugins typically register services during initialization:
```javascript
// Example plugin service registration
var service = require('movian/service');

service.create("My Video Service", "myservice:start", "video", true);

new (require('movian/page').Route)("myservice:start", function(page) {
  page.type = "directory";
  page.loading = false;
});
```

#### Resource Management
The ECMAScript runtime tracks plugin resources:
```c
// From ecmascript.c - es_resource_create()
void *es_resource_create(es_context_t *ec, const es_resource_class_t *erc,
                         int permanent) {
    // Create and link resource to plugin context
    // Track for automatic cleanup
}
```

### 5. Unloading Phase

Plugin unloading can occur due to:

- User uninstallation
- Movian shutdown (the process ends; no plugin callback is documented for this)
- Plugin reload during development

A script error does not unload the plugin: it stays listed as loaded and the error appears in the log.

#### Resource Cleanup
```c
// From ecmascript.c - ecmascript_plugin_unload()
void ecmascript_plugin_unload(const char *id) {
    // 1. Find plugin context by ID
    // 2. Destroy all permanent resources
    // 3. Clean up volatile resources
    // 4. Release ECMAScript context
}
```

#### View Cleanup
```c
// From plugins.c - plugin_unload_views()
static void plugin_unload_views(plugin_t *pl) {
    // Remove all registered view components
    // Clean up UI integration points
}
```

## State Diagram

```mermaid
stateDiagram-v2
    [*] --> Discovered: Repository scan
    Discovered --> Downloading: User install
    Downloading --> Downloaded: Download complete
    Downloaded --> Installing: Validation passed
    Installing --> Installed: Installation success
    Installed --> Loaded: Movian startup (plugin.json read, main script run)
    Loaded --> Unloading: Uninstall, upgrade or manual reload
    Unloading --> Installed: Context unloaded
    Installed --> Removing: User uninstall
    Removing --> [*]: Removal complete
    
    Downloading --> Discovered: Download failed
    Installing --> Discovered: Install failed

```

## Error Handling

### Compilation Errors

When JavaScript compilation fails:
```c
// From ecmascript.c - es_load_and_compile()
static int es_load_and_compile(es_context_t *ec, const char *path, 
                               duk_context *ctx) {
    if(duk_pcompile(ctx, 0)) {
        TRACE(TRACE_ERROR, rstr_get(ec->ec_id), 
              "Unable to compile %s -- %s", path, 
              duk_safe_to_string(ctx, -1));
        return -1;
    }
}
```

### Runtime Errors

Runtime exceptions are caught and logged:
```c
// From ecmascript.c - es_dump_err_ex()
void es_dump_err_ex(duk_context *ctx, const char *native_func,
                    const char *native_file, int native_line) {
    // Extract error information
    // Log error with stack trace
    // Include native callsite information
}
```

### Plugin Record After a Script Error

Manifest errors are returned to the plugin manager. A missing or broken entry file is only written to the log; the plugin still shows as loaded.

A syntax or runtime exception is logged; `ecmascript_plugin_load` still returns success after the exception path, so the plugin remains listed as loaded.

Resources registered before the exception remain until explicit destruction or context unload; there is no automatic retry.

### Recovery Mechanisms

1. **Graceful Degradation**: Core Movian functionality continues
2. **Error Reporting**: Detailed error messages for debugging
3. **Cleanup**: Resources are released when the plugin is unloaded
4. **Reload**: A `-p` plugin can be reloaded by hand with Shift+F5

## Memory Management

### Context Memory Tracking

Each plugin context tracks memory usage:
```c
// From ecmascript.c - es_mem_alloc()
static void *es_mem_alloc(void *udata, duk_size_t size) {
    es_context_t *ec = udata;
    void *p = malloc(size);
    if(p != NULL) {
        ec->ec_mem_active += arch_malloc_size(p);
        ec->ec_mem_peak = MAX(ec->ec_mem_peak, ec->ec_mem_active);
    }
    return p;
}
```

### Resource Lifecycle

Resources are categorized by lifecycle:

#### Permanent Resources
- Routes, services, hooks, searchers, timers, and pending asynchronous HTTP requests
- Keep the plugin context alive while at least one exists

#### Volatile Resources
- File handles and SQLite databases
- Destroyed explicitly (`Core.resourceDestroy`, `close()`), by garbage collection, or when the context ends

### Garbage Collection

The ECMAScript runtime runs a garbage-collection pass each time a call into the plugin returns:
```c
// From ecmascript.c - es_context_end()
void es_context_end(es_context_t *ec, int do_gc, duk_context *ctx) {
    if(do_gc)
        duk_gc(ec->ec_duk, 0);
    // Additional cleanup logic
}
```

## Threading Model

### Context Threading

A plugin has one JavaScript heap protected by a mutex: only one callback of that plugin runs at a time. Plugins cannot create threads.

### Thread Safety

```c
// From ecmascript.c - es_context_begin()
duk_context *es_context_begin(es_context_t *ec) {
    atomic_inc(&ec->ec_refcount);
    hts_mutex_lock(&ec->ec_mutex);
    // Thread-safe context access
}
```

### Context Suspension

The core releases the plugin lock while a synchronous `http.request` waits, so other callbacks of the same plugin can run in between:
```c
// From ecmascript.c - es_context_suspend()
void es_context_suspend(es_context_t *ec, duk_context *ctx, 
                        duk_thread_state *state) {
    duk_suspend(ctx, state);
    hts_mutex_unlock(&ec->ec_mutex);
}
```

## Development Lifecycle

### Development Mode

Development plugins have special handling:

- **Manual Reload**: Shift+F5
- **Enhanced Debugging**: Detailed execution traces

### Debug Features

```c
// Debug mode enables additional logging
if(ec->ec_debug) {
    es_debug(ec, "Searching for module %s", id);
}
```

### Reload Mechanism

```c
// From plugins.c - plugins_reload_dev_plugin()
void plugins_reload_dev_plugin(void) {
    // Reload all development plugins
    // Unload each -p plugin and load it again (JS state is lost)
}
```

## Auto-Installation Lifecycle

### File Type Detection

Repository entries may declare `control.fileformats` triggers. The core records these triggers, but `plugin_probe_for_autoinstall()` returns immediately in this source revision.

### URI Pattern Matching

Repository entries may declare `control.uriprefixes` triggers. The core records these triggers, but `plugin_check_prefix_for_autoinstall()` returns immediately in this source revision.

## Performance Considerations

### Lazy Loading

All installed plugins and `-p` plugins are loaded at startup. Browsing a repository only reads its metadata.

### Context Reuse

One Duktape thread is kept for the next call; nothing else is cached.

### Resource Optimization

There are no memory limits, execution timeouts, or resource pools for ECMAScript plugins; an endless loop blocks that plugin.

## Best Practices

### Plugin Development

1. **Proper Initialization**: Handle all initialization errors gracefully
2. **Resource Cleanup**: Always clean up resources in error paths
3. **Error Handling**: Provide meaningful error messages
4. **Memory Efficiency**: Avoid memory leaks and excessive allocation

### Lifecycle Management

1. **State Tracking**: Maintain clear plugin state
2. **Missing modules**: `require()` throws if a module file is not found
3. **Version Compatibility**: Test across Movian versions
4. **Performance Monitoring**: Monitor resource usage

### Debugging

1. **Enable Debug Mode**: Use debug flags during development
2. **Log Strategically**: Add logging at key lifecycle points
3. **Test Error Paths**: Verify error handling works correctly
4. **Monitor Resources**: Track memory and resource usage

This comprehensive lifecycle management ensures plugins integrate seamlessly with Movian while maintaining system stability and performance.

## API Version Impact

The plugin lifecycle differs slightly based on API version:

### API v2 (Modern)

```javascript
// Immediate execution with CommonJS modules
var service = require('movian/service');
var page = require('movian/page');

service.create("My Service", "myservice:start", "video", true);

new page.Route("myservice:start", function(page) {
  page.type = "directory";
  // Page handler
  page.loading = false;
});
```

**Characteristics**:

- Module system with `require()`
- Global `Plugin` and `Core` objects
- No legacy wrapper layer
- ES5.1 only: no `let`/`const`, arrow functions, template strings, `Promise`, or `class`

### API v1 (Legacy - Emulated)

```javascript
// Global objects available immediately
var service = plugin.createService("My Service", "myservice:start", "video", true);

plugin.addURI("myservice:start", function(page) {
  page.type = "directory";
  // Page handler
  page.loading = false;
});
```

**Characteristics**:

- Global `showtime` and `plugin` objects
- `require()` also works; the legacy globals are added on top
- Extra wrapper layer for legacy API calls
- Deprecated (but still supported)

**Recommendation**: Use API v2 for new plugins. See [API Versions](api-versions.md) and [Migration Guide](../guides/api-v1-to-v2-migration.md) for more information.