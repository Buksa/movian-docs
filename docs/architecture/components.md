# [Component](../reference/glossary.md#component) Interaction and Architecture

## Overview

Movian's architecture is built around a modular [component](../reference/glossary.md#component) system where different subsystems communicate through well-defined interfaces. The core architecture follows a layered approach with clear separation of concerns between the native C core, the JavaScript plugin runtime, and the UI rendering system.

## Core [Component](../reference/glossary.md#component) Architecture

```mermaid
graph TB
    A[Main Application] --> B[Property System]
    A --> C[Event System]
    A --> D[Navigator]
    A --> E[Service Manager]
    A --> F[Plugin System]
    A --> G[Media Engine]
    A --> H[GLW UI System]
    
    B --> I[Component Communication]
    C --> I
    D --> I
    E --> I
    F --> I
    G --> I
    H --> I
    
    F --> J[ECMAScript Runtime]
    F --> K[Plugin Loader]
    H --> L[View Files]
    H --> M[Skin System]
    
    subgraph "Core Services"
        N[Backend System]
        O[File Access]
        P[Network Stack]
        Q[Database]
    end
    
    E --> N
    E --> O
    E --> P
    E --> Q
```

## Component Interaction Patterns

### 1. Property-Based Communication

The property system (`src/prop/prop.h`) serves as the primary communication mechanism between components:

**Key Features:**

- **Hierarchical Structure**: Properties form a tree structure with global root
- **Subscription Model**: Components can subscribe to property changes
- **Thread-Safe**: All property operations are thread-safe with mutex protection
- **Event-Driven**: Property changes trigger callbacks in subscribed components

**Communication Flow:**
```mermaid
sequenceDiagram
    participant A as Component A
    participant PS as Property System
    participant B as Component B
    
    A->>PS: prop_set("path.to.value", data)
    PS->>PS: Update property tree
    PS->>B: Callback notification
    B->>PS: prop_get("path.to.value")
    PS->>B: Return current value
```

**Example Usage:**
```c
// Component A sets a property
prop_set(nav->nav_prop_curpage, "url", PROP_SET_STRING, url);

// Component B subscribes to changes
prop_subscribe(0,
    PROP_TAG_CALLBACK_STRING, url_changed_callback, opaque,
    PROP_TAG_NAMED_ROOT, nav->nav_prop_curpage, "page",
    PROP_TAG_NAME("page", "url"),
    NULL);
```

### 2. Event-Driven Architecture

The event system (`src/event.h`) handles user interactions and system events:

**Event Types:**

- **User Actions**: Navigation, playback control, UI interaction
- **System Events**: URL opening, page navigation, media events
- **Internal Events**: Component lifecycle, state changes

**Event Flow:**
```mermaid
graph LR
    A[User Input] --> B[Event Creation]
    B --> C[Event Dispatch]
    C --> D[Navigator]
    C --> E[Media Player]
    C --> F[Plugin System]
    C --> G[UI System]
    
    D --> H[Page Navigation]
    E --> I[Playback Control]
    F --> J[Plugin Events]
    G --> K[UI Updates]
```

### 3. Service Registration System

The service manager (`src/service.c`) provides a registry for content providers and system services:

**Service Architecture:**
```mermaid
graph TB
    A[Service Manager] --> B[Service Registry]
    B --> C[System Services]
    B --> D[Plugin Services]
    B --> E[Discovered Services]
    
    C --> F[Settings Service]
    C --> G[Plugin Manager Service]
    D --> H[Content Providers]
    D --> I[Plugin-created shortcuts on the home page]
    E --> J[Network Discovery]
    E --> K[UPnP/DLNA Services]
```

## Component Lifecycle Management

### 1. Application Startup Sequence

The main initialization follows a structured sequence in `main_init()`:

```mermaid
sequenceDiagram
    participant M as Main
    participant P as Property System
    participant S as Settings
    participant N as Navigator
    participant PS as Plugin System
    participant U as UI System
    
    M->>M: Initialize threading primitives
    M->>P: prop_init() - Initialize property tree
    M->>S: settings_init() - Load configuration
    M->>N: nav_init() - Initialize navigation
    M->>PS: plugins_init() - Plugin manager and -p plugins
    M->>M: Start background threads (load installed plugins)
    M->>U: UI system initialization
```

**Initialization Groups:**

- **INIT_GROUP_NET**: network and TLS setup, network status, early BitTorrent and usage reporting
- **INIT_GROUP_GRAPHICS**: FreeType font rasterizer; the UI itself starts later from platform `main`
- **INIT_GROUP_IPC**: input and inter-process interfaces such as stdin, CEC and LIRC, depending on platform
- **INIT_GROUP_API**: JavaScript engine, HTTP control API, screenshot and metadata services
- **INIT_GROUP_ASYNCIO**: network servers and discovery on the asyncio thread

### 2. Component Dependencies

Components have clear dependency relationships:

