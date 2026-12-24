# Memory Management Patterns

This document describes the memory management patterns and practices used throughout the Movian codebase, including allocation strategies, ownership models, and resource cleanup mechanisms.

## Overview

Movian uses manual memory management in C with well-defined patterns for allocation, ownership, and deallocation. Understanding these patterns is essential for contributing to the core codebase and avoiding memory leaks or use-after-free bugs.

## Core Principles

### Memory Management Philosophy

1. **Explicit Ownership**: Every allocated resource has a clear owner responsible for deallocation
2. **Reference Counting**: Shared resources use reference counting for lifetime management
3. **RAII-like Patterns**: Resource acquisition and release are paired in predictable ways
4. **Pool Allocation**: Frequently allocated objects use memory pools for efficiency
5. **Leak checks for pools**: in debug builds `pool_destroy()` reports items that were not returned

### Allocation Strategies

**Stack Allocation**

- Used for temporary, short-lived data
- Automatic cleanup when function returns
- Preferred for small, fixed-size structures

**Heap Allocation**

- Used for long-lived or dynamically-sized data
- Requires explicit deallocation
- Managed through wrapper functions

**Pool Allocation**

- Used for frequently allocated/deallocated objects
- Reuses fixed-size objects through `pool_get()` and `pool_put()`
- Used for property nodes, media packet headers, GLW view tokens, clones, and style bindings

## Memory Allocation Functions

### Standard Allocation

```c
// src/main.h: wrappers over malloc/realloc/calloc; they can return NULL
void *mymalloc(size_t size);
void *mycalloc(size_t count, size_t size);
void *myrealloc(void *ptr, size_t size);

// release with free(); copy strings with strdup()
void mystrset(char **p, const char *s);   // free *p and store a copy of s
```

**Usage Example** (check the wrapper result):
```c
// Fragment: my_struct_t and the fields are defined by the caller.
my_struct_t *obj = mymalloc(sizeof(my_struct_t));
if (obj == NULL)
    return -1;

obj->field1 = value1;
obj->field2 = value2;

/* Use object... */

free(obj);
```

**Source Reference**: `src/main.h`, `src/arch/posix/posix.c`

On Linux and macOS the wrappers, `mymemalign()` included, call the C library directly and return NULL on
failure. The PS3 build replaces them with a TLSF heap (`src/arch/ps3/ps3_tlsf.c`).
`halloc()` / `hfree()` (`src/arch/halloc.h`) are used for large blocks such as pool segments.

### Checked Allocation

There are no overflow-checked allocation helpers. Check the size calculation
and the allocation result:

```c
#include <stdint.h>

// Fragment: count is an input; return -1 on failure.
if (count > SIZE_MAX / sizeof(int))
    return -1;
int *array = mymalloc(count * sizeof(int));
if (array == NULL)
    return -1;
```

### String Allocation

`fmt()` (`src/misc/str.h`) formats into a newly allocated string:

```c
// Fragment: base and index are inputs owned by the caller.
char *s = fmt("%s/%d", base, index);
/* ... */
free(s);
```

To build a longer string piece by piece use `htsbuf`
(`src/htsmsg/htsbuf.h`):

```c
// Fragment: name is an input owned by the caller.
htsbuf_queue_t hq;
htsbuf_queue_init(&hq, 0);
htsbuf_qprintf(&hq, "Hello %s", name);
char *s = htsbuf_to_string(&hq);
htsbuf_queue_flush(&hq);
free(s);
```

## Reference Counting

### Reference Counted Objects

Many Movian objects use reference counting for shared ownership:

```c
typedef struct refcounted_object {
    atomic_t refcount;
    void (*destructor)(struct refcounted_object *);
    // Object data...
} refcounted_object_t;

// Increment reference count
void object_retain(refcounted_object_t *obj);

// Decrement reference count, destroy if zero
void object_release(refcounted_object_t *obj);
```

