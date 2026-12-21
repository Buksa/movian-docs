# Movian performance optimization

Make one hypothesis and compare the same build, fixture, viewport and input
sequence before and after. Report wall time, frame/UI response, and memory
separately. Don't use a source diff, an idle profiler number, or a generic
language benchmark as evidence that a real catalog became faster.

## Measure the actual bottleneck

| Stage | Example measurement | First experiment |
| --- | --- | --- |
| Plugin entry | Time from route open to first visible row | Compare immediate static data with provider access. |
| Provider | Time from request to decoded usable page | Use a controlled fixture; isolate repeated requests and parsing. |
| Property/UI | Time to append rows and focus the next item | Compare small batches, real duplicate rates and missing artwork. |
| Rendering | Scroll with target resolution and same posters | Compare reduced image size, overdraw and layout churn one change at a time. |
| Media | Selection to first decoded frame and audible output | Check the exact codec/profile, device decoder and transport. |
| Lifecycle | Memory, pending work and responsiveness after repeated Back/reopen | Watch whether resource count or latency grows beyond steady state. |

## Practical changes that preserve semantics

- Page the catalog and keep one in-flight request. Use an explicit
  upper bound for retries/synthetic fixtures; preserve order and focus
  through append. [Pagination checks](pagination-and-caching.md).
- Scope caches by relevant inputs and retain only what you need.
  Distinguish first open from warm reopen and a cache hit from a fast
  provider.
- Use well-sized posters and keep fallback and loaded geometry stable.
  Measure GPU/decoder consequences on the target instead of requiring
  a fixed frame rate across devices.
- Avoid duplicating subscriptions on reload. Hold only the current
  page's data, and ignore late callbacks when the owning route is gone.

## Interpret differences carefully

C, Go and individual rendering backends can cache or lay out widgets
differently. Do not reproduce a scheduling accident to mimic a screenshot.
Write down the functional contract, such as focus staying on the same
card after reflow, and compare that contract on each runtime. Optional
GDB or log output can alter timing, and desktop screenshots do not attest
console performance.

[Debug a view](debugging-view-files.md) · [Verification levels](../tests/README.md).