```mermaid
graph TB
    A[Threading Primitives] --> B[Property System]
    B --> C[Settings System]
    C --> D[Service Manager]
    D --> E[Navigator]
    E --> F[Plugin System]
    F --> G[UI System]
    
    B --> H[Event System]
    H --> E
    H --> F
    H --> G
```

## Inter-Component Communication Mechanisms

### 1. Navigator Component

The navigator (`src/navigator.c`) manages page lifecycle and navigation:

**Key Responsibilities:**

- Page creation and destruction
- Navigation history management
- URL routing and backend selection
- Bookmark management

**Communication Interfaces:**
```c
// Event-based navigation
static void nav_eventsink(void *opaque, event_t *e) {
    navigator_t *nav = opaque;
    if(event_is_action(e, ACTION_NAV_BACK)) {
        nav_back(nav);
    } else if(event_is_type(e, EVENT_OPENURL)) {
        // Handle URL opening
    }
}

// Property-based state updates
prop_set_int(nav->nav_prop_can_go_back, can_go_back);
```

### 2. Plugin System Integration

The plugin system (`src/plugins.c`) provides runtime extensibility:

**Plugin Communication:**

- **JavaScript API**: ECMAScript runtime for plugin execution
- **Property Binding**: Plugins can read/write properties
- **Event Handling**: Plugins receive and generate events
- **Service Registration**: Plugins can register as content providers

**Plugin Lifecycle:**
```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Loaded : plugin_load()
    Loaded --> Running : ECMAScript execution
    Running --> Unloading : plugin_unload()
    Unloading --> [*]
    
```

### 3. UI System Communication

The GLW UI system communicates through:

**View File Processing:**

- View files define UI structure and behavior
- Property bindings connect UI to application state
- Event handlers process user interactions

**UI Update Flow:**
```mermaid
sequenceDiagram
    participant A as Application Logic
    participant P as Property System
    participant U as UI System
    participant V as View Files
    
    A->>P: Update application state
    P->>U: Property change notification
    U->>V: Update UI elements
    V->>U: Render changes
```

## Memory Management and Resource Cleanup

### 1. Reference Counting

Components use reference counting for memory management:

```c
// Property reference management
prop_t *p = prop_ref_inc(property);  // Increment reference
// ... use property ...
prop_ref_dec(p);  // Decrement reference, cleanup if zero
```

### 2. Subscription Management

A subscription can be told that its property was destroyed; it must then unsubscribe itself:

```c
// The callback is told when the property is destroyed; it must unsubscribe.
// Fragment: s points to a my_state_t with a prop_sub_t *sub member.
static void my_sub_cb(void *opaque, prop_event_t event, ...) {
    my_state_t *s = opaque;
    if(event == PROP_DESTROYED)
        prop_unsubscribe(s->sub);
}

s->sub = prop_subscribe(PROP_SUB_TRACK_DESTROY,
    PROP_TAG_CALLBACK, my_sub_cb, s,
    PROP_TAG_ROOT, property,
    NULL);
```

### 3. Component Shutdown

Shutdown follows reverse initialization order:

```mermaid
sequenceDiagram
    participant M as main_fini()
    participant A as API and IPC groups
    participant P as Playqueue and Audio
    participant N as Navigator and Backend
    participant S as Caches and databases

    M->>M: early shutdown hooks
    M->>A: fini_group (JavaScript contexts are destroyed here)
    M->>P: playqueue_fini, audio_fini
    M->>N: nav_fini, backend_fini
    M->>M: slow shutdown hooks
    M->>S: blobcache, metadb, kvstore, notifications, settings store
    M->>M: trace_fini
```

## Error Handling and Recovery

### 1. Component Isolation

- A JavaScript exception in a plugin is caught and logged
- A faulty view can crash the whole application (for example, a `video` widget without `itemModel` or `%` by zero)
- A failed URL open is reported on the page

### 2. State Recovery

The property system stores component state:

- Component state is stored in properties
- Settings and per-item values persist across restarts

## Performance Considerations

### 1. Asynchronous Operations

Long-running operations use background threads:

- Plugin loading and execution
- Network operations
- File system access
- Media processing

### 2. Notification Queues

Property notifications are queued and delivered on courier or dispatch threads,
so the code that sets a value does not wait for subscribers. A subscription may
ask for priority delivery with `PROP_SUB_EXPEDITE`.

## Component Extension Points

### 1. Backend System

New content sources can be added through the backend interface:

```c
static backend_t be_myproto = {
    .be_canhandle = my_canhandle,
    .be_open = my_open_url,
    .be_search = my_search,
};

BE_REGISTER(myproto);
```

### 2. Service Providers

Components can register as service providers:

```c
service_t *service = service_create(
    "service_id",
    "Service Title", 
    "service://url",
    "service_type",
    "icon_url",
    probe_enabled,
    enabled,
    SVC_ORIGIN_SYSTEM
);
```

This architecture provides extension points for content sources, UI customization, and platform-specific implementations.