**Usage Pattern**:
```c
// Create object (refcount = 1)
refcounted_object_t *obj = create_object();

// Share with another component
object_retain(obj);
pass_to_component(obj);

// Release when done
object_release(obj);  // Refcount = 1

// Component releases when done
object_release(obj);  // Refcount = 0, object destroyed
```

Counters are `atomic_t` fields updated with `atomic_inc()` and `atomic_dec()`; `atomic_dec()` returns the
new value (`src/arch/atomic.h`).

### Common Reference Counted Types

**Property Trees (`prop_t`)**
```c
prop_t *prop = prop_create_root(NULL);
prop_ref_inc(prop);  // Increment reference
// Use property...
prop_ref_dec(prop);  // Decrement reference
```

The counter keeps the memory valid, not the property's content (`src/prop/prop_i.h`).

**Source Reference**: `src/prop/prop_core.c`

**Media Buffers**

A `media_buf_t` has one owner and no reference count. It is allocated for a
media pipe and freed to it: `media_buf_alloc_locked()` /
`media_buf_alloc_unlocked()` and `media_buf_free_locked()` /
`media_buf_free_unlocked()` (`src/media/media_buf.h`).

**Events**
```c
event_t *e = event_create_action(ACTION_ACTIVATE);
event_addref(e);
// Use event...
event_release(e);
```

**Source Reference**: `src/event.c`

**Strings**: `rstr_alloc()`, `rstr_dup()` and `rstr_release()` (`src/misc/rstr.h`)

## Ownership Models

### Single Owner

**Pattern**: One component owns the object and is responsible for deallocation

```c
typedef struct component {
    char *name;           // Owned by component
    int *data;           // Owned by component
} component_t;

component_t *component_create(const char *name) {
    component_t *c = mymalloc(sizeof(component_t));
    c->name = strdup(name);  // Component owns copy
    c->data = mymalloc(sizeof(int) * 100);
    return c;
}

void component_destroy(component_t *c) {
    free(c->name);      // Free owned string
    free(c->data);      // Free owned array
    free(c);            // Free structure
}
```

### Shared Ownership

**Pattern**: Multiple components share ownership via reference counting

```c
typedef struct shared_resource {
    atomic_t refcount;
    char *data;
} shared_resource_t;

shared_resource_t *resource_create(void) {
    shared_resource_t *r = mymalloc(sizeof(shared_resource_t));
    atomic_set(&r->refcount, 1);
    r->data = mymalloc(1024);
    return r;
}

void resource_retain(shared_resource_t *r) {
    atomic_inc(&r->refcount);
}

void resource_release(shared_resource_t *r) {
    if (atomic_dec(&r->refcount) == 0) {
        free(r->data);
        free(r);
    }
}
```

### Borrowed References

**Pattern**: Component uses object without owning it

```c
void process_data(const component_t *c) {
    // c is borrowed, don't free it
    printf("Processing: %s\n", c->name);
    // No cleanup needed
}

void caller(void) {
    component_t *c = component_create("test");
    process_data(c);  // Borrow reference
    component_destroy(c);  // Caller still owns it
}
```

## Memory Pools

### Pool Allocation

```c
#include "misc/pool.h"

// Fragment: my_object_t is defined by the caller.
pool_t *pool = pool_create("my_objects", sizeof(my_object_t), POOL_ZERO_MEM);
my_object_t *obj = pool_get(pool);
pool_put(pool, obj);
pool_destroy(pool);
```

`POOL_ZERO_MEM` clears each item. In debug builds (`NDEBUG` not defined) each item remembers where it was
taken, and `pool_destroy()` prints the ones that were not returned.

**Source Reference**: `src/misc/pool.h`, `src/misc/pool.c`

### Common Pools

- Property nodes and notifications (`src/prop/prop_core.c`)
- Media packet headers, one pool per media pipe (`src/media/media.c`)
- GLW view tokens, clones, and style bindings (`src/ui/glw/glw.c`)

