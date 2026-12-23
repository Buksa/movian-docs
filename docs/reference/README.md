# Reference Documentation

Quick reference materials for Movian development.

## [API](glossary.md#api-application-programming-interface) References

- [Complete API Index](api-index.md) - All [APIs](glossary.md#api-application-programming-interface) organized [by category](glossary.md#by-category)
- [Element Reference](element-reference.md) - All view file elements
- [Attribute Reference](attribute-index.md) - All element attributes

## General References

- [Glossary](glossary.md) - Technical terms and definitions
- [FAQ](faq.md) - Frequently asked questions
- [Troubleshooting](troubleshooting.md) - Common issues and solutions

## Quick Lookup Tables

### Plugin [APIs](glossary.md#api-application-programming-interface)
| [API](glossary.md#api-application-programming-interface) | Purpose | Documentation |
|-----|---------|---------------|
| `movian/http` | Network requests | [HTTP API](../plugins/api/http-api.md) |
| `movian/page` | UI pages | [Page API](../plugins/api/page-api.md) |
| `movian/store` | Data storage | [Storage API](../plugins/api/storage-api.md) |
| `movian/sqlite` | Database | [SQLite API](../plugins/api/sqlite-api.md) |

### View File Elements
| Element | Purpose | Documentation |
|---------|---------|---------------|
| `container_x`, `container_y`, `container_z` | Layout containers | [Container Widgets](../ui/widgets/container.md) |
| `label` | Text display | [Text Widgets](../ui/widgets/text.md) |
| `image` | Image display | [Image Widgets](../ui/widgets/image.md) |
| `list_x`, `list_y` | Scrollable lists | [List Widgets](../ui/widgets/list.md) |

### Common File Locations
| Type | Location | Purpose |
|------|----------|---------|
| Plugin [manifest](glossary.md#manifest-plugin) | `plugin.json` | Plugin configuration |
| Main plugin file | `*.js` | Plugin implementation |
| [View files](glossary.md#view-files) | `*.view` | UI layout definitions |
| Skin directory | `glwskins/*/` | [Theme](glossary.md#theme) files |