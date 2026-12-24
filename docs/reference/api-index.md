# Movian API Reference Index

## Overview

This index lists selected APIs available in Movian, organized by category, with links to detailed documentation.

**Source revision:** movian6, commit 08cbfc5fd

## Quick Navigation

- [Plugin APIs](#plugin-apis)
    - [Core Plugin APIs](#core-plugin-apis)
    - [HTTP and Networking](#http-and-networking)
    - [Storage and Database](#storage-and-database)
    - [Settings and Configuration](#settings-and-configuration)
- [UI System APIs](#ui-system-apis)
    - [View File Elements](#view-file-elements)
    - [Widget System](#widget-system)
    - [Expression Functions](#expression-functions)
    - [Theming and Styling](#theming-and-styling)
- [Media System APIs](#media-system-apis)
- [Core System APIs](#core-system-apis)
- [API Quick Reference Tables](#api-quick-reference-tables)

---

## Plugin APIs

### Core Plugin APIs

Core APIs for plugin registration, service creation, page management, and property system.

**Module:** `movian/service`, `movian/page`, `movian/prop`

**Detailed Documentation:** [Core API Reference](../plugins/api/core-api.md)

**Source References:**

- `movian/src/ecmascript/es_service.c`
- `movian/src/ecmascript/es_route.c`
- `movian/res/ecmascript/modules/movian/service.js`
- `movian/res/ecmascript/modules/movian/page.js`

#### Service API

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `service.create()` | `title, url, type, enabled, icon` | `Service` | Creates and registers a new service |
| `service.enabled = bool` | `boolean` | - | Enables or disables the service (write-only: reading returns `undefined`) |

**Service Object Properties:**

- `id` - Native service handle
- `enabled` (boolean, write-only)
- `destroy()` - Removes the service

#### Page API

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `new page.Route()` | `regex, callback(page, ...captures)` | `Route` | Registers a page route |
| `page.appendItem()` | `url, type, metadata` | `Item` | Adds an item to the page |
| `page.appendPassiveItem()` | `type, data, metadata` | `Item` | Adds a non-interactive item |
| `page.loading` | `boolean` | - | Sets page loading state |
| `page.type` | `string` | - | Sets page type |
| `page.metadata.title` | `string` | - | Set fields individually, for example `page.metadata.title = 'My page';` |
| `page.redirect()` | `url` | `void` | Redirects to another URL |
| `page.error()` | `message` | `void` | Displays error message |

```js
var page = require('movian/page');
new page.Route('example:(.*)', function(page, value) {
  page.type = 'directory';
  page.metadata.title = value;
});
```

**Page Object Properties:**

- `model` - Property tree for page data
- `metadata` - Page metadata object
- `loading` - Loading state indicator
- `type` - Page type identifier

#### Property (Prop) API

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `prop.createRoot()` | `name?` | `Prop` | Creates root property node |
| `prop.subscribe()` | `prop, callback, options` | `Subscription` | Subscribes to property changes |
| `prop.set()` | `prop, name, value` | `void` | Sets property value |
| `prop.getValue()` | `prop` | `any` | Gets property value |
| `prop.destroy()` | `prop` | `void` | Destroys property node |

**Property Types:**

- String properties
- Integer properties
- Float properties
- Boolean properties
- Directory properties (for lists)

---

### HTTP and Networking

Comprehensive HTTP client, WebSocket support, and content parsing capabilities.

**Modules:** `movian/http`, `http`, `websocket`, `movian/html`, `movian/xml`

**Detailed Documentation:** [HTTP API Reference](../plugins/api/http-api.md)

**Source References:**

- `movian/src/ecmascript/es_io.c`
- `movian/src/ecmascript/es_websocket.c`
- `movian/res/ecmascript/modules/movian/http.js`
- `movian/res/ecmascript/modules/http.js`
- `movian/res/ecmascript/modules/websocket.js`

#### HTTP Request API

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `http.request()` | `url, options, callback?` | `HttpResponse` | GET by default; POST when `postdata` is given; synchronous without callback |

```js
var http = require('movian/http');
```

**Request Options:**

- `method` (string) - HTTP method (GET, POST, PUT, DELETE, etc.)
- `headers` (object) - Request headers
- `postdata` (object → form-urlencoded, string → text/plain, buffer → application/octet-stream)
- `args` (object) - Query parameters
- `caching` (boolean) - Enable caching
- `cacheTime` (number) - Cache duration in seconds
- `compression` (boolean) - Enable gzip/deflate
- `noFollow` (boolean) - Don't follow redirects
- `verifySSL` (boolean) - Verify SSL certificates
- `debug` (boolean) - Enable debug logging
- `noAuth` (boolean) - Disable authentication
- `noFail` (boolean) - Return HTTP error content instead of throwing
- `headRequest` (boolean) - Make a HEAD request

**Response Object:**

- `statuscode` (number) - HTTP status code
- `headers` (object) - Response headers
- `toString()` - Get response as string
- `bytes` - Raw response data

#### WebSocket API

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `new w3cwebsocket()` | `url, protocol?` | `WebSocket` | Creates a WebSocket connection |
| `ws.send()` | `string or buffer` | `void` | Sends data through WebSocket |
| `ws.close()` | - | `void` | Closes the WebSocket connection |

```js
var w3cwebsocket = require('websocket').w3cwebsocket;
```

**WebSocket Events:**

- `onopen` - Connection established
- `oninput(event)` - Message received in `event.data`
- `onclose` - Connection closed

#### HTML Parsing API

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `html.parse()` | `htmlString` | `{document, root}` | Parses HTML with the Gumbo parser; search from `.root` |
| `element.getElementByTagName()` | `tagName` | `Element[]` | Finds elements by tag |
| `element.getElementByClassName()` | `className` | `Element[]` | Finds elements by class |
| `element.attributes.getNamedItem()` | `name` | `{name, value}` or `null` | Gets an attribute |
| `element.textContent` | - | `string` | Gets text content |

#### XML Parsing API

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `xml.parse()` | `xmlString` | `node` | Parses XML document |
| `doc.rss.channel` | - | node or string | Accesses a child by tag name |
| `node.filterNodes()` | `tagName` | `Array` | Gets all children with that name |
| `node.length` | - | `number` | Number of children |

```js
var xml = require('movian/xml');
```

---

### Storage and Database

Persistent storage, key-value store, and SQLite database access.

**Modules:** `movian/store`, `movian/sqlite`, `native/kvstore`

**Detailed Documentation:** [Storage API Reference](../plugins/api/storage-api.md)

**Source References:**

- `movian/src/ecmascript/es_kvstore.c`
- `movian/src/ecmascript/es_sqlite.c`
- `movian/res/ecmascript/modules/movian/store.js`

#### Key-Value Store (KVStore)

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `kvstore.getString()` | `url, domain, key` | `string\|undefined` | Gets string value |
| `kvstore.getInteger()` | `url, domain, key, default` | `number` | Gets integer value |
| `kvstore.getBoolean()` | `url, domain, key, default` | `boolean` | Gets boolean value |
| `kvstore.set()` | `url, domain, key, value` | `void` | Sets value |

**Storage domain:** only `'plugin'`; any other value throws.

#### Store Module

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `store.create(name)` | `name` | object | Opens the plugin's persistent JSON object |
| `s.key = value` | - | - | Writes a property; saved to disk about 5 seconds later |
| `s.key` | - | value or `undefined` | Reads a property |

```js
var s = require('movian/store').create('prefs');
s.lastQuery = 'news';
```

#### SQLite Database

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `new (require('movian/sqlite').DB)(name)` | `name` | `DB` | Opens a database |
| `db.query(sql, a, b, ...)` | SQL and individual bind values | - | Executes a query; no return value |
| `db.step()` | - | row object or `null` | Returns the current row, then advances |
| `db.lastRowId` | - | number | Last inserted row ID |
| `db.lastErrorString` | - | string | Last database error |
| `db.lastErrorCode` | - | number | Last database error code |
| `db.upgradeSchema(path)` | `path` | - | Applies numbered schema steps |
| `db.close()` | - | `void` | Closes the database |

Assuming an `items` table with a `title` column exists:

```js
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('items');
db.query('SELECT title FROM items');
for (var row = db.step(); row; row = db.step()) {
  console.log(row.title);
}
```

Transactions use SQL statements: `db.query('BEGIN'); ... db.query('COMMIT');`.

---

### Settings and Configuration

Plugin settings management with automatic UI generation.

**Modules:** `movian/settings`

**Detailed Documentation:** [Settings API Reference](../plugins/api/settings-api.md)

**Source References:**

- `movian/res/ecmascript/modules/movian/settings.js`
- `movian/src/ecmascript/es_kvstore.c`

#### Settings API

```js
var settings = require('movian/settings');
var group = new settings.globalSettings(Plugin.id, 'My plugin', null, 'Description');
```

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `group.createBool()` | `id, title, default, callback, persistent?` | `Setting` | Creates a boolean setting |
| `group.createString()` | `id, title, default, callback, persistent?` | `Setting` | Creates a string setting |
| `group.createInt()` | `id, title, default, min, max, step, unit, callback, persistent?` | `Setting` | Creates an integer setting |
| `group.createMultiOpt()` | `id, title, options, callback, persistent?` | `void` | Creates a multi-option setting |
| `group.createDivider()` | `title` | `void` | Creates a visual divider |
| `group.createInfo()` | `id, icon, description` | `void` | Creates an info display |
| `group.createAction()` | `id, title, callback` | `Setting` | Creates an action setting |
| `group.destroy()` | - | `void` | Removes the settings group |

**Setting Object Properties:**

- `value` - Current setting value
- `enabled` - Whether the setting is enabled
- `model` - The setting's property model

**Settings Storage Backends:**

- `globalSettings` - File-backed settings shown in Settings → Applications
- `kvstoreSettings` - URL-scoped settings used for `page.options`

---

## UI System APIs

### View File Elements

Selected GLW widget entries for UI construction.

**Detailed Documentation:** [Elements Reference](../ui/view-files/elements-reference.md)

**Source References:**

- `movian/src/ui/glw/glw_view_parser.c`
- `movian/src/ui/glw/glw_view_attrib.c`

#### Container Elements

| Element | Purpose | Key Attributes |
|---------|---------|----------------|
| `container_x` | Horizontal layout | `spacing`, `align`, `padding` |
| `container_y` | Vertical layout | `spacing`, `align`, `padding` |
| `container_z` | Stacked layout | `alpha`, `filterConstraintX/Y` |
| `list_x` | Horizontal scrollable list | `spacing` |
| `list_y` | Vertical scrollable list | `spacing` |
| `array` | Grid layout | `childTilesX`, `childTilesY`, `Xspacing`, `Yspacing` |

#### Content Display Elements

| Element | Purpose | Key Attributes |
|---------|---------|----------------|
| `label` | Text display | `caption`, `size`, `color`, `align` |
| `text` | Editable text | `bind`, `description`, `focusable` |
| `image` | Image display | `source`, `width`, `height`, `align` |
| `icon` | Icon display | `source`, `color`, `size` |
| `quad` | Colored rectangle | `color`, `alpha`, `additive` |
| `backdrop` | Picture behind a child | `source`, `alpha`, `color`, `saturation` |

#### Interactive Elements

| Element | Purpose | Key Attributes |
|---------|---------|----------------|
| `loader` | Dynamic content loading | `source`, `time`, `effect`, `autohide` |
| `video` | Media playback surface | `source`, required `itemModel` |
| `playfield` | Page stack with transitions | `effect` |
| `slider_x` | Horizontal slider | `bind`, `min`, `max`, `step` |
| `slider_y` | Vertical slider | `bind`, `min`, `max`, `step` |
| `bar` | Progress bar | `fill`, `color1`, `color2` |

`cloner(source, class, body)` is a function that repeats a widget body for the source items; it is not a widget. Always put it inside a parent such as `widget(list_y, { ... })`: at the top level of a view file it crashes the player.

#### Layout Control Elements

| Element | Purpose | Key Attributes |
|---------|---------|----------------|
| `layer` | Z-order management | `alpha` |
| `underscan` | Screen boundary management | - |
| `displacement` | Position offset | `scaling`, `translation` |
| `border` | Visual boundary | `color`, `border` |
| `dummy` | Placeholder | `width`, `height` |

---

### Widget System

Comprehensive widget documentation with properties and usage patterns.

**Detailed Documentation:**

- [Container Widgets](../ui/widgets/container.md)
- [Text Widgets](../ui/widgets/text.md)
- [Image Widgets](../ui/widgets/image.md)
- [List Widgets](../ui/widgets/list.md)
- [Grid Widgets](../ui/widgets/grid.md)

The `video` widget requires `itemModel`; omitting it can crash the player (Buksa/movian#281).

**Source References:**

- `movian/src/ui/glw/glw_container.c`
- `movian/src/ui/glw/glw_text_*.c`
- `movian/src/ui/glw/glw_image.c`
- `movian/src/ui/glw/glw_list.c`

#### Common Widget Attributes

| Attribute | Type | Description | Example |
|-----------|------|-------------|---------|
| `width` | size | Widget width | `10em`, `100` |
| `height` | size | Widget height | `2em`, `50` |
| `alpha` | float | Opacity (0-1) | `0.5`, `iir($view.value, 4)` |
| `color` | color | Color value | `1`, `"#ff0000"`, `$ui.color1` |
| `hidden` | boolean | Visibility | `true`, `!$view.active` |
| `focusable` | boolean | Can receive focus | `true`, `$view.enabled` |
| `padding` | 4 numbers | Internal spacing `[left, top, right, bottom]` | `[1em, 0.5em, 1em, 0.5em]` |
| `spacing` | size | Child spacing | `0.5em` |
| `align` | enum | `center`, `left`, `right`, `top`, `bottom`, `topLeft`, `topRight`, `bottomLeft`, `bottomRight`, `justified` | `align: center;` |

#### Event Handling Attributes

| Attribute | Parameters | Description | Example |
|-----------|-----------|-------------|---------|
| `onEvent` | `event, action, enabled, final, early` | Event handler | `onEvent(activate, navOpen($self.url))` |
| `onInactivity` | `delay, event` | Fires after inactivity | `-` |

**Common Event Types:**

- `activate` - Item activated (Enter/Click)
- `back` - Back button pressed
- `menu` - Menu button pressed
- `left`, `right`, `up`, `down` - Navigation
- `itemMenu` - Context menu requested
- Focus changes use `onEvent(GainedFocus, ...)` and `onEvent(LostFocus, ...)` (case-sensitive).

---

### Expression Functions

Built-in functions for view file expressions and dynamic behavior.

**Detailed Documentation:** [Expressions Reference](../ui/view-files/expressions.md)

**Source References:**

- `movian/src/ui/glw/glw_view_eval.c`

#### Conditional Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `select()` | `condition, trueVal, falseVal` | `any` | Ternary conditional |
| `translate()` | `value, default, key1, val1, ...` | `any` | Multi-way switch |

**Examples:**
```view
// Simple conditional
alpha: select($view.enabled, 1, 0.5);

// Multi-way selection
source: translate($self.model.type, "default.png",
  "video", "video.png",
  "audio", "audio.png",
  "image", "image.png"
);
```

#### State Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `isHovered()` | - | `boolean` | Mouse/touch hover state |
| `isNavFocused()` | - | `boolean` | Keyboard navigation focus |
| `isFocused()` | - | `boolean` | Any focus state |
| `canScroll()` | - | `boolean` | Can scroll in direction |
| `changed()` | `value, timeout, initial` | `boolean` | Value changed recently |

**Examples:**
```view
// Highlight on hover/focus
alpha: 0.1 * isHovered() + 0.2 * isNavFocused();

// Show scrollbar when scrollable
alpha: iir(canScroll(), 16);

// Flash on change
alpha: changed($view.value, 2, true);
```

#### Animation Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `iir()` | `value, divisor, spring` | `float` | Smooth interpolation; a larger divisor is slower |
| `delay()` | `value, delayWhenRising, delayWhenFalling` | `float` | Delays changes by direction |
| `sin()` | `value` | `float` | Sine function |
| `monotime()` | - | `float` | Seconds, for animations |

**Examples:**
```view
// Smooth fade in/out
alpha: iir($view.visible, 4);

// Delayed hide
hidden: delay(!$view.active, 2, 0);

// Pulsing animation
alpha: 0.5 + 0.5 * sin(monotime() * 2);
```

#### Math Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `clamp()` | `value, min, max` | `number` | Constrain value |
| `abs()` | `value` | `number` | Absolute value |
| `int()` | `value` | `integer` | Convert to integer |

**Examples:**
```view
// Constrain alpha
alpha: clamp($view.value, 0, 1);

// Calculate percentage
width: clamp($ui.width * 0.5, 300, 600);
```

#### String Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `fmt()` | `format, ...args` | `string` | Format string |
| `_pl()` | `plural, singular, count` | `string` | Pluralize, for example `_pl("%d hits", "%d hit", $self.entries)` |
| `join()` | `separator, ...values` | `string` | Join values |

**Examples:**
```view
// Format display text
caption: fmt("%s - %d items", $self.model.metadata.title, $self.model.count);

// Build URL
source: "skin://icons/" + $view.icon + ".svg";
```

#### Navigation Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `navOpen()` | `url, view, itemModel, parentModel, how, parentUrl` | `event` | Opens a URL |
| `focus()` | `id` | `void` | Set focus to widget |
| `deliverEvent()` | `target, action?` | `event` | Creates an event for a property |
| `fireEvent()` | `event` | `void` | Fires an event now; needed for `navOpen()` or `deliverEvent()` inside `{ }` |
| `toggle()` | `variable` | `void` | Toggle boolean |
| `trace()` | `label, value` | `void` | Writes to the log |

**Examples:**
```view
// Navigate on activate
onEvent(activate, navOpen($self.url));

// Focus specific widget
onEvent(menu, { $view.osdpage = 1; focus("osd_main"); });

// Send media control event
onEvent(activate, deliverEvent($core.media.eventSink, "PlayPause"));
```

#### Property Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `bind()` | `target` | `void` | Bind to property |
| `getLayer()` | - | `number` | Get current layer depth |
| `vectorize()` | `value` | `array` | Convert to array |
| `selectedElement()` | `array` | `any` | Get selected element |

---

### Theming and Styling

Macro system, global configuration, and skin architecture.

**Detailed Documentation:**

- [Macro Reference](../ui/theming/macro-reference.md)
- [Global Configuration](../ui/theming/global-configuration.md)
- [Skin Architecture](../ui/theming/skin-architecture.md)

**Source References:**

- `movian/glwskins/flat/theme.view`
- `movian/glwskins/flat/universe.view`

#### Standard Macros

| Macro | Parameters | Description |
|-------|-----------|-------------|
| `ListItemBevel()` | - | Subtle shadow effect for list items |
| `GridItemBevel()` | - | Shadow effect for grid items |
| `ListItemHighlight()` | - | Hover/focus highlight for lists |
| `GridItemHighlight()` | - | Hover/focus highlight for grids |
| `BackButton()` | `ENABLED, EVENT` | Standard back button |
| `PageHeader()` | `TITLE` | Standard page header |
| `ScrollBar()` | `TARGET, TOP_PAD, BOTTOM_PAD` | Scrollbar indicator |
| `SearchBar()` | `URLPREFIX, TEXT, ICON` | Search input interface |

**Example Usage:**
```view
#import "skin://theme.view"

widget(container_z, {
  ListItemBevel();
  ListItemHighlight();
  focusable: true;
  
  widget(container_x, {
    widget(label, { caption: $self.metadata.title; });
  });
});
```

#### Global UI Variables

| Variable | Type | Description |
|----------|------|-------------|
| `$ui.width` | number | Screen width |
| `$ui.height` | number | Screen height |
| `$ui.aspect` | number | Aspect ratio |
| `$ui.sizeOffset` | number | Size adjustment |
| `$ui.xmargin` | size | Horizontal margin |
| `$ui.color1` | color | Primary theme color |
| `$ui.color2` | color | Secondary theme color |
| `$ui.color3` | color | Tertiary theme color |
| `$ui.pointerVisible` | boolean | Mouse/touch active |
| `$ui.touch` | boolean | Touch interface |
| `$ui.orientation` | string | Set by the platform; the value is not fixed in view files |

#### Navigation System Variables

| Variable | Type | Description |
|----------|------|-------------|
| `$nav.pages` | array | All open pages |
| `$nav.currentpage` | object | Current page |
| `$nav.canGoBack` | boolean | Can navigate back |
| `$nav.currentpage.model.loading` | boolean | Page loading state |

#### Core System Variables

| Variable | Type | Description |
|----------|------|-------------|
| `$core.audio.mastervolume` | number | Master volume (-75 to 12 dB) |
| `$core.audio.mastermute` | boolean | Mute state |
| `$core.media.current.type` | string | Current media type |
| `$core.media.current.playstatus` | string | "play", "pause" or "stop" |
| `$core.popups` | array | Active popups |
| `$core.notifications.nodes` | array | Active notifications |
| `$core.clock.localtimeofday` | string | Current local time |
| `$core.clock.unixtime` | number | Unix time |

---

## Media System APIs

Media playback control, track management, and player integration.

**Detailed Documentation:**

- [OSD System](../media/osd-system.md)
- [Audio/Video UI](../media/audio-video-ui.md)
- [Playdeck System](../media/playdeck-system.md)

**Source References:**

- `movian/src/media/media.c`
- `movian/glwskins/flat/osd/`
- `movian/glwskins/flat/playdecks/`

### Media Control Events

| Event | Target | Description |
|-------|--------|-------------|
| `PlayPause` | `$core.media.eventSink` | Toggle play/pause |
| `Stop` | `$core.media.eventSink` | Stop playback |
| `NextTrack` | `$core.media.eventSink` | Skip to next |
| `PreviousTrack` | `$core.media.eventSink` | Skip to previous |
| `SeekForward` | `$core.media.eventSink` | Seek forward |
| `SeekReverse` | `$core.media.eventSink` | Seek backward |

**Example:**
```view
onEvent(activate, deliverEvent($core.media.eventSink, "PlayPause"));
```

### Media Properties

| Property | Type | Description |
|----------|------|-------------|
| `$core.media.current.type` | string | Media type (tracks, radio, video) |
| `$core.media.current.playstatus` | string | "play", "pause", "stop" |
| `$core.media.current.canPause` | boolean | Can pause |
| `$core.media.current.canSeek` | boolean | Can seek |
| `$core.media.current.canSkipForward` | boolean | Can skip forward |
| `$core.media.current.canSkipBackward` | boolean | Can skip backward |
| `$core.media.current.repeat` | boolean | Repeat mode |
| `$core.media.current.shuffle` | boolean | Shuffle mode |

### Track Selection

| Property | Type | Description |
|----------|------|-------------|
| `$self.media.audio.sorted` | array | Available audio tracks |
| `$self.media.subtitle.sorted` | array | Available subtitle tracks |
| `$self.media.audio.current` | string | Current audio track URL |
| `$self.media.subtitle.current` | string | Current subtitle track URL |

These paths are used in the flat skin's video OSD (`glwskins/flat/osd/`); elsewhere the current player is `$core.media.current`.

**Track Selection Functions:**

- `selectAudioTrack(url)` - Select audio track
- `selectSubtitleTrack(url)` - Select subtitle track

---

## Core System APIs

System-level functionality and utilities.

### Plugin Object

Global `Plugin` object available to all plugins.

| Property | Type | Description |
|----------|------|-------------|
| `Plugin.id` | string | Plugin identifier |
| `Plugin.path` | string | Plugin directory path |
| `Plugin.url` | string | Plugin source URL |
| `Plugin.apiversion` | number | Plugin API version |
| `Plugin.manifest` | string | Raw text of `plugin.json`; use `JSON.parse(Plugin.manifest)` |

### Console API

| Function | Parameters | Description |
|----------|-----------|-------------|
| `console.log()` | `...args` | Log message |
| `console.error()` | `...args` | Log error |
| `console.warn()` | `...args` | Log warning |

### Timer Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `setTimeout()` | `callback, delay` | timer handle | Schedule one-time callback |
| `setInterval()` | `callback, delay` | timer handle | Schedule repeating callback |
| `clearTimeout()` | `id` | `void` | Cancel timeout |
| `clearInterval()` | `id` | `void` | Cancel interval |

### JSON API

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `JSON.parse()` | `string` | `object` | Parse JSON string |
| `JSON.stringify()` | `object` | `string` | Convert to JSON string |

---

## API Quick Reference Tables

### Plugin Development Quick Reference

| Task | API | Example |
|------|-----|---------|
| Create service | `service.create()` | `var service = require('movian/service'); service.create('My Service', Plugin.id + ':browse', 'video', true);` |
| Make HTTP request | `http.request()` | `var http = require('movian/http'); http.request('https://api.example.com/data');` |
| Store data | `store.create()` | `var s = require('movian/store').create('prefs'); s.key = 'value';` |
| Create setting | `group.createBool()` | `var settings = require('movian/settings'); var s = new settings.globalSettings(Plugin.id, 'My plugin', null, 'Options'); s.createBool('enable', 'Enable Feature', false, function(v) { console.log(v); });` |
| Add page item | `page.appendItem()` | `page.appendItem(url, 'video', {title: 'Video'})` |

### UI Development Quick Reference

| Task | Element/Function | Example |
|------|-----------------|---------|
| Horizontal layout | `container_x` | `widget(container_x, { spacing: 0.5em; })` |
| Vertical layout | `container_y` | `widget(container_y, { spacing: 0.5em; })` |
| Display text | `label` | `widget(label, { caption: "Hello"; })` |
| Display image | `image` | `widget(image, { source: "icon.png"; })` |
| Handle click | `onEvent` | `onEvent(activate, navOpen($self.url))` |
| Conditional display | `select()` | `hidden: select($view.enabled, false, true);` |
| Smooth animation | `iir()` | `alpha: iir($view.visible, 4);` |
| Data-driven list | `cloner()` | `cloner($self.model.nodes, container_x, { ... })` |

### Common Patterns Quick Reference

| Pattern | Code |
|---------|------|
| **List item with highlight** | `ListItemBevel(); ListItemHighlight(); focusable: true;` |
| **Conditional loading** | `widget(loader, { source: select($view.show, "file.view", ""); })` |
| **Smooth fade** | `alpha: iir($view.visible, 4);` |
| **Navigate on click** | `onEvent(activate, navOpen($self.url));` |
| **Toggle value** | `onEvent(activate, { toggle($view.value); });` |
| **Format text** | `caption: fmt("%s - %d", $self.model.metadata.title, $self.model.count);` |
| **Bind to property** | `bind($view.searchQuery);` |
| **Focus widget** | `focus("widget_id");` |

---

## Error Handling

### Common Error Conditions

| API | Error Condition | Handling |
|-----|----------------|----------|
| HTTP requests | Network timeout, 404, 500 | Check `response.statuscode`, use try-catch |
| Database | SQL syntax error, constraint violation | Use try-catch, check return values |
| Storage | File not found, permission denied | Check return values, use defaults |
| Navigation | Invalid URL | Validate URLs before navigation |
| Property access | Undefined property | Check existence before access |

### Error Handling Patterns

**HTTP Requests:**
```javascript
var http = require('movian/http');

function requestData(url) {
  try {
    var response = http.request(url, { noFail: true });
    if (response.statuscode >= 400) { // 0 and 304 mean a cached answer
      console.error('HTTP error:', response.statuscode);
      return null;
    }
    return response.toString();
  } catch (e) {
    console.error('Request failed:', e);
    return null;
  }
}
```

**Database Operations:**
```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('example');
db.query('CREATE TABLE IF NOT EXISTS items (title TEXT, url TEXT)');

try {
  db.query('BEGIN');
  db.query('INSERT INTO items VALUES (?, ?)', 'title', 'https://example.com/item');
  db.query('COMMIT');
} catch (e) {
  console.error('Database error:', e);
  db.query('ROLLBACK');
}
```

**Property Access:**
```javascript
var page = require('movian/page');
new page.Route('example:', function(page) {
  var title = String(page.model.metadata.title); // "undefined" or empty when unset
});
```

---

## Version Compatibility

The cited source files do not identify the release that first added each API.

---

## Additional Resources

### Detailed Documentation

- **Plugin Development:**
    - [Getting Started Guide](../plugins/getting-started.md)
    - [Plugin Architecture](../plugins/architecture.md)
    - [Best Practices](../plugins/best-practices.md)
    - [Plugin Examples](../plugins/examples/README.md)

- **UI Development:**
    - [View Files Syntax](../ui/view-files/syntax-reference.md)
    - [Widget System](../ui/widgets/container.md)
    - [Theming Guide](../ui/theming/skin-structure.md)
    - [UI Examples](../ui/examples/README.md)

- **Reference Materials:**
    - [Glossary](glossary.md)
    - [Troubleshooting](troubleshooting.md)
    - [FAQ](faq.md)

### Source Code References

- **Plugin System:** `movian/src/ecmascript/`, `movian/res/ecmascript/modules/`
- **UI System:** `movian/src/ui/glw/`
- **Media System:** `movian/src/media/`
- **Example Skins:** `movian/glwskins/flat/`
- **Example Plugins:** `movian/plugin_examples/`

---

**Source revision:** movian6, commit 08cbfc5fd

For corrections or additions, please refer to the [contribution guidelines](../CONTRIBUTING.md).