Events are allocated with `malloc` and widgets with `calloc`; neither is pooled.

## JavaScript Heaps

Each plugin context has its own Duktape heap; Movian counts its current and peak size
(`src/ecmascript/ecmascript.c`, `es_mem_alloc`). No limit is enforced.

## Resource Management Patterns

### RAII-like Cleanup

**Pattern**: Pair resource acquisition with cleanup using scope

```c
void function(void) {
    // Acquire resources
    char *buffer = mymalloc(1024);
    FILE *file = fopen("data.txt", "r");
    
    // Use resources...
    if (error_condition) {
        goto cleanup;  // Jump to cleanup on error
    }
    
    // Normal processing...
    
cleanup:
    // Release resources
    if (file) fclose(file);
    free(buffer);
}
```

### Cleanup Callbacks

**Pattern**: Register cleanup function for automatic resource release

```c
typedef struct resource_manager {
    void **resources;
    void (**cleanup_funcs)(void *);
    int count;
} resource_manager_t;

void register_cleanup(resource_manager_t *rm, void *resource, 
                     void (*cleanup)(void *)) {
    rm->resources[rm->count] = resource;
    rm->cleanup_funcs[rm->count] = cleanup;
    rm->count++;
}

void cleanup_all(resource_manager_t *rm) {
    for (int i = 0; i < rm->count; i++) {
        rm->cleanup_funcs[i](rm->resources[i]);
    }
}
```

### Destructor Pattern

**Pattern**: Objects have destructor function for cleanup

```c
typedef struct object {
    void (*destroy)(struct object *);
    // Object data...
} object_t;

void object_destroy(object_t *obj) {
    if (obj->destroy) {
        obj->destroy(obj);  // Call virtual destructor
    }
    free(obj);
}
```

## Thread Safety

### Atomic Operations

```c
#include "arch/atomic.h"

// Atomic integer operations
atomic_t counter;
atomic_set(&counter, 0);
atomic_inc(&counter);
atomic_dec(&counter);
int value = atomic_get(&counter);
```

**Source Reference**: `src/arch/atomic.h`

### Lock-Protected Allocation

```c
typedef struct protected_allocator {
    hts_mutex_t mutex;
    void *free_list;
} protected_allocator_t;

void *protected_alloc(protected_allocator_t *pa) {
    hts_mutex_lock(&pa->mutex);
    void *ptr = allocate_from_free_list(pa);
    hts_mutex_unlock(&pa->mutex);
    return ptr;
}
```

**Source Reference**: `src/arch/threads.h`

## Memory Debugging

### Leak Detection

Movian has no built-in allocation tracker. Debug builds only report items left
in a pool when the pool is destroyed. Use Valgrind for everything else.

### Valgrind Integration

```bash
valgrind --leak-check=full --show-leak-kinds=all ./build.linux/movian
```

## Common Patterns

### String Handling

```c
// Always duplicate strings when storing
typedef struct config {
    char *name;  // Owned copy
} config_t;

config_t *config_create(const char *name) {
    config_t *c = mymalloc(sizeof(config_t));
    c->name = strdup(name);  // Make owned copy
    return c;
}

void config_destroy(config_t *c) {
    free(c->name);  // Free owned string
    free(c);
}
```

### Array Management

```c
// Dynamic array with capacity tracking
typedef struct dynamic_array {
    void **items;
    int count;
    int capacity;
} dynamic_array_t;

void array_add(dynamic_array_t *arr, void *item) {
    if (arr->count >= arr->capacity) {
        arr->capacity = arr->capacity ? arr->capacity * 2 : 16;
        arr->items = myrealloc(arr->items, 
                              arr->capacity * sizeof(void *));
    }
    arr->items[arr->count++] = item;
}

void array_destroy(dynamic_array_t *arr) {
    free(arr->items);
    arr->items = NULL;
    arr->count = arr->capacity = 0;
}
```

