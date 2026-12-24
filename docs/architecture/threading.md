# [Threading Model](../reference/glossary.md#threading-model) and Concurrency

## Overview

Movian uses multiple threads for the UI, media decoding, network I/O, and background work. The [threading model](../reference/glossary.md#threading-model) uses platform-specific threading primitives with a common abstraction layer for communication between [components](../reference/glossary.md#component).

## Threading Architecture

### Core Threading Primitives

Movian's threading system is abstracted through platform-specific implementations:

**Threading Abstraction Layer:**
```c
// From src/arch/posix/posix_threads.h
typedef pthread_mutex_t hts_mutex_t;
typedef pthread_cond_t hts_cond_t;
typedef pthread_t hts_thread_t;

// Thread creation with priority support
void hts_thread_create_detached(const char *name, 
                               void *(*func)(void *), 
                               void *arg, int priority);
```

**Thread Priorities:**
```c
#define THREAD_PRIO_AUDIO         -10  // Highest priority
#define THREAD_PRIO_VIDEO         -5   // High priority
#define THREAD_PRIO_DEMUXER        3   // Above normal
#define THREAD_PRIO_UI_WORKER_HIGH 5   // UI responsiveness
#define THREAD_PRIO_UI_WORKER_MED  8   // Medium UI tasks
#define THREAD_PRIO_FILESYSTEM     10  // File operations
#define THREAD_PRIO_MODEL          12  // Data model updates
#define THREAD_PRIO_METADATA       13  // Metadata processing
#define THREAD_PRIO_UI_WORKER_LOW  14  // Low priority UI
#define THREAD_PRIO_METADATA_BG    15  // Background metadata
#define THREAD_PRIO_BGTASK         19  // Lowest priority
```

## Main Thread Architecture

### 1. Main Thread Responsibilities

The main thread handles:

- **UI Event Processing**: User input and interface updates
- **UI**: on Linux the main thread runs the GLW loop: input, layout, rendering, and the UI's own property courier

### 2. Main Thread Event Loop

```mermaid
graph TB
    A[Main Thread Start] --> B[Initialize Core Systems]
    B --> C[Start Background Threads]
    C --> D[Enter Event Loop]
    
    D --> E[Process UI Events]
    E --> F[Poll UI property courier]
    F --> G[Layout]
    G --> H[Render]
    H --> D
    
    D --> I[Shutdown Signal?]
    I -->|No| D
    I -->|Yes| J[Cleanup and Exit]
```

## Background Thread Categories

### 1. System Threads

**Software Installation Thread (`swthread`):**
```c
// Source excerpt: global configuration and helpers are defined elsewhere.
static void *swthread(void *aux)
{
#if ENABLE_PLUGINS
  plugins_load_all();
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

  hts_mutex_lock(&gconf.state_mutex);
  gconf.swrefresh = 0;
  while(!gconf.disable_upgrades) {
    int timeout = 0;
    while(gconf.swrefresh == 0) {
      timeout = hts_cond_wait_timeout(&gconf.state_cond, &gconf.state_mutex,
                                      12 * 3600 * 1000);
      if(timeout)
        break;
    }
    gconf.swrefresh = 0;
    hts_mutex_unlock(&gconf.state_mutex);
#if ENABLE_PLUGINS
    if(!timeout)
      plugins_upgrade_check();
#endif
    upgrade_refresh();
    hts_mutex_lock(&gconf.state_mutex);
  }
  hts_mutex_unlock(&gconf.state_mutex);
  return NULL;
}
```

**Service Probe Thread:**
```c
// Fragment from src/service.c: surrounding declarations and cleanup omitted.
static void *service_probe_loop(void *aux) {
    while(1) {
        // Find services that need probing
        LIST_FOREACH(s, &services, s_link) {
            if(s->s_need_probe) break;
        }
        
        if(s == NULL) {
            hts_cond_wait(&service_cond, &service_mutex);
            continue;
        }
        s->s_need_probe = 0;

        // Probe service (can take time, so unlock mutex)
        hts_mutex_unlock(&service_mutex);
        st = backend_probe(url, txt, sizeof(txt), 0);
        hts_mutex_lock(&service_mutex);
        
        // Update service status
        prop_set_string(s->s_prop_status, val2str(st, status_tab));
    }
}
```

### 2. Page Opening and Media Threads

Video and audio decoder threads are created per playback.

**Page Opening (`navopen` thread):**
```c
// From src/navigator.c
static void *nav_open_thread(void *aux) {
    nav_open_backend_aux_t *noba = aux;
    
    // Backend opening can be slow (network, file I/O)
    if(backend_open(noba->p, noba->url, 0))
        nav_open_errorf(noba->p, _("No handler for URL"));
    
    // Cleanup
    free(noba->url);
    prop_ref_dec(noba->p);
    free(noba);
    return NULL;
}

// Thread creation for page opening
hts_thread_create_detached("navopen", nav_open_thread, noba, 
                          THREAD_PRIO_MODEL);
```

### 3. Plugin Execution

Plugins use separate ECMAScript contexts, not dedicated plugin threads. A plugin's
JavaScript runs on the core thread that invokes it, under that context's lock.
Installed plugins load on `swinst`; route handlers run on `navopen`; timers run
on `estimer`.

## Synchronization Mechanisms

### 1. Mutex-Based Synchronization

**Global Mutexes:**
```c
// Navigator synchronization
static HTS_MUTEX_DECL(nav_mutex);

// Plugin system synchronization  
static HTS_MUTEX_DECL(plugin_mutex);
static HTS_MUTEX_DECL(autoplugin_mutex);

// Service system synchronization
hts_mutex_t service_mutex;
```

**Mutex Usage Patterns:**
```c
// Standard lock/unlock pattern
hts_mutex_lock(&nav_mutex);
// ... critical section ...
hts_mutex_unlock(&nav_mutex);

// Property operations with mutex
prop_subscribe(0,
    PROP_TAG_CALLBACK, callback_func, opaque,
    PROP_TAG_MUTEX, &nav_mutex,  // Specify mutex for thread safety
    PROP_TAG_ROOT, property,
    NULL);
```

### 2. Condition Variables

**State Coordination:**
```c
// Global state coordination
// gconf.state_mutex and gconf.state_cond are fields of the global gconf struct

// Wait for navigator to be ready
hts_mutex_lock(&gconf.state_mutex);
while(gconf.navigator_can_start == 0)
    hts_cond_wait(&gconf.state_cond, &gconf.state_mutex);
hts_mutex_unlock(&gconf.state_mutex);

// Signal navigator ready
hts_mutex_lock(&gconf.state_mutex);
gconf.navigator_can_start = 1;
hts_cond_broadcast(&gconf.state_cond);
hts_mutex_unlock(&gconf.state_mutex);
```

### 3. Property System Thread Safety

The property system provides thread-safe communication:

**Property Couriers:**
```c
// Thread-specific property courier
prop_courier_t *prop_courier_create_thread(hts_mutex_t *entrymutex,
                                          const char *name,
                                          int flags);

// Passive courier for main thread
prop_courier_t *prop_courier_create_passive(void);

// Waitable courier for background threads
prop_courier_t *prop_courier_create_waitable(void);
```

**Thread-Safe Property Operations:**
```c
// Property updates are automatically thread-safe
prop_set(property, "value", PROP_SET_STRING, "new_value");

// Subscriptions specify mutex for callback execution
prop_subscribe(0,
    PROP_TAG_CALLBACK, my_callback, opaque,
    PROP_TAG_MUTEX, &my_mutex,  // Callback runs with this mutex held
    PROP_TAG_ROOT, property,
    NULL);
```

## Thread Communication Patterns

### 1. Property-Based Communication

```mermaid
sequenceDiagram
    participant MT as Dispatch thread or courier
    participant PS as Property System
    participant BT as Background Thread
    participant CB as Callback
    
    BT->>PS: prop_set(property, value)
    PS->>PS: Queue notification
    PS->>MT: Wake it
    MT->>PS: Take queued notification
    PS->>CB: Execute callback (with subscription settings)
    CB->>PS: Update properties
```

### 2. Event-Based Communication

```mermaid
sequenceDiagram
    participant UI as UI Thread
    participant ES as Event sink (property)
    participant NT as Navigator callback
    participant BT as navopen thread
    
    UI->>ES: User action event
    ES->>NT: Delivered to the navigator
    NT->>BT: Start a thread for the page
    BT->>BT: backend_open()
    BT->>UI: Page properties change, UI updates
```

### 3. Asynchronous Operations

**Background Task Pattern:**
```c
// Fragment: process_url, url, and result_property are supplied by the caller.
typedef struct background_task {
    char *url;
    prop_t *result_prop;
} background_task_t;

static void background_worker(void *aux) {
    background_task_t *task = aux;
    
    // Perform long-running operation
    const char *result = process_url(task->url);
    
    // Update result property (thread-safe)
    prop_set(task->result_prop, "result", PROP_SET_STRING, result);
    
    // Cleanup
    free(task->url);
    prop_ref_dec(task->result_prop);
    free(task);
}

// Start background task
background_task_t *task = malloc(sizeof(background_task_t));
task->url = strdup(url);
task->result_prop = prop_ref_inc(result_property);

task_run(background_worker, task);
```

## Memory Management in Multi-threaded Context

### 1. Reference Counting

**Thread-Safe Reference Counting:**
```c
// Atomic reference counting for properties
prop_t *prop_ref_inc(prop_t *p);  // Atomic increment
void prop_ref_dec(prop_t *p);     // Atomic decrement, cleanup if zero

// Usage in multi-threaded context
prop_t *p = prop_ref_inc(shared_property);  // Safe to pass to other thread
// ... pass to background thread ...
// Background thread calls prop_ref_dec(p) when done
```

### 2. Resource Cleanup

**Subscription Cleanup:**
```c
// Fragment: callback is called with PROP_DESTROYED and must unsubscribe.
prop_sub_t *sub = prop_subscribe(PROP_SUB_TRACK_DESTROY,
    PROP_TAG_CALLBACK, callback, opaque,
    PROP_TAG_ROOT, property,
    NULL);

// The callback receives PROP_DESTROYED; call prop_unsubscribe() there.
```

**Thread-Safe Cleanup:**
```c
// Navigator cleanup with proper synchronization
void nav_fini(void) {
    hts_mutex_lock(&nav_mutex);
    navigator_t *nav;
    LIST_FOREACH(nav, &navigators, nav_link) {
        nav_close_all(nav, 1);  // Close all pages
    }
    hts_mutex_unlock(&nav_mutex);
}
```

## Deadlock Prevention

### 1. Lock Ordering

The source does not define one global lock order. Keep the order already used by
the code you change.

### 2. Lock-Free Operations

Where possible, atomic operations are used instead of locks:

```c
// Atomic reference counting
atomic_t refcount;
atomic_inc(&refcount);  // Increment
    if(atomic_dec(&refcount) == 0) {
    // Last reference, cleanup
}
```

### 3. Timed Waits

`hts_cond_wait_timeout()` waits for a signal or a timeout; the update thread uses
it to wake every 12 hours.

```c
// Timeout-based condition wait
int timeout = hts_cond_wait_timeout(&gconf.state_cond, 
                                   &gconf.state_mutex,
                                   12 * 3600 * 1000);  // 12 hour timeout
if(timeout) {
    // Handle timeout condition
}
```

## Performance Considerations

### 1. Thread Pool Management

- **On-demand threads**: one `navopen` thread per page open, and a task pool of up to 16 threads
- **Priority-Based Scheduling**: Critical threads (audio/video) get higher priorities
- **Resource Limits**: Background threads use lower priorities to avoid UI blocking

### 2. Lock Contention Minimization

- **Fine-Grained Locking**: Component-specific mutexes reduce contention
- **Short Critical Sections**: Locks are held for minimal time
- **Asynchronous Processing**: Long operations moved to background threads

### 3. Cache-Friendly Design

- **Queued notifications**: setting a property does not wait for subscribers

## Debugging and Monitoring

### 1. Thread Naming

All threads are created with descriptive names for debugging:

```c
hts_thread_create_detached("swinst", swthread, NULL, THREAD_PRIO_BGTASK);
hts_thread_create_detached("navopen", nav_open_thread, noba, THREAD_PRIO_MODEL);
hts_thread_create_detached("service probe", service_probe_loop, NULL, THREAD_PRIO_BGTASK);
```

### 2. Mutex Debugging

`hts_mutex_assert()` checks that a mutex is locked (by any thread):

```c
// Fragment: nav_mutex is defined and held by the caller.
hts_mutex_assert(&nav_mutex);
```

### 3. Property System Tracing

The property system includes tracing capabilities for debugging:

```c
#ifdef PROP_DEBUG
extern int prop_trace;
void prop_track_sub(prop_sub_t *s);
void prop_print_trace(prop_t *p);
#endif
```

Movian uses on-demand page-opening threads, a bounded task pool, decoder threads
for playback, and per-plugin locks to serialize ECMAScript callbacks.