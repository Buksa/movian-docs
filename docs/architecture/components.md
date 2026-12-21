# Component Interaction and Architecture

## Core Component Architecture

Think of the property tree as a shared view of state, not an RPC bus
with a uniform response shape. Some properties are linked, some represent
collections, and some are blank until the relevant subsystem starts.
Do not infer player readiness from the existence of an HTTP port or a
single visible property.

| Component | Inputs | Observable outputs |
| --- | --- | --- |
| Plugin loader | Manifest, entry script, runtime capabilities | Loaded plugin or a load error in the log |
| Service registry | Title, endpoint and service visibility | Entry tile; does not open the endpoint |
| Navigator | URI, actions (including Back), backend result | Current page and navigation state |
| Page handler | Route captures, provider or fixture data | Page metadata, node list and loading state |
| GLW | Page/item properties, skin, input | Visible elements and focus |
| Media engine | Playable source, stream metadata, input | Clock, audio/video, track lists and end/error state |

## Component Interaction Patterns

### Property-Based Communication

Build page state before fetching; use ordinary API v2 page methods for
items instead of writing globals. Document the small model a custom
view consumes. A cloner changes which element supplies `$self`, so a
missing title can be a scope issue rather than a fetching issue.

### Event-Driven Architecture

Input and selection can schedule later work. Confirm receipt and final
state separately. For example, reload dispatch is not evidence that a
new JS generation loaded, and a queued route is not a returned catalog.

### Service Registration System

The C API v2 service wrapper exposes a service handle tied to a URL.
Registration and route matching are separate. If the tile is absent,
look at bootstrap and service creation first; if the tile appears but
opens an error page, examine the exact route.

## Error Handling and Recovery

A minimal reproducible issue should name the runtime build, action,
expected property transition, observed output and log without secrets.
After Back, callbacks must not publish to a closed page. After reload,
verify there are no duplicate resources. See [plugin lifecycle](../plugins/lifecycle.md)
and [runtime lifecycle](lifecycle.md).

Implementation references: [C property API](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/prop/prop.h),
[C service module](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/service.js),
[C backend API](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/backend/backend.h), [Go plugin manager](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/plugins).
