# Threading Model and Concurrency

C has platform thread abstraction in `src/arch/threads.h`; the native
property and media implementations provide different handoff points
for subscriptions and queued packets. A renderer event, an HTTP callback
and a media-queue update should not be treated as identical contexts.

## Thread Communication Patterns

- **Model updates:** publish small consistent property changes. Make
  subscribers cheap and test the effect of a burst.
- **Media pipeline:** separate packets pushed to a queue from frames
  actually decoded and presented. A fast producer can still wait on
  buffering, decoding or output.
- **Plugin callbacks:** test the synchronous and asynchronous methods you
  actually use. Separate API callback ordering from native worker identity.
  Keep one in-flight request per page when updating a catalog and check
  page ownership before committing delayed results.

### Thread Safety

Do not hold a native lock across an unreviewed callback that can call
back into the same subsystem. Reads routed through a UI or plugin
callback may observe a different generation of state than an earlier
network callback. For plugin diagnostics, tag each asynchronous
request with the route invocation it belongs to; ignore stale results
instead of expecting a specific worker order.

## Deadlock Prevention

For native work, check lock ownership and callback dispatch in the exact
source. Avoid inferring lock orders from a subsystem name. On Linux a
captured thread stack is a snapshot, not necessarily a deadlock: compare
several observations and include the action the viewer is waiting for.

C references: [thread abstraction](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/arch/threads.h), [property API](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/prop/prop.h),
[media queues](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/media/media_queue.c). Go uses its own
[property and event handling](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/prop); report the build before
comparing native stacks or goroutine output. See [diagnostic scenarios](threading-model.md).
