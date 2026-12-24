# Plugin Manifest Reference (plugin.json)

## Overview

The `plugin.json` file is the manifest that describes a Movian plugin's metadata, capabilities, and requirements. This file is required for all plugins and must be located in the plugin's root directory.

## Basic Structure

```json
{
  "type": "ecmascript",
  "apiversion": 2,
  "id": "my-plugin",
  "file": "main.js",
  "version": "1.0.0",
  "title": "My Plugin",
  "author": "Plugin Developer",
  "description": "A sample plugin for Movian",
  "category": "video",
  "showtimeVersion": "5"
}
```

## Required Fields

### `type` (string, required)

Specifies the plugin type. Determines how the plugin is loaded and executed.

**Valid values:**

- `"ecmascript"` - JavaScript plugin using Duktape runtime
- `"views"` - UI-only plugin with view files
- `"bitcode"` - LLVM bitcode plugin (when VMIR support is enabled in the build)

**Example:**
```json
{
  "type": "ecmascript"
}
```

### `id` (string, required)

The app uses `id@origin` as the internal identity; `id` alone need not be unique across different origins.

**Format:** Not validated. Use letters, digits, dots, hyphens, and underscores; avoid `@` (the app appends `@origin`) and `/`.
**Example:**
```json
{
  "id": "my-video-plugin"
}
```

### `version` (string, recommended)

The app loads a plugin without it; repositories use it to offer upgrades.

Plugin version using semantic versioning format.

**Format:** `MAJOR.MINOR.PATCH`. Only these three numbers are compared.
**Example:**
```json
{
  "version": "1.2.3"
}
```

### `title` (string, recommended)

Without it, the list shows the internal name (`id@origin`).

Human-readable plugin name displayed in the UI.

**Example:**
```json
{
  "title": "YouTube Video Player"
}
```

## ECMAScript Plugin Fields

### `file` (string, required for ecmascript)

Path to the main JavaScript file relative to the plugin directory.

**Example:**
```json
{
  "file": "main.js"
}
```

### `apiversion` (integer, optional; **default 1**)

Always set it to `2` for new plugins.

ECMAScript API version the plugin is designed for.

**Valid values:**

- `1` - Legacy API (deprecated, uses compatibility layer)
- `2` - Current API (recommended)

**Example:**
```json
{
  "apiversion": 2
}
```

## Optional Metadata Fields

### `author` (string, optional)

Plugin author or developer name.

**Example:**
```json
{
  "author": "John Doe"
}
```

### `description` (string, optional)

Longer description, shown with Movian's rich-text markup (a small subset of HTML-like tags), not full HTML.

**Example:**
```json
{
  "description": "This plugin provides access to Example Video Service for streaming movies and TV shows."
}
```

### `synopsis` (string, optional)

Short one-line description of the plugin.

**Example:**
```json
{
  "synopsis": "Stream videos from Example Service"
}
```

### `homepage` (string, optional)

URL for people and repository tools. The app does not read this field.

**Example:**
```json
{
  "homepage": "https://github.com/user/my-plugin"
}
```

### `icon` (string, optional)

An HTTP(S) URL or a path inside the plugin folder. A square PNG is a safe choice.
**Example:**
```json
{
  "icon": "icon.png"
}
```

### `category` (string, optional)

Plugin category for organization in the plugin browser.

**Valid values:**

- `"tv"` - Online TV and live streaming
- `"video"` - Video streaming services
- `"music"` - Music streaming and audio
- `"cloud"` - Cloud storage services
- `"subtitles"` - Subtitle providers
- `"glwview"` - UI themes and components
- `"glwosk"` - On-screen keyboards
- `"audioengine"` - Audio decoders
- `"other"` - Miscellaneous utilities

**Default:** `"other"`
**Example:**
```json
{
  "category": "video"
}
```

There is no `popularity` field.

## Version Requirements

### `showtimeVersion` (string, optional)

Minimum app version. Checked only for repository entries (Install/Upgrade is not offered); not checked when a folder or `.zip` is loaded directly.

**Format:** Three numeric components (`MAJOR.MINOR.PATCH`) are compared.
**Example:**
```json
{
  "showtimeVersion": "5.0.200"
}
```

## Advanced Configuration

### `debug` (boolean, optional)

Enable debug mode for the plugin during development.

**Default:** `false`
**Example:**
```json
{
  "debug": true
}
```

### `entitlements` (object, optional)

Extra file access the plugin grants itself; the user is not asked.

**Available entitlements:**

- `bypassFileACLRead` - Bypass file system read restrictions
- `bypassFileACLWrite` - Bypass file system write restrictions

