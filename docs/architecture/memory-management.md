# Memory Management Implementation

This page maps native code boundaries; it does not define a shared
allocator ABI or table of fixed memory limits for Movian variants.

| Boundary | Where to inspect on the reviewed C tree |
| --- | --- |
| Model references and subscriptions | [Property API](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/prop/prop.h) |
| Packets and buffers | [Media buffer API](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/media/media_buf.h) |
| ECMAScript resources | [Host implementation](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ecmascript/ecmascript.c) and its native modules |
| Runtime/platform facilities | [Platform API](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/arch/arch.h), plus target-specific code |
| Go implementation | [Go media packages](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/media), [Go property packages](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/prop) |

## Reference Counting Implementation

Check acquisition and release together, especially if a handle is stored
for later use. Native bindings can wrap objects with different lifetime
rules; do not copy dummy pointer/refcount structs into real code or infer
where disposal occurs from a type declaration.

## Memory Debugging

Collect a minimal repeatable sequence and compare the same observation
window. A lifecycle trace that stops during startup cannot prove teardown.
For symbols, use the actual build whose behavior you captured; a trace
from another platform or a synthetic sample should be labeled as such.
See [ownership patterns](memory.md) and [DevKit](../guides/devkit.md).
