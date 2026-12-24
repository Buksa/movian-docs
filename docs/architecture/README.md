# Movian Architecture

This section covers Movian's core architecture and system design.

## Contents

- [System Overview](overview.md) - High-level architecture and [components](../reference/glossary.md#component)
- [Component Interaction](components.md) - How major systems communicate
- [Application Lifecycle](lifecycle.md) - Startup, initialization, and shutdown
- [Threading](threading.md) - Which threads exist and how they talk to each other
- [Threading Primitives](threading-model.md) - Mutexes, condition variables, queues and plugin callbacks
- [Memory Management](memory.md) - Allocation, pools and reference counting

## Architecture Diagrams

The architecture documentation includes comprehensive diagrams showing:

- System [component](../reference/glossary.md#component) relationships
- Data flow between subsystems
- Plugin integration points
- Startup and shutdown sequences

## Source References

Key files for understanding Movian's architecture:

- `src/main.c` - Application entry point
- `src/navigator.c` - Navigation and page management
- `src/service.c` - Service registration system
- `src/plugins.c` - Plugin loading and [lifecycle](../reference/glossary.md#lifecycle)