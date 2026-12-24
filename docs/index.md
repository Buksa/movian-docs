# Movian Media Player - Developer Documentation

**Documentation checks run through `make test` in GitHub Actions.**
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)

**Movian** is a cross-platform media player designed for home theater PCs, set-top boxes, and embedded devices. This comprehensive documentation provides everything developers need to understand, extend, and contribute to the Movian ecosystem.

## 🎯 What is Movian?

Movian is a powerful, extensible media player that combines:

- **Cross-Platform**: Build scripts exist for Linux, macOS, Android, PlayStation 3, and Raspberry Pi
- **Plugin Architecture**: JavaScript-based plugin system for content providers and extensions  
- **Media Focus**: Optimized for video playback with support for numerous codecs and formats
- **Native Performance**: Written in C/C++ for optimal performance on resource-constrained devices
- **Custom UI Engine**: GLW (OpenGL Widget) system for creating responsive, themeable interfaces

### New to plugins?

Start with the [AI Handbook](ai-handbook/README.md): describe a plugin, let an AI agent write it, and check the result in a test player. No programming experience is needed.

### Target Audiences

This documentation serves four primary developer audiences:

| Audience | Primary Goals | Key Document |
|----------|---------------|-------------------|
| **Plugin Developers** | Create content providers, scrapers, and extensions | [Plugin Development Guide](plugins/README.md) |
| **UI Designers** | Customize themes, skins, and user interfaces | [UI & Theming Guide](ui/README.md) |
| **Core Contributors** | Modify core functionality and add features | [Architecture Overview](architecture/overview.md) |
| **System Integrators** | Embed Movian in other applications | [Installation & Build Guide](installation/README.md) |

## 🏗️ Architecture Overview

Movian's architecture is built around several key subsystems that work together to provide a complete media experience:

```mermaid
graph TB
    subgraph "User Interface"
        Views[View files / skins]
        Skins[Skins and themes]
        GLW[GLW UI]
    end

    subgraph "Application"
        Nav[Navigator]
        Pages[Page system]
        Props[Property tree]
        Settings[Settings manager]
        Events[Event system]
    end

    subgraph "Plugin System"
        JSEngine[ECMAScript runtime]
        Plugins[JavaScript plugins]
        PluginAPI[Plugin API]
    end

    subgraph "Media"
        Backends[Media backends]
        Pipeline[Media pipeline]
        Codecs[Audio/video codecs]
        Streaming[Network streaming]
    end

    subgraph "Core Services"
        Storage[Storage and database]
        Network[HTTP client]
        I18N[Internationalization]
        Metadata[Metadata services]
    end

    Views --> GLW
    Skins --> GLW
    GLW --> Props
    Plugins --> PluginAPI
    PluginAPI --> Props
    Nav --> Props
    Nav --> Backends
    Backends --> Pipeline
```

The arrows show selected relationships rather than every call path:

- Views and skins are rendered by GLW.
- GLW and the Plugin API use the property tree.
- Plugins call the Plugin API, which exposes operations to them.
- The Navigator uses properties and opens media backends.
- Media backends feed the media pipeline.

### Core Components

- **GLW (OpenGL Widget) System**: Custom UI rendering engine for creating responsive interfaces
- **ECMAScript Runtime**: JavaScript execution environment for plugins with native API bindings
- **Navigator & Page System**: Application flow control and page lifecycle management
- **Media Pipeline**: Multi-format playback with codec abstraction and streaming support
- **Plugin Architecture**: JavaScript environment for third-party extensions, with restricted file access

## 📚 Documentation Structure

### Quick Start Guides
- [Installation Guide](installation/README.md) - Build and install Movian on your platform
- [Your First Plugin](plugins/getting-started.md) - Create a simple content provider plugin
- [Customizing the UI](ui/getting-started.md) - Modify themes and create custom skins

### Core Documentation

#### 🔧 [Installation & Build System](installation/README.md)
Complete guides for building Movian from source on all supported platforms.

- **[Requirements](installation/requirements.md)** - System dependencies and prerequisites
- **[Linux Build Guide](installation/linux.md)** - Ubuntu, Debian, Fedora, and other distributions
- **[macOS Build Guide](installation/macos.md)** - Xcode setup and dependency management
- **[Windows](installation/windows.md)** - Movian Go or WSL2
- **[Cross-Platform Builds](installation/cross-platform.md)** - Android, PS3, and Raspberry Pi
- **[Troubleshooting](installation/troubleshooting.md)** - Common build issues and solutions

#### 🏛️ [Architecture Documentation](architecture/README.md)
Deep dive into Movian's internal design and component interactions.

- **[System Overview](architecture/overview.md)** - High-level architecture and design principles
- **[Application Lifecycle](architecture/lifecycle.md)** - Startup, initialization, and shutdown sequences
- **[Component Interaction](architecture/components.md)** - How major subsystems communicate
- **[Threading Model](architecture/threading.md)** - Concurrency patterns and synchronization
- **[Memory Management](architecture/memory.md)** - Resource allocation and cleanup strategies

#### 🔌 [Plugin Development](plugins/README.md)
Complete guide to creating JavaScript plugins for Movian.

- **[Getting Started](plugins/getting-started.md)** - Your first plugin
- **[Plugin Architecture](plugins/architecture.md)** - Lifecycle, manifest, and security model
- **[ECMAScript API Reference](plugins/api/README.md)** - Complete JavaScript API documentation
    - [Core APIs](plugins/api/core-api.md) - Service registration and page management
    - [HTTP Client](plugins/api/http-api.md) - Network requests and content fetching
    - [Storage APIs](plugins/api/storage-api.md) - Persistent data and SQLite database
    - [Settings APIs](plugins/api/settings-api.md) - Plugin configuration and preferences
