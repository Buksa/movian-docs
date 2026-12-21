# Memory Management Patterns

The reviewed C implementation exposes subsystem-specific reference and
destruction operations. A C property or media-buffer handle has an
ownership protocol defined by that API. Go object lifetime is different;
even there, a decoder, socket, listener or callback may need explicit
release. Native memory/JS data are not the same quantity.

## Ownership Models

For a plugin, the practical owner is normally one route invocation,
one plugin installation, or one settings/profile object. Track which
owner registered a subscription, timer, media request or callback.
When leaving the page, check whether the returned handle needs explicit
destruction and ensure outstanding I/O cannot modify stale state.

## Leak Detection

1. Start an isolated profile; open one fixture and let it settle.
2. Cycle open → interact → Back, measuring at the same point each time.
3. Compare against a no-interaction control. Expected caches can grow
   once and plateau; objects retained by old pages may accumulate instead.
4. Report process RSS separately from instrumented resource counts.
   Equal RSS does not prove resources are balanced, and growing RSS
   alone is not proof of a leak.

See [native ownership and evidence](memory-management.md) and
[DevKit](../guides/devkit.md).
