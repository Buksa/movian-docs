# Application [Lifecycle](../reference/glossary.md#lifecycle) and Startup Flow

## Overview

Movian follows a carefully orchestrated startup sequence that initializes [components](../reference/glossary.md#component) in dependency order, loads plugins, and prepares the user interface. This document details the complete application [lifecycle](../reference/glossary.md#lifecycle) from startup to shutdown.

## Startup Sequence

### Phase 1: Core Initialization (`main_init()`)

```mermaid
graph TD
    A[parse_opts in platform main] --> D[Unicode and Property System]
    D --> E[Callout] --> F[asyncio early init + INIT_GROUP_NET]
    F --> G[Logging] --> H[Settings] --> I[Notifications]
    I --> J[Cache path] --> K[Database] --> L[Blob Cache]
    L --> J2[Persistent path] --> K2[KV store] --> M[Metadata]
    M --> M2[Subtitles] --> N[Keyring] --> O[libav] --> P[INIT_GROUP_GRAPHICS]
    P --> Q[GLW Settings] --> R[Media] --> S[Service Registry] --> T[Backends]
    T --> U[Navigator] --> V[Audio] --> W[Plugin Manager] --> X[Device ID]
    X --> Y[Threads: geothread, swinst] --> Z[I18N] --> AA[Video Settings]
    AA --> BB[INIT_GROUP_IPC] --> CC[Service Discovery] --> DD[INIT_GROUP_API]
    DD --> EE[asyncio start] --> FF[Run Control]
```

#### Detailed Initialization Steps

**1. Basic Setup** (`src/main.c`, `main_init()`)
```c
// Initialize mutexes and global state
hts_mutex_init(&gconf.state_mutex);
hts_cond_init(&gconf.state_cond, &gconf.state_mutex);
gconf.exit_code = 1;

// Unicode and text processing
unicode_init();

// Property tree - core data model
prop_init();
init_global_info();
```

**2. Network and Logging**
```c
// Callout framework for delayed execution
callout_init();

// Early network initialization
asyncio_init_early();
init_group(INIT_GROUP_NET);

// Logging system
trace_init();
prop_init_late();
```

**3. Core Services**
```c
// Settings management
settings_init();

// Notification system
notifications_init();

// Create required directories
if(gconf.cache_path != NULL &&
   fa_makedirs(gconf.cache_path, errbuf, sizeof(errbuf))) {
  // Handle cache path creation failure
}

// Database initialization
#if ENABLE_SQLITE
db_init();
#endif

// Blob cache for efficient data storage
blobcache_init();

// Persistent storage path
if(gconf.persistent_path != NULL &&
   fa_makedirs(gconf.persistent_path, errbuf, sizeof(errbuf))) {
  // Handle persistent path creation failure
}

// Per-item key/value store
kvstore_init();
```

**4. Media and Plugin Systems**
```c
// Metadata handling
#if ENABLE_METADATA
metadata_init();
metadb_init();
decoration_init();
#endif

// Subtitle system
subtitles_init();

// Security keyring
keyring_init();

// LibAV codec library
#if ENABLE_LIBAV
av_lockmgr_register(fflockmgr);
av_log_set_callback(fflog);
av_register_all();
#endif

// Graphics initialization group
init_group(INIT_GROUP_GRAPHICS);

// GLW UI settings
#if ENABLE_GLW
glw_settings_init();
#endif

// Media subsystem
media_init();

// Service handling
service_init();

// Backend content handlers
backend_init();

// Navigator for page management
nav_init();

// Audio subsystem
audio_init();

// Plugin manager
#if ENABLE_PLUGINS
plugins_init(gconf.devplugins);
#endif
```

### Phase 2: Background Services

**Software Update Thread** (`swthread()`)
```c
static void *swthread(void *aux)
{
#if ENABLE_PLUGINS
  plugins_load_all();          // installed plugins
#endif
  upgrade_init();
  usage_start();

  if(!gconf.disable_upgrades) {
#if ENABLE_PLUGINS
    for(int i = 0; i < 10; i++) {
      if(!plugins_upgrade_check())
        break;
      navigator_can_start();
      sleep(i + i);
    }
#endif
    navigator_can_start();
    for(int i = 0; i < 10; i++) {
      if(!upgrade_refresh())
        break;
      sleep(i + 1);
    }
  } else {
    navigator_can_start();
  }
  // Then, unless upgrades are disabled: recheck every 12 hours
  // or when swrefresh() is called
}
```

### Phase 3: Plugin Loading (`plugins.c`)

**Plugin Discovery** (`plugins_init()`)
```c
// Source excerpt: core globals and helpers are defined elsewhere.
void plugins_init(char **devplugs)
{
  plugins_view_settings_init();
  hts_mutex_init(&plugin_mutex);
  plugins_setup_root_props();

  if(gconf.plugin_repo)                  // --plugin-repo
    plugin_repo_create(gconf.plugin_repo, NULL, 0);

  hts_mutex_lock(&plugin_mutex);
  if(devplugs != NULL) {                 // -p <path>
    const char *path;
    for(; (path = *devplugs) != NULL; devplugs++) {
      char errbuf[200];
      char buf[PATH_MAX];
      if(!fa_normalize(path, buf, sizeof(buf)))
        path = buf;
      plugin_load(path, "dev", errbuf, sizeof(errbuf),
                  PLUGIN_LOAD_FORCE | PLUGIN_LOAD_DEBUG);
    }
  }
  hts_mutex_unlock(&plugin_mutex);
  plguin_repo_load();                    // source spelling
}
```

**Installed Plugin Loading** (`plugins_load_all()`)
```c
void plugins_load_all(void)
{
  hts_mutex_lock(&plugin_mutex);
  plugin_load_installed();               // <persistent>/mrp/installed/
  hts_mutex_unlock(&plugin_mutex);
}
```

### Phase 4: Navigation System (`navigator.c`)

**Navigator Initialization** (`nav_init()`)
```c
void nav_init(void)
{
#if ENABLE_BOOKMARKS
  bookmarks_init();
#endif
  
  prop_t *navs = prop_create(prop_get_global(), "navigators");
  all_navigators = prop_create(navs, "nodes");
  prop_linkselected_create(all_navigators, navs, "current", NULL);
}
```

**Navigator Creation** (`nav_create()`)
```c
static navigator_t *nav_create(void)
{
  navigator_t *nav = calloc(1, sizeof(navigator_t));
  
  // Initialize page queues
  TAILQ_INIT(&nav->nav_pages);
  TAILQ_INIT(&nav->nav_history);

  // Create property structure
  nav->nav_prop_root = prop_create(all_navigators, NULL);
  nav->nav_prop_pages = prop_create(nav->nav_prop_root, "pages");
  nav->nav_prop_curpage = prop_create(nav->nav_prop_root, "currentpage");
  prop_t *eventsink = prop_create(nav->nav_prop_root, "eventSink");

  // Set up event handling
  nav->nav_eventsink = prop_subscribe(0,
    PROP_TAG_CALLBACK_EVENT, nav_eventsink, nav,
    PROP_TAG_MUTEX, &nav_mutex,
    PROP_TAG_ROOT, eventsink, NULL);

  // Open home page
  nav_open0(nav, NAV_HOME, NULL, NULL, NULL, NULL, NULL);
  
  return nav;
}
```

## Runtime Operation

### Page Navigation Flow

```mermaid
sequenceDiagram
    participant User
    participant Navigator
    participant Backend
    participant Plugin
    participant GLW
    
    User->>Navigator: Open URL
    Navigator->>Navigator: Create nav_page_t
    Navigator->>Backend: backend_open()
    Backend->>Plugin: Plugin handler (if applicable)
    Plugin->>Backend: Fills page.model properties
    Backend->>Navigator: Page content ready
    Navigator->>GLW: Update current page
    GLW->>User: Render new content
```

### Service Registration Flow

```mermaid
sequenceDiagram
    participant Service
    participant Registry
    participant Properties
    participant Settings
    
    Service->>Registry: service_create()
    Registry->>Properties: Create service properties
    Registry->>Settings: Register settings (if managed)
    Registry->>Registry: Add to service list
    Registry->>Properties: Update global service tree
```

### Plugin Loading Process

```mermaid
graph TD
    A[Plugin ZIP or directory] --> B[Read plugin.json]
    B --> C[Require id and type]
    C --> D[Check blacklist]
    D --> E{type?}
    E -->|ecmascript| H[Run the JavaScript file]
    E -->|views| I[No code to run]
    E -->|bitcode| J[Load native bitcode]
    H --> K[Register glwviews]
    I --> K
    J --> K
    K --> M[Plugin Ready]
```

## Shutdown Sequence

### Graceful Shutdown (`app_shutdown()`)

```mermaid
graph TD
    A[app_shutdown] --> B[Set exit code]
    B --> C[Start a 5 s forced-exit thread and the shutdown thread]
    C --> D[Send ACTION_STOP] --> E[Flush caches] --> F[arch_stop_req]
    F --> G{Result}
    G -->|IS_PROGRESSING| H[Platform main loop stops, then calls main_fini - this is Linux]
    G -->|IS_NOT_HANDLED| I[No platform uses this; the program still ends after 5 s]
    G -->|CALLER_MUST_HANDLE| J[Shutdown thread calls main_fini and arch_exit]
```

### Component Finalization (`main_fini()`)

**Shutdown Order** (`src/main.c`, `main_fini()`)
```c
void main_fini(void)
{
  // Early shutdown hooks
  shutdown_hook_run(1);
  
  // Destroy popup system
  prop_destroy_by_name(prop_get_global(), "popups");
  
  // Finalize initialization groups in reverse order
  fini_group(INIT_GROUP_API);
  fini_group(INIT_GROUP_IPC);
  
  // Shutdown major subsystems
#if ENABLE_PLAYQUEUE
  playqueue_fini();
#endif
  audio_fini();
  nav_fini();
  backend_fini();
  
  // Late shutdown hooks
  shutdown_hook_run(0);
  
  // Final cleanup
  blobcache_fini();
#if ENABLE_METADATA
  metadb_fini();
#endif
  kvstore_fini();
  notifications_fini();
  htsmsg_store_flush();
  
  trace_fini();
}
```

## Initialization Groups

Movian uses initialization groups to manage component dependencies:

### INIT_GROUP_NET
Network and TLS setup, network status, early parts of BitTorrent and usage reporting.

### INIT_GROUP_GRAPHICS
The FreeType font engine, font list and vector image rasterizer. The GLW UI is started later by the platform `main`.

### INIT_GROUP_IPC
Input and inter-process interfaces: stdin, input devices, CEC, LIRC (which ones exist depends on the platform).

### INIT_GROUP_API
JavaScript engine, HTTP control API, screenshot, metadata services (TMDB, TVDB, Last.fm) and others.

### INIT_GROUP_ASYNCIO
Network servers and discovery on the asyncio thread.

## Error Handling and Recovery

### Startup Failures
- **Critical Errors**: Immediate exit with error code
- **Non-Critical Errors**: Continue with reduced functionality
- **Resource Failures**: Fallback to alternative paths
- **Plugin Errors**: Skip problematic plugins, continue startup

### Runtime Error Recovery
- **Plugin errors**: a JavaScript exception is logged; the plugin is not restarted
- **Network issues**: the plugin repository and upgrade checks are retried up to 10 times
- **Memory Issues**: Garbage collection and cache cleanup

## Performance Considerations

### Startup Optimization
- **Deferred work**: installed plugins, repository and upgrade checks run on a background thread

`main_init()` runs subsystem initializers in order. It starts `geothread` and
`swinst` after the core systems and plugin manager are initialized. `geothread`
requests country metadata; `swinst` loads installed plugins and checks their
repository and application upgrades. Each startup upgrade check retries at most
ten times. `navigator_can_start()` runs when checks finish or upgrades are
disabled. Later, `swthread` waits up to 12 hours for `swrefresh` before checking
again. This is deferred work, not parallel initialization of components.

### Memory Management
- **Reference Counting**: Property system memory tracking
- **Pool Allocation**: Efficient memory allocation patterns
- **Cache Limits**: Bounded cache sizes with LRU eviction
- **Plugin Isolation**: each JavaScript plugin has its own Duktape heap (same process)

This lifecycle describes the initialization order, deferred background work, and shutdown paths implemented by Movian.