**Example:**
```json
{
  "entitlements": {
    "bypassFileACLRead": false,
    "bypassFileACLWrite": false
  }
}
```

### `memory-size` (integer, optional, bitcode only)

Memory size in KB for bitcode plugins.

**Default:** 4096
**Example:**
```json
{
  "memory-size": 8192
}
```

### `stack-size` (integer, optional, bitcode only)

Stack size in KB for bitcode plugins.

**Default:** 64
**Example:**
```json
{
  "stack-size": 128
}
```

## UI Integration

### `glwviews` (array, optional)

Custom view files provided by the plugin.

**Structure:**
```json
{
  "glwviews": [
    {
      "uitype": "standard",
      "class": "background",
      "title": "Custom Background",
      "file": "views/background.view",
      "select": false
    }
  ]
}
```

**Fields:**

- `uitype` - UI type (`"standard"` is most common)
- `class` - one of `background`, `loading`, `screensaver`, `home`, `osk`, `tracks`, `album`, `albums`, `artist`, `tvchannels`, `images`, `movies` (Settings → Look and feel → Preferred views from plugins)
- `title` - Display name for the view
- `file` - Path to view file relative to plugin directory
- `select` - Whether to select this view immediately. Default: `true` when the user installs or reloads the plugin, `false` on normal startup.

`class`, `title`, and `file` are required; an entry missing one is silently skipped.

## Auto-Installation Configuration

### Repository `control` (not part of local `plugin.json`)

`control` is read from a repository's plugin entry, not from a local `plugin.json`. The core records the triggers, but automatic installation is switched off in this source revision.

#### File Format Detection

Repository entry example:

```json
{
  "control": {
    "fileformats": [
      {
        "data": "base64-encoded-magic-bytes",
        "mask": "base64-encoded-mask",
        "offset": 0
      }
    ]
  }
}
```

#### URI Prefix Detection

Repository entry example:

```json
{
  "control": {
    "uriprefixes": [
      "https://example.com/",
      "myprotocol://"
    ]
  }
}
```

## Repository Fields

### `downloadURL` (string, repository only)

Download URL for the plugin package. Used by plugin repositories. A relative address is resolved against the address of the feed.

**Keep it the same in every release.** Movian identifies a repository plugin by `id` plus this address. If the address contains the version, the next release appears as a different plugin and is installed beside the old one. See [Publish your plugin](../ai-handbook/packaging.md#own-feed).

**Example:**
```json
{
  "downloadURL": "https://repo.example.com/plugins/my-plugin.zip"
}
```

## Complete Example

```json
{
  "type": "ecmascript",
  "apiversion": 2,
  "id": "example-video-service",
  "file": "main.js",
  "version": "2.1.0",
  "title": "Example Video Service",
  "author": "Plugin Developer",
  "synopsis": "Stream videos from Example Service",
  "description": "This plugin provides access to Example Video Service for streaming movies, TV shows, and documentaries.",
  "homepage": "https://github.com/developer/example-plugin",
  "icon": "icon.png",
  "category": "video",
  "showtimeVersion": "5.0.156",
  "debug": false,
  "entitlements": {
    "bypassFileACLRead": false,
    "bypassFileACLWrite": false
  },
  "glwviews": [
    {
      "uitype": "standard",
      "class": "loading",
      "title": "Example Service Loading Screen",
      "file": "views/loading.view",
      "select": false
    }
  ]
}
```

## Validation Rules

### Required Field Validation

- `type` and `id` are mandatory
- `ecmascript` and `bitcode` plugins must include `file`
- Plugin identity is `id@origin`; `id` is not globally unique

### Format Validation

- An unknown category is shown as `other`
- A missing icon or main file does not reject a plugin at load; a missing main file logs `Unable to load …`

### Compatibility Validation

- `showtimeVersion` is checked only for repository entries
- `apiversion` 1 loads the legacy layer; any other value means no legacy layer

## Best Practices

### Naming Conventions

- Use descriptive, unique plugin IDs
- Follow semantic versioning strictly
- Use clear, concise titles and descriptions

### Metadata Quality

- Provide comprehensive descriptions with HTML formatting
- Include high-quality icons (256x256 PNG recommended)
- Set appropriate categories for discoverability
- Include homepage URLs for support and updates

### Version Management

- Increment versions appropriately for changes
- Test compatibility with minimum Movian versions
- Document breaking changes in descriptions

### Security Considerations

- Request minimal necessary entitlements
- Validate all user inputs in plugin code
- Follow secure coding practices for network requests

This manifest reference ensures plugins are properly configured and integrated into the Movian ecosystem.