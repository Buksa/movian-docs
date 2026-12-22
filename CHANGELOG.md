# Changelog

All notable changes to the Movian Architecture Documentation will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- English and Russian lessons for building a two-screen plugin with an AI agent, selecting a row in a private test session and checking the result independently.
- Two offline labs, two API v2 project templates, four GLW views and a minimal skin.

### Changed
- Put the beginner path in its own AI Handbook section beside the full reference documentation.
- Repaired broken links and Cyrillic page anchors across the older pages.
- Required a strict build, language checks and offline plugin tests before Pages deployment.

### Fixed
- Replaced legacy API examples and broken catalog addresses. The fixtures now follow row links and flag common post-ES5 syntax.
- Removed obsolete validators, test results, release and glossary scripts, and the npm wrapper.

## [1.0.0] - 2024-11-08

### Added
- Initial comprehensive documentation release
- Complete plugin development guide with 4 working examples
- GLW architecture and rendering pipeline documentation
- Complete API reference for core, HTTP, storage, and settings APIs
- Installation guides for Linux and macOS with troubleshooting
- 109-term technical glossary with automated cross-referencing
- View file syntax reference with complete element and attribute catalog
- Widget system documentation (container, text, image, list, grid)
- Theming system with macro reference and global configuration
- OSD system documentation with 6 view file references
- Media player integration guide with playdeck system
- Focus control system and track selection UI patterns
- Performance optimization guide
- Debugging and troubleshooting guides
- Validation and testing framework
- Documentation standards and style guide
- Source code analysis tools
- Automated build and deployment system

### Documentation Structure
- **Architecture**: Overview, components, lifecycle, threading model
- **Plugin Development**: Complete API reference with working examples
- **UI & Theming**: GLW system, view files, widgets, theming, examples
- **Media System**: OSD, audio/video UI, playdeck system
- **Guides**: Debugging, performance, skin generation
- **Reference**: API index, element/attribute references, glossary, FAQ
- **Examples & Templates**: Project templates and reusable components
- **Testing & Quality**: Validation tools and test suites
- **Meta**: Documentation standards, accuracy tracking, update procedures

### Technical Highlights
- **25+ documentation pages** covering all major subsystems
- **15,000+ lines** of comprehensive technical documentation
- **100+ API methods** documented with signatures and examples
- **50+ working code examples** validated with automated tests
- **10+ Mermaid diagrams** for architecture visualization
- **6 complete view file examples** with validation
- **4 working plugin examples** with integration tests
- **Automated deployment** via GitHub Actions
- **Search functionality** with advanced indexing
- **Mobile-responsive** Material Design theme
- **Dark/light mode** support

### Quality Assurance
- Automated link validation
- Code example syntax checking
- Source reference validation
- Build validation on multiple platforms
- Comprehensive test suite
- Documentation standards enforcement

[Unreleased]: https://github.com/username/movian-docs/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/username/movian-docs/releases/tag/v1.0.0
