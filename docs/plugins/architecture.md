# Plugin System Architecture

## Overview

Movian's plugin system provides a framework for extending the media player's functionality through JavaScript-based plugins. It runs each plugin in its own Duktape JavaScript heap. File access through `fs` is limited to the plugin's own directory and its storage directory unless the plugin grants itself additional access; network access is not restricted.

## API Versions

Movian plugins can use one of two API versions:

- **API v2** (Recommended): Modern CommonJS-based API with modules
- **API v1** (Legacy): Deprecated API with global showtime/plugin objects

**For new plugins, always use API v2.** See [API Versions](api-versions.md) for details and [Migration Guide](../guides/api-v1-to-v2-migration.md) to upgrade existing plugins.

The rest of this document describes the **API v2** architecture.

---

## Core Components

### Plugin Manager (`src/plugins.c`)

The plugin manager is the central component responsible for:

- **Plugin Discovery**: Scanning for installed plugins and repository plugins
- **Lifecycle Management**: Loading, initializing, running, and unloading plugins
- **State Management**: Tracking installation status, installed and available versions, and the minimum app version (`showtimeVersion`) from a repository
- **Repository Integration**: Fetching plugin metadata from remote repositories
- **Auto-installation**: The code records file-type and URI-prefix triggers from a repository's `control` block, but automatic installation is switched off in this source revision.

### ECMAScript Runtime (`src/ecmascript/ecmascript.c`)

The ECMAScript runtime provides:

- **JavaScript Engine**: Duktape-based JavaScript execution environment
- **Module System**: CommonJS-style module loading with native module support
- **Memory Management**: Per-plugin allocation tracking (active and peak bytes); no limit is enforced for ECMAScript plugins.
- **Security Sandbox**: Isolated execution context with configurable permissions
- **API Bindings**: Native C functions exposed to JavaScript plugins

## Plugin Architecture Diagram

```mermaid
graph TB
    subgraph "Movian Core"
        PM[Plugin Manager]
        ESR[ECMAScript Runtime]
        API[Native API Layer]
        FS[File System]
        NET[Network Layer]
        UI[UI System]
    end
    
    subgraph "Plugin Environment"
        PJ[plugin.json]
        JS[JavaScript Code]
        MOD[Modules]
        RES[Resources]
    end
    
    subgraph "Plugin Repository"
        REPO[Remote Repository]
        META[Plugin Metadata]
        PKG[Plugin Packages]
    end
    
    PM --> ESR
    PM --> REPO
    ESR --> API
    API --> FS
    API --> NET
    API --> UI
    
    PJ --> PM
    JS --> ESR
    MOD --> ESR
    RES --> FS
    
    REPO --> META
    REPO --> PKG
    PKG --> PJ
    PKG --> JS
```

## Plugin Types

Movian supports several types of plugins, each serving different purposes:

### ECMAScript Plugins (`type: "ecmascript"`)

The most common plugin type, written in JavaScript:

- **Content Providers**: Stream media from online sources
- **Search Engines**: Add search functionality for media content
- **UI Extensions**: Custom user interface components
- **Utility Plugins**: Tools and helper functions

### View Plugins (`type: "views"`)

View-only packages contain no code. Their `glwviews` entries add alternative views for a given class; the user picks one in settings.

### Bitcode Plugins

LLVM bitcode plugins use `type: "bitcode"` when the build includes VMIR support.

### `type: "javascript"`

Old SpiderMonkey plugins are not supported; repositories skip them, and loading one from a directory does not execute its JavaScript.

## Plugin Categories

Plugins are organized into functional categories:

| Category | Description | Examples |
|----------|-------------|----------|
| `tv` | Online TV streaming services | Live TV channels, IPTV |
| `video` | Video streaming platforms | YouTube, Netflix alternatives |
| `music` | Music streaming services | Spotify alternatives, radio |
| `cloud` | Cloud storage integration | Dropbox, Google Drive |
| `subtitles` | Subtitle providers | OpenSubtitles, custom sources |
| `glwview` | UI extensions | Custom themes, layouts |
| `glwosk` | On-screen keyboards | Input methods |
| `audioengine` | Audio decoders | Codec support |
| `other` | Miscellaneous utilities | Tools, converters |

## Security Model

### Sandboxing

Each plugin runs in an isolated ECMAScript context with:

- **Memory**: Each plugin has its own heap; usage is counted, not capped
- **File Access Control**: `fs` access is limited to the plugin directory and its storage directory unless the plugin grants itself additional access
- **Network**: Not restricted; a plugin can contact any host
- **API Limitations**: Plugins can call the APIs exposed by the runtime

### Permission System

Plugins can request additional permissions through entitlements:

```json
{
  "entitlements": {
    "bypassFileACLRead": false,
    "bypassFileACLWrite": false
  }
}
```
These permissions are set by the plugin author in `plugin.json`; the user is not asked. Without them, `fs` can access only the plugin's own directory and its storage directory.

### Blacklisting

A short hard-coded list in `src/plugins.c` names `custombg` (replaced by a built-in setting) and old versions of `oceanus` and `xperience`. A blacklisted plugin is uninstalled with a notification.

## Plugin States

Plugins progress through several states during their lifecycle:

```mermaid
stateDiagram-v2
    [*] --> Available: Repository scan
    Available --> Downloading: User install
    Downloading --> Installing: Download complete
    Installing --> Installed: Installation success
    Installed --> Loaded: Movian startup (plugin.json read, main script run)
    Loaded --> Installed: Upgrade or reload (context unloaded, then loaded again)
    Loaded --> [*]: Uninstall
    Installed --> Removing: User uninstall
    Removing --> [*]: Removal complete
    
    Available --> [*]: Repository update
    Downloading --> Available: Download failed
    Installing --> Available: Install failed
    Loading --> Installed: Load failed
```

## Component Interactions

### Plugin Loading Sequence

1. **Discovery**: Installed `.zip` packages in `mrp/installed` and directories given with `-p`
2. **Validation**: `plugin.json` must parse and have `type` and `id` (and `file` for code plugins); blacklisted versions are rejected
3. **Context Creation**: ECMAScript runtime context initialization
4. **Environment Setup**: API bindings and module system setup
5. **Code Execution**: Plugin JavaScript code execution
6. **Service Registration**: Plugin services registered with core system

### Module Resolution

The ECMAScript runtime uses a hierarchical module resolution system:

1. **Native modules**: `native/{name}` resolves to built-in C modules
2. **Compatibility alias**: `showtime/{name}` is treated as `movian/{name}`
3. **Plugin directory**: `{Plugin.path}/{name}.js`
4. **Core modules**: `dataroot://res/ecmascript/modules/{name}.js`

### Resource Management

Plugins can create and manage various types of resources:

- **Permanent**: Routes, services, hooks, and timers keep the plugin context alive while at least one exists.
- **Volatile**: File handles and databases are destroyed when the context has no permanent resources left.

## Performance Considerations

### Memory Management

- **Heap Monitoring**: Track memory usage per plugin context
- **Garbage Collection**: Automatic cleanup of unused objects
- **Resource Limits**: None for ECMAScript plugins.

### Execution Optimization

All installed plugins load at startup. Each script is read and compiled on every load. Keep the entry file small and `require()` heavy modules inside route handlers.

## Error Handling

### Plugin Errors

- **Compilation Errors**: JavaScript syntax or module loading errors
- **Runtime Errors**: Exceptions during plugin execution
- **API Errors**: Invalid API usage or parameter errors

### Recovery Mechanisms

- **Graceful Degradation**: Core functionality continues if plugins fail
- **Error Reporting**: Detailed error messages and stack traces
- **Reload**: A development plugin can be reloaded manually with Shift+F5.

## Development Tools

### Debug Mode

Plugins can be loaded in debug mode for development:

- **Enhanced Logging**: Detailed execution traces
- **Error Details**: Extended error information
- **Manual Reload**: Shift+F5 reloads the development plugin and the current page

### Development Plugins

Special handling for development plugins:

- **Local Loading**: Load plugins from local filesystem
- **Security**: `-p` does not relax the file ACL; the separate `--bypass-ecmascript-acl` option disables it
- **Reload**: Manual, with Shift+F5

## Integration Points

### Core System Integration

Plugins integrate with Movian's core systems through:

- **Service System**: Register services for content provision
- **Page System**: Create and manage UI pages
- **Property System**: Data binding and state management
- **Settings System**: Plugin configuration and preferences
- **Storage System**: Persistent data storage

### UI Integration

- **View Registration**: Custom UI components and layouts
- **Theme Integration**: Skin and theme customization
- **Event Handling**: User interaction and system events

This architecture extends Movian through plugin APIs while applying its filesystem access controls.