### Circular Buffers

```c
typedef struct circular_buffer {
    void **items;
    int capacity;
    int read_pos;
    int write_pos;
} circular_buffer_t;

circular_buffer_t *cbuf_create(int capacity) {
    circular_buffer_t *cb = mymalloc(sizeof(circular_buffer_t));
    cb->items = mycalloc(capacity, sizeof(void *));
    cb->capacity = capacity;
    cb->read_pos = cb->write_pos = 0;
    return cb;
}

void cbuf_destroy(circular_buffer_t *cb) {
    free(cb->items);
    free(cb);
}
```

## Best Practices

### Do's

✅ **Check size arithmetic and the returned pointer**
```c
if (count > SIZE_MAX / sizeof(*items))
    return -1;
items = mymalloc(count * sizeof(*items));
if (items == NULL)
    return -1;
```

✅ **Initialize allocated memory**
```c
my_struct_t *obj = mycalloc(1, sizeof(my_struct_t));
// Or explicitly:
my_struct_t *obj = mymalloc(sizeof(my_struct_t));
memset(obj, 0, sizeof(my_struct_t));
```

✅ **Use reference counting for shared resources**
```c
prop_ref_inc(prop);  // Share ownership
// Use property...
prop_ref_dec(prop);  // Release ownership
```

✅ **Pair allocations with deallocations**
```c
void *ptr = mymalloc(size);
// Use ptr...
free(ptr);
```

✅ **NULL-check before freeing** (defensive programming)
```c
if (ptr != NULL) {
    free(ptr);
    ptr = NULL;  // Prevent double-free
}
```

### Don'ts

❌ **Don't return a pool item to the heap allocator**
```c
// Fragment: pool is an initialized pool_t *.
void *item = pool_get(pool);
free(item);  // Return it with pool_put(pool, item).
```

❌ **Don't leak on error paths**
```c
// WRONG: Leaks buffer on error
char *buffer = mymalloc(1024);
if (error) {
    return -1;  // Leaked buffer!
}
free(buffer);
```

❌ **Don't use after free**
```c
// WRONG: Use after free
free(ptr);
ptr->field = value;  // Undefined behavior!
```

❌ **Don't double-free**
```c
// WRONG: Double free
free(ptr);
free(ptr);  // Crash or corruption!
```

❌ **Don't forget to update reference counts**
```c
// WRONG: Missing ref_inc
prop_t *prop = get_property();
store_property(prop);  // Should call prop_ref_inc() first
```

## Allocation and Ownership

- **Stack allocation**: lifetime ends when the owning function returns
- **Pool allocation**: reuse fixed-size objects with `pool_get()` / `pool_put()`
- **Heap allocation**: dynamic size and explicit release
- **Reference counting**: shared ownership with a counter

### Optimization Strategies

**Batch Allocations**
```c
// Fragment: count is input and this code is inside a function.
if (count > SIZE_MAX / sizeof(my_struct_t))
    return -1;
my_struct_t *array = mycalloc(count, sizeof(*array));
if (array == NULL)
    return -1;
/* Use array, then release it with free(array). */
```

**Reuse Buffers**
```c
// Reuse buffer instead of reallocating
static char buffer[1024];
// Use buffer for temporary data
```

**Pool for Reusable Fixed-Size Items**
```c
// Fragment: initialize my_pool once before concurrent use.
static pool_t *my_pool;

void my_pool_init(void)
{
    my_pool = pool_create("my_items", sizeof(my_item_t), 0);
}

my_item_t *item = pool_get(my_pool);
/* Use item, then return it with pool_put(my_pool, item). */
pool_put(my_pool, item);
```

## See Also

- [Threading Model](threading-model.md) - Thread safety and synchronization
- [Architecture Overview](overview.md) - System architecture
- [Component Interaction](components.md) - Component relationships
- [Performance Optimization](../guides/performance-optimization.md) - Performance tuning