- **Working Examples** - Complete plugin implementations
    - [Hello World](plugins/examples/hello-world/README.md) - Basic plugin structure
    - [Content Provider](plugins/examples/content-provider/README.md) - Media source integration
    - [Search Plugin](plugins/examples/search-plugin/README.md) - Search functionality
    - [Configurable Plugin](plugins/examples/configurable-plugin/README.md) - Settings and preferences
    - [Advanced UI Plugin](plugins/examples/advanced-ui-plugin/README.md) - Custom interface elements
- **[Best Practices](plugins/best-practices.md)** - Patterns, performance, and debugging

#### 🎨 [UI System & Theming](ui/README.md)
Master Movian's GLW rendering engine and create custom interfaces.

- **[GLW Architecture](ui/glw-architecture.md)** - OpenGL Widget system internals
- **View Files** - GLW view language
    - [Syntax Reference](ui/view-files/syntax-reference.md) - Complete language specification
    - [Elements Reference](ui/view-files/elements-reference.md) - All available UI elements
    - [Attributes Reference](ui/view-files/attributes-reference.md) - Element properties and values
    - [Expression System](ui/view-files/expressions.md) - Dynamic values and data binding
- **[Source Code Analysis](ui/source-analysis/README.md)** - Deep dive into GLW implementation
    - [Parser Analysis](ui/source-analysis/glw_view_parser.c.md) - Element and attribute parsing
    - [Lexer Analysis](ui/source-analysis/glw_view_lexer.c.md) - Token definitions and syntax
    - [Evaluator Analysis](ui/source-analysis/glw_view_eval.c.md) - Expression evaluation engine
- **[Theming System](ui/theming/skin-architecture.md)** - Create and customize skins
    - [Skin Structure](ui/theming/skin-structure.md) - Directory organization and file relationships
    - [Creating Skins](ui/theming/creating-skins.md) - Complete skin development workflow
    - [Theme Variables](ui/theming/theme-variables.md) - Customization and device adaptation
- **Widget Reference** - Available UI components
    - [Containers](ui/widgets/container.md) - Layout and positioning widgets
    - [Text Elements](ui/widgets/text.md) - Typography and text rendering
    - [Images](ui/widgets/image.md) - Image display and manipulation
    - [Lists & Grids](ui/widgets/list.md) - Data presentation widgets

#### 🎬 Media System
Understanding Movian's media playback pipeline and backend architecture.

- **[Pipeline Architecture](media/pipeline-architecture.md)** - Media processing flow
- **[Codec Support](media/codecs.md)** - Audio and video format handling
- **[Streaming Protocols](media/streaming.md)** - Network media sources
- **[Subtitle System](media/subtitles.md)** - Text overlay and synchronization

### Reference Documentation

#### 📖 [Complete API Reference](reference/README.md)
Comprehensive reference materials for quick lookup.

- **[API Index](reference/api-index.md)** - All JavaScript APIs with signatures
- **[Element Index](reference/element-index.md)** - All view file elements
- **[Attribute Index](reference/attribute-index.md)** - All element attributes
- **[Glossary](reference/glossary.md)** - Technical terms and definitions
- **[FAQ](reference/faq.md)** - Frequently asked questions
- **[Troubleshooting](reference/troubleshooting.md)** - Common issues and solutions

#### 🛠️ [Developer Tools](guides/README.md)
Practical guides for development workflows.

- **[Development Setup](guides/development-setup.md)** - IDE configuration and debugging tools
- **[Plugin Debugging](guides/debugging-plugins.md)** - JavaScript debugging techniques
- **[UI Debugging](guides/debugging-view-files.md)** - Layout and rendering troubleshooting
- **[Performance Optimization](guides/performance-optimization.md)** - Profiling and optimization strategies

## 🚀 Quick Start

### For Plugin Developers
```bash
# 1. Set up a test player: ai-handbook/setup.md
# No source build is needed to write a plugin.

# 2. Create your first plugin: ai-handbook/first-plugin.md
mkdir my-plugin
cd my-plugin
# Use the plugin guide to build and test it in Movian.
```

### For UI Designers
```bash
# 1. Examine existing skins
cd movian/glwskins/flat
# Study the view files and theme structure

# 2. Create custom theme
# Follow the theming guide: ui/theming/creating-skins.md
```

### For Core Contributors
```bash
# 1. Set up development environment
# Follow: guides/development-setup.md

# 2. Understand the architecture
# Read: architecture/overview.md
```

## 🤝 Contributing

We welcome contributions to both Movian and its documentation!

### Documentation Contributions
- **Found an error?** Open an issue or submit a pull request
- **Missing information?** Help us fill the gaps
- **Better examples?** Share your working code

### Code Contributions
- **Plugin development** - Create and share useful plugins
- **Core improvements** - Bug fixes and feature enhancements
- **Platform support** - Help with new platform ports

See our [Contributing Guide](CONTRIBUTING.md) for detailed information.

## 📄 License

Movian is licensed under the GNU General Public License v3.0. See the LICENSE file in the Movian source repository for details.

This documentation is licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).

## 🔗 Links

- **Movian upstream site**: https://movian.tv/
- **Source Code**: [https://github.com/andoma/movian](https://github.com/andoma/movian)
- **Issue Tracker**: [https://github.com/andoma/movian/issues](https://github.com/andoma/movian/issues)

---
**Source revision**: movian6 `08cbfc5fd`  
**Plugin API**: version 2; plugin JavaScript runs on Duktape (ES5.1)  
**Build scripts**: Linux, macOS, Android, PlayStation 3, and Raspberry Pi; no supported Windows port  
**Deployment**: GitHub Actions publishes the site from `master`.