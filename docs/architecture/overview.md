# System Architecture Overview

Movian is a family of players. The C implementation uses native property
objects and a Duktape ECMAScript host. Movian Go has comparable concepts
but separate implementations. M7 is a separate C distribution; the
public Movian 6 source is not proof that an M7 binary matches line for line.

## High-Level Architecture

```mermaid
flowchart LR
    UI[GLW views and input] <--> P[Properties and events]
    N[Navigator and backends] <--> P
    X[Plugin routes and services] --> P
    N --> F[File access and media backends]
    F --> M[Media queues and decoders]
    M --> O[Audio and video output]
```

This is a responsibility diagram, not an exact call graph. The point for
a plugin developer is that publishing a route, rendering a row and
successfully playing a URI cross different boundaries.

## Core Components

| Responsibility | C | Go |
| --- | --- | --- |
| Process startup | `src/main.c` | `internal/app` and target entry point |
| Navigation | `src/navigator.c`, `src/backend/` | `internal/navigator/`, `internal/backend/` |
| Plugin loading and JS | `src/plugins.c`, `src/ecmascript/` | `internal/plugins/`, `internal/ecmascript/` |
| Shared model | `src/prop/` | `internal/prop/` |
| Rendering | `src/ui/glw/`, flat views in `glwskins/flat/` | `internal/ui/`, the target skin |
| Playback | `src/fileaccess/`, `src/media/`, `src/video/`, `src/audio2/` | `internal/fileaccess/`, `internal/media/`, `internal/video/`, `internal/audio/` |

## Data Flow

A service makes a plugin entry visible. A plugin *route* responds when the
navigator opens its URI. A directory route exposes page state (type,
title, loading and items). The UI observes those properties and renders a
layout. Selecting a video item opens its playback URI; backend selection,
decoding and output happen there, not inside the visible directory row.

The fast diagnostic sequence is service → exact route → model/items →
visible layout and focus → playback, stopping at the first wrong boundary.
Use [DevKit](../guides/devkit.md) for checks and [the playback guide](../media/streaming.md)
to distinguish navigation success from video output.

## Threading Model

C uses native synchronization and resource-specific lifetimes; Go's
goroutines and object ownership do not make C lock orders or limits
portable. See [threading](threading.md) and [lifecycle](lifecycle.md).

Source anchors: [C startup](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/main.c) · [C navigation](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/navigator.c) ·
[Go application](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/app).
