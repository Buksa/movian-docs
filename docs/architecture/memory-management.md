# Memory Management Implementation

This document provides detailed implementation information about Movian's memory management system, including low-level allocation mechanisms, platform-specific implementations, and advanced memory management techniques.

## Overview

This document complements [Memory Management Patterns](memory.md) by focusing on implementation details, platform-specific code, and advanced topics. For general memory management patterns and best practices, see the [Memory Management Patterns](memory.md) document.

## Allocation Wrappers

`mymalloc()`, `myrealloc()`, `mycalloc()` and `mymemalign()` are implemented per
platform. On Linux and macOS they call the C library directly and return NULL on
failure (`src/arch/posix/posix.c`); release the memory with `free()`. The PS3
build replaces them with a TLSF heap (`src/arch/ps3/ps3_tlsf.c`).

`halloc()` / `hfree()` (`src/arch/halloc.h`) are used for large blocks such as
pool segments.

## Memory Pools

`src/misc/pool.h`:

```c
pool_t *pool_create(const char *name, size_t item_size, int flags);
void   *pool_get(pool_t *p);
void    pool_put(pool_t *p, void *ptr);
void    pool_destroy(pool_t *p);
```

`POOL_ZERO_MEM` clears each item. In debug builds (`NDEBUG` not defined) each
item remembers where it was taken, and `pool_destroy()` prints the ones that
were not returned.

## Reference Counting

Counters are `atomic_t` fields updated with `atomic_inc()` and `atomic_dec()`
(`src/arch/atomic.h`); `atomic_dec()` returns the new value.

- Properties: `prop_ref_inc()` / `prop_ref_dec()`; the counter keeps the memory
  valid, not the property's content (`src/prop/prop_i.h`)
- Events: `event_addref()` / `event_release()` (`src/event.h`)
- Strings: `rstr_alloc()`, `rstr_dup()`, `rstr_release()` (`src/misc/rstr.h`)

## JavaScript Heaps

Each plugin context has its own Duktape heap; Movian counts its current and peak
size (`src/ecmascript/ecmascript.c`, `es_mem_alloc`). No limit is enforced.

## Tools

Run a debug build under Valgrind:

```bash
valgrind --leak-check=full ./build.linux/movian
```

## See Also

- [Memory Management Patterns](memory.md) - High-level patterns and best practices
- [Threading Model](threading-model.md) - Thread safety and synchronization
- [Architecture Overview](overview.md) - System architecture
- [Performance Optimization](../guides/performance-optimization.md) - Performance tuning
