# Plugin Development

!!! note "Runtime scope"
    Source reference for these API examples is the public C Movian 6 branch.
    Use API v2 and ES5 for portable plugin code. M7 and Movian Go
    need their own runtime check; similarly named APIs do not establish
    equal behavior. Start with the [DevKit guide](../guides/devkit.md).

Complete guide for developing Movian plugins using JavaScript.

## Getting Started

- [Plugin Basics](getting-started.md) - Your first plugin
- [Plugin Architecture](architecture.md) - How plugins work
- [Manifest Reference](manifest-reference.md) - plugin.json specification
- [Plugin Lifecycle](lifecycle.md) - Loading, initialization, and cleanup

## [API](../reference/glossary.md) Documentation

- [Core API](api/core-api.md) - Essential plugin functions
- [HTTP API](api/http-api.md) - Network requests and responses
- [Storage API](api/storage-api.md) - Persistent data and settings
- [Page API](api/page-api.md) - UI pages and navigation
- [SQLite API](api/sqlite-api.md) - Database operations

## Examples

- [Hello World](examples/hello-world/README.md) - Minimal plugin example
- [Content Provider](examples/content-provider/README.md) - Media content plugin
- [Search Plugin](examples/search-plugin/README.md) - Search functionality
- [Configurable Plugin](examples/configurable-plugin/README.md) - Settings and preferences
- [Advanced UI Plugin](examples/advanced-ui-plugin/README.md) - Complex user interfaces

## Best Practices

- [Development Patterns](best-practices.md) - Recommended approaches
- [Error Handling](api/error-handling.md) - Robust error management
- [Performance](api/performance.md) - Optimization techniques
- [Security](api/security.md) - Safe plugin development