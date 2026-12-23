# Threading Model

This document describes Movian's threading architecture, synchronization primitives, and best practices for writing thread-safe code.

## Overview

Movian uses multiple threads for UI work, media decoding, network I/O, and background tasks:

- **UI thread**: GLW input, layout, rendering, and the UI property courier
- **Worker threads**: media decoding, network I/O, and deferred tasks
- **Plugin code**: runs on whichever core thread invokes it, under a per-plugin context lock

Understanding the threading model is essential for:
- Writing thread-safe plugins
- Contributing to core functionality
- Debugging concurrency issues
- Optimizing performance

## Thread Architecture

### Thread Types

```mermaid
graph TB
    A[Main Thread] --> B[UI Rendering]
    A --> C[Event Loop]
    A --> D[GLW System]
    
    E[Media Thread] --> F[Video Decode]
    E --> G[Audio Decode]
    E --> H[Synchronization]
    
    I[Network Threads] --> J[HTTP Requests]
    I --> K[Streaming]
    I --> L[Downloads]
    
    M[Worker Pool] --> N[File I/O]
    M --> O[Database]
    M --> P[Deferred tasks]
    
    Q[Background Threads] --> R[UPnP Discovery]
    Q --> S[Metadata Fetch]
    Q --> T[Background Sync]
```

### Core Callback Threads

The UI loop is not the callback thread for every subsystem. Core work is
distributed across named workers:

| Thread | Work |
| --- | --- |
| `swinst` | Load installed plugins and check repository/application upgrades |
| `navopen` | Open a page and run its route or backend handler |
| `estimer` | Run JavaScript timer callbacks |
| `propdispatch` | Deliver property notifications |
| UI thread | Run the GLW loop and its own property courier |

### Main Thread

**Responsibilities**:
- OpenGL rendering and UI updates
- Event processing and dispatch
- User input handling

**Characteristics**:
- Single-threaded for UI consistency
- Event-driven architecture
- Must not block for long operations
- Rendering cadence depends on the platform and its display synchronization

**Source Reference**: `src/arch/linux/linux_main.c`, `src/ui/glw/glw_x11.c`

On Linux, the main thread runs the GLW loop. Plugin JavaScript is instead
invoked on core threads such as `swinst`, `navopen`, and `estimer`; property
notifications are delivered by `propdispatch` workers or a subscription's
courier.

### Media Threads

The video decoder runs in `vd_thread()` (`src/video/video_decoder.c`) and the audio
decoder in `audio_decode_thread()` (`src/audio2/audio.c`). Each consumes packets
from the media pipe queues (`src/media/media_queue.c`) and waits on the queue
condition when it cannot proceed.

The video decoder selects control, auxiliary, and data buffers from its queues.
It holds the media-pipe mutex while examining queue state and waits on
`mq_avail` when paused or when required packets are not available. The audio
decoder also reads its control and data queues under the media-pipe mutex; it
waits when there is not enough output data or the queue is empty.

The decoder threads coordinate through each media pipe's mutex and condition
variables; they are not a single shared HTTP-style worker pool. The video thread
processes decoder control messages as well as packet data. The audio thread
accounts for output-buffer availability and pauses queue consumption when its
output is blocked.
Video decoder state and buffers are managed by the video decoder thread, while
audio queue state is handled by `audio_decode_thread()`. The queue condition
variable coordinates producers and consumers; packet ownership remains with the
media pipe rather than a shared atomic reference count.
Video and audio decoder threads are created for playback and consume separate
queues; they do not share one decoder queue. Queue operations use the media-pipe
mutex, and the condition variable wakes a decoder when new work or control data
arrives.

### Network Requests

There is no HTTP thread pool. The core HTTP implementation runs on its caller's
thread (`src/fileaccess/fa_http.c`). In plugin JavaScript, `http.request()`
without a callback blocks the current JavaScript invocation; with a callback,
`es_io.c` submits the request to the shared task pool.

The asynchronous path registers the callback with the plugin context and lets a
task thread perform the request. The synchronous path suspends the context lock
around native network I/O and resumes it before returning to JavaScript.

A callback-based request is still associated with the plugin that created it.
The task worker performs network I/O; JavaScript callback execution is
serialized by that plugin's context mutex. This lets unrelated plugins run
independently without making one plugin's callbacks concurrent.

### Worker Thread Pool

Movian's task API is declared in `src/task.h`:

```c
#include "task.h"
#include <stdlib.h>
#include <string.h>

/* Fragment: replace process_url() with the work required by the caller. */
static void
my_job(void *opaque)
{
  char *url = opaque;
  process_url(url);
  free(url);
}

static void
schedule_job(const char *url)
{
  task_run(my_job, strdup(url));
}
```

`task_run()` enqueues a job on the shared task pool. The pool grows on demand
to at most 16 threads and keeps at most two idle threads. A task group runs its
jobs one at a time in submission order:

```c
task_group_t *group = task_group_create();
task_run_in_group(my_job, strdup(url1), group);
task_run_in_group(my_job, strdup(url2), group);
task_group_destroy(group);  // releases the caller's reference; queued work remains
```

This is a fragment: `url1` and `url2` are inputs owned by the caller. Destroying
the group drops the caller's reference; it does not wait for queued work. Tasks
keep the group alive until its queue is empty. The scheduler puts a group back
at the tail when it has more work, so other active groups get a turn.

Ungrouped jobs can run on any available task thread. A task group guarantees
serial execution only within that group; different groups can progress on
different workers. `task_group_destroy()` is a reference release, not a join.

## Synchronization Primitives

### Thread Creation

Thread entry points have the signature `void *fn(void *opaque)`. Movian exposes
detached and joinable thread creation; both take a name, entry point, argument,
and priority. Detached threads have no handle to join. Joinable threads return a
handle that the owner must join before its storage goes out of scope.

```c
// Fragment: worker_main() and work_data are defined by the caller.
hts_thread_t worker;
hts_thread_create_joinable("worker", &worker, worker_main, work_data,
                           THREAD_PRIO_BGTASK);
hts_thread_join(&worker);
```

Use the joinable form only when the caller needs to wait for completion. The
thread argument's lifetime must cover the worker's use of it.

### Mutexes

**Basic Mutex Operations**:
```c
#include "arch/threads.h"

// Declare mutex
hts_mutex_t mutex;

// Initialize mutex
hts_mutex_init(&mutex);

// Lock mutex
hts_mutex_lock(&mutex);

// Critical section
// ...

// Unlock mutex
hts_mutex_unlock(&mutex);

// Destroy mutex
hts_mutex_destroy(&mutex);
```
`hts_mutex_trylock()` returns nonzero when the lock is busy and zero when it
acquires the lock. The caller must unlock it after a successful acquisition.
There is no timed mutex-lock API; use a condition-variable timed wait when a
wait needs a timeout.

**Recursive Mutex**:
```c
// Mutex that can be locked multiple times by same thread
hts_mutex_t recursive_mutex;
hts_mutex_init_recursive(&recursive_mutex);

// Can lock multiple times
hts_mutex_lock(&recursive_mutex);
hts_mutex_lock(&recursive_mutex);  // OK, same thread

// Must unlock same number of times
hts_mutex_unlock(&recursive_mutex);
hts_mutex_unlock(&recursive_mutex);
```

**Source Reference**: `src/arch/threads.h`, `src/arch/posix/posix_threads.c`

### Condition Variables

**Wait/Signal Pattern**:
```c
hts_mutex_t mutex;
hts_cond_t cond;
int ready = 0;

// Initialize
hts_mutex_init(&mutex);
hts_cond_init(&cond, &mutex);

// Waiting thread
hts_mutex_lock(&mutex);
while (!ready) {
    hts_cond_wait(&cond, &mutex);  // Atomically unlocks and waits
}
// ready is now true
hts_mutex_unlock(&mutex);

// Signaling thread
hts_mutex_lock(&mutex);
ready = 1;
hts_cond_signal(&cond);  // Wake one waiter
// or: hts_cond_broadcast(&cond);  // Wake all waiters
hts_mutex_unlock(&mutex);
```

**Timed Wait**:
```c
// Wait with timeout
int timeout_ms = 1000;
int result = hts_cond_wait_timeout(&cond, &mutex, timeout_ms);
if (result) {
    // Timeout occurred
}
```

`hts_cond_wait_timeout()` returns `1` when the wait times out and `0` otherwise.
The condition variable is initialized with its associated mutex.

```c
// Fragment: cond, mutex, and ready belong to shared state.
int timed_out = 0;
hts_mutex_lock(&mutex);
while(!ready && !timed_out)
  timed_out = hts_cond_wait_timeout(&cond, &mutex, 1000);
hts_mutex_unlock(&mutex);
```
The predicate is checked again after a wakeup; the timeout value is in
milliseconds.

**Source Reference**: `src/arch/threads.h`

Wait in a loop that rechecks the protected predicate after every wakeup. A
signal means the condition may have changed; it does not guarantee that the
predicate is true when the waiter reacquires the mutex.

### Atomic Operations

**Atomic Integer Operations**:
```c
#include "arch/atomic.h"

// Declare atomic variable
atomic_t counter;

// Initialize
atomic_set(&counter, 0);

// atomic_inc() returns void
atomic_inc(&counter);

// atomic_dec() returns the new value
int after_dec = atomic_dec(&counter);

// Atomic add returns the new value
int after_add = atomic_add_and_fetch(&counter, 5);

// Atomic read
int value = atomic_get(&counter);
```

`atomic_inc()` returns no value; `atomic_dec()` returns the new counter value.
`atomic_add_and_fetch()` also returns the new value. The header provides no
compare-and-swap or atomic-pointer operation.

**Source Reference**: `src/arch/atomic.h`



### Read-Write Locks

Movian has no read-write lock wrapper. Protect shared data with `hts_mutex_t`.

## Thread-Safe Data Structures

### Property System

The property system is thread-safe and uses internal locking:

```c
// Properties can be accessed from any thread
prop_t *prop = prop_create_root(NULL);

// Set value from any thread
prop_set_string(prop, "value");

// Subscribe from any thread
prop_subscribe(0, PROP_TAG_CALLBACK, callback_func, arg,
               PROP_TAG_ROOT, prop,
               NULL);
```

**Internal Locking**:
- All property operations are internally synchronized
- Callbacks run on a property dispatch thread, or on the courier named by the subscription
- No external locking required for basic operations

**Source Reference**: `src/prop/prop_core.c`

Subscriptions receive notifications through a courier or a property dispatch
thread. `PROP_SUB_EXPEDITE` requests priority delivery; ordinary property
updates are queued rather than run inline in the setter.

Subscriptions can select a courier or dispatch group; the default delivery
path uses property dispatch workers. A callback may therefore run on a
different thread from the code that changed the property.

### Event Queue

Events are thread-safe and can be dispatched from any thread:

```c
// Create event (any thread)
event_t *e = event_create_action(ACTION_ACTIVATE);

// Route the event to the global or navigator event sink
event_dispatch(e);
// Subscribers receive it on their own courier or dispatch thread
```

`event_dispatch()` routes every event to the global event sink and routes
navigation actions and URL-open events to the current navigator's event sink.
It does not post work to a main-thread callback queue.

The global sink is notified for all events. Navigation actions and `EVENT_OPENURL`
are also sent to `global.navigators.current.eventSink`; playback actions route
to the media event sink. Subscribers process notifications on their own
courier or dispatch thread, not necessarily on the thread that called
`event_dispatch()`.

**Source Reference**: `src/event.c`

### Media Buffers

A `media_buf_t` has one owner and no reference count. It is allocated for a media
pipe and freed to it: `media_buf_alloc_locked()` / `media_buf_alloc_unlocked()`
and `media_buf_free_locked()` / `media_buf_free_unlocked()` (`src/media/media_buf.h`).

Allocation and release are tied to the owning media pipe. Use the locked form
when the pipe mutex is held and the unlocked form when it is not; a buffer is
not shared by incrementing a reference count.

