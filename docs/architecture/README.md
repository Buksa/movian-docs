# Movian Architecture

## Contents

- [System overview](overview.md): runtime boundaries and data flow.
- [Component interactions](components.md): service, route, properties, UI and playback.
- [Lifecycle](lifecycle.md): startup, page and shutdown evidence.
- [Threading](threading.md) and [concurrency diagnosis](threading-model.md).
- [Memory patterns](memory.md) and [native implementation map](memory-management.md).

## Architecture Diagrams

The [overview](overview.md#high-level-architecture) shows responsibility
boundaries. The [media pipeline](../media/pipeline-architecture.md#data-flow)
follows one selected video separately from the navigation and skin.

## Source References

The pages use public Movian 6 and Movian Go source anchors. C M7 builds
do not automatically inherit every feature or implementation detail,
and a named DevKit session is host tooling rather than an architecture
component.