The locked and unlocked APIs describe the caller's mutex state; they are not
reference-counting variants.

## Thread Communication Patterns

### Background Tasks

To run a function on a worker thread, use the task API (`src/task.h`):

```c
#include "task.h"
#include <stdlib.h>
#include <string.h>

/* Fragment: replace the body with the background work for your application. */
static void
do_work(void *opaque)
{
  char *url = opaque;
  /* ... */
  free(url);
}

static void
schedule_work(const char *url)
{
  task_run(do_work, strdup(url));
}
```

Results are delivered back through properties: subscribers receive the change
on their own dispatch thread or courier.

### Producer-Consumer

**Queue Pattern**:
```c
typedef struct producer_consumer_queue {
    hts_mutex_t mutex;
    hts_cond_t cond;
    TAILQ_HEAD(, item) items;
    int max_size;
    int shutdown;
} pc_queue_t;

// Producer adds item
void pc_queue_put(pc_queue_t *q, item_t *item) {
    hts_mutex_lock(&q->mutex);
    
    // Wait if queue is full
    while (queue_size(q) >= q->max_size && !q->shutdown) {
        hts_cond_wait(&q->cond, &q->mutex);
    }
    
    if (!q->shutdown) {
        TAILQ_INSERT_TAIL(&q->items, item, link);
        hts_cond_signal(&q->cond);  // Wake consumer
    }
    
    hts_mutex_unlock(&q->mutex);
}

// Consumer gets item
item_t *pc_queue_get(pc_queue_t *q) {
    hts_mutex_lock(&q->mutex);
    
    // Wait for item
    while (TAILQ_EMPTY(&q->items) && !q->shutdown) {
        hts_cond_wait(&q->cond, &q->mutex);
    }
    
    item_t *item = NULL;
    if (!TAILQ_EMPTY(&q->items)) {
        item = TAILQ_FIRST(&q->items);
        TAILQ_REMOVE(&q->items, item, link);
        hts_cond_signal(&q->cond);  // Wake producer
    }
    
    hts_mutex_unlock(&q->mutex);
    return item;
}
```



### ECMAScript Thread Safety

Each plugin has its own ECMAScript context, protected by one lock
(`src/ecmascript/ecmascript.c`). Core threads acquire that lock before running
plugin JavaScript, so two callbacks from one plugin do not run simultaneously.
The lock serializes callbacks; it does not guarantee their completion order.

The following route-handler fragment uses ES5 syntax and demonstrates an
asynchronous HTTP callback:

```javascript
var page = require('movian/page');
var http = require('movian/http');

new page.Route('example:list', function(page) {
  page.type = 'directory';
  page.loading = true;

  http.request('https://api.example.com/data', {}, function(err, res) {
    page.loading = false;
    if (err) {
      page.error(String(err));
      return;
    }
    page.appendItem('http://example.com/video.mp4', 'video', {
      title: res.toString()
    });
  });
});
```

### Callback Thread Behavior

Page routes run on `navopen`, timer callbacks on `estimer`, and property
notifications on the courier or dispatch thread selected by the subscription.
Each enters the plugin's context lock before running JavaScript. The context
lock is per plugin, so callbacks from different plugins do not serialize on
the same lock.

### Plugin Best Practices

- Use a `page.Route` handler for plugin navigation; Movian does not call an
  `exports.start` function.
- Use an HTTP callback for non-blocking requests. Without a callback, the current
  JavaScript invocation blocks while the native request runs.
- JavaScript variables can be shared between callbacks of the same plugin, but
  asynchronous completion order is not fixed. Associate each result with its
  request rather than relying on launch order.

For independent HTTP requests, keep a request identifier with each callback
result. A serialized callback still may complete after a later request, so
serialization prevents concurrent mutation but does not establish request
ordering.

Each plugin context has a lock, but `es_context_suspend()` releases it while a
synchronous HTTP request is in native code. Another callback can run during
that wait; shared JavaScript state is serialized again when execution resumes.

## Deadlock Prevention

### Lock Ordering

**Lock Ordering**:

The source does not define one global lock order. Keep the order already used by
the code you change.

### Try-Lock Pattern

**Avoid Deadlock with Try-Lock**:
```c
// Try to acquire lock, back off if unavailable
int acquire_locks(hts_mutex_t *lock1, hts_mutex_t *lock2) {
    hts_mutex_lock(lock1);
    
    if (hts_mutex_trylock(lock2) != 0) {
        // Couldn't get lock2, release lock1 and retry
        hts_mutex_unlock(lock1);
        usleep(1000);  // Back off
        return 0;  // Retry
    }
    
    // Got both locks
    return 1;
}
```

### Lock-Free Alternatives

**Use Atomic Operations**:
```c
// Instead of:
hts_mutex_lock(&mutex);
counter++;
hts_mutex_unlock(&mutex);

// Use atomic:
atomic_inc(&counter);
```

**Use Lock-Free Queues**:
```c
// Lock-free single-producer single-consumer queue
typedef struct lockfree_queue {
    atomic_t read_pos;
    atomic_t write_pos;
    void **items;
    int capacity;
} lockfree_queue_t;
```

## Performance Considerations

### Lock Contention

**Minimize Lock Hold Time**:
```c
// GOOD: Short critical section
hts_mutex_lock(&mutex);
int value = shared_data;
hts_mutex_unlock(&mutex);
process_value(value);  // Outside lock

// BAD: Long critical section
hts_mutex_lock(&mutex);
int value = shared_data;
process_value(value);  // Inside lock - blocks other threads
hts_mutex_unlock(&mutex);
```

**Use Fine-Grained Locking**:
```c
// Instead of one global lock:
hts_mutex_t global_lock;

// Use per-object locks:
typedef struct object {
    hts_mutex_t lock;
    // Object data
} object_t;
```

### Thread Pool Sizing

**Optimal Thread Count**:
```c
// CPU-bound tasks: num_threads = num_cores
int num_threads = sysconf(_SC_NPROCESSORS_ONLN);

// I/O-bound tasks: num_threads = 2 * num_cores
int num_threads = 2 * sysconf(_SC_NPROCESSORS_ONLN);

// Fragment: threads, pool, and worker_thread are declared by the caller.
for (int i = 0; i < num_threads; i++) {
    hts_thread_create_joinable("worker", &threads[i], worker_thread, pool, THREAD_PRIO_BGTASK);
}
```

### Cache Line Alignment

**Avoid False Sharing**:
```c
// BAD: False sharing between threads
struct {
    int counter1;  // Thread 1 updates
    int counter2;  // Thread 2 updates
} shared_data;

// GOOD: Separate cache lines
struct {
    int counter1;
    char padding1[64 - sizeof(int)];
    int counter2;
    char padding2[64 - sizeof(int)];
} shared_data;
```

## Debugging

### Thread Debugging Tools

**GDB Thread Commands**:
```bash
# List all threads
(gdb) info threads

# Switch to thread
(gdb) thread 2

# Show thread backtrace
(gdb) thread apply all bt

# Break on thread creation
(gdb) catch syscall clone
```

**Helgrind (Valgrind)**:
```bash
valgrind --tool=helgrind ./build.linux/movian   # races and lock-order problems
valgrind --tool=drd ./build.linux/movian        # data races
```

**Thread Sanitizer (TSan)**:
```bash
# Compile with TSan
./configure --sanitize=thread
make -j$(nproc)

# Run with TSan
./build.linux/movian
```

### Common Issues

**Race Condition Detection**:
```c
// Fragment: data_mutex is declared by the caller.
void modify_shared_data(void) {
    hts_mutex_assert(&data_mutex);
    // Modify data
}
```

**Deadlock Detection**:

```bash
valgrind --tool=helgrind ./build.linux/movian
gdb -p <pid> -batch -ex 'thread apply all bt'   # where is every thread waiting?
```

## See Also

- [Memory Management](memory.md) - Memory allocation and ownership
- [Architecture Overview](overview.md) - System architecture
- [Component Interaction](components.md) - Component communication
- [Plugin Best Practices](../plugins/best-practices.md) - Thread-safe plugin patterns
