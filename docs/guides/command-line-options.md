# Command-Line Options Reference

Complete reference for all Movian command-line options and debug flags.

## Overview

Movian supports command-line options for application behavior, debugging,
and development. `src/main.c` parses the options during application
startup.

## Basic Usage

From the repository root, run the normal Linux build as:

```bash
./build.linux/movian [options] [<url>]
```

Where `<url>` is any supported URL type, such as
`file:///path/to/media`, `http://...`, or a plugin URL. Put the URL last.
Parsing stops at the first unrecognised argument: it becomes the URL, and
later arguments are ignored. Values for options must immediately follow the
option that consumes them. `-h`/`--help` prints available options; there is no
`--version`.

## General Options

### Help

#### `-h, --help`
Display help text with all available options and exit.

```bash
./build.linux/movian --help
```

**Output**: Shows the version, copyright, and the complete list of
command-line options.

### Debug and Logging

#### `-d`
Enable debug output (sets trace level to `TRACE_DEBUG`).

```bash
movian -d
```

**Effect**: 

- Enables verbose debug logging
- Shows detailed trace messages from all subsystems
- Useful for troubleshooting and development

**Source**: `gconf.trace_level = TRACE_DEBUG`

#### `--libav-log`
Enable libav (FFmpeg) log messages.

```bash
movian --libav-log
```

**Effect**:

- Shows FFmpeg/libav internal logging
- Useful for debugging media playback issues
- Shows codec, format, and stream information

**Source**: `gconf.libavlog = 1`

#### `-L <ip[:port]>`
Also send log messages to a UDP log receiver. The value must be an IPv4
address; an optional port follows a colon (default 4000). This sends a copy
of each log record; it does not replace the local log.

```bash
./build.linux/movian -L 192.0.2.10:4000
```

#### `--syslog`
Send log messages to system syslog.

```bash
movian --syslog
```

**Effect**: Sends trace output through the host system's syslog service.
The exact destination depends on the host's syslog configuration.

**Source**: `gconf.trace_to_syslog = 1`

#### Combining log options

`-d` sets the general trace level, `--libav-log` enables FFmpeg messages,
`-L` sends an additional UDP copy, and `--syslog` forwards traces through the
host logger. These options are independent and can be combined.

### UI Options

#### `--no-ui`
macOS only: do not create the user interface. Ignored on Linux, where the
window still opens. On macOS this skips GLWUI construction but keeps the
application event loop running. It is not a Linux background/server mode.

```bash
./build.linux/movian --no-ui
```

#### `--fullscreen`
Start in fullscreen mode.

```bash
movian --fullscreen
```

**Effect**: Launches application in fullscreen instead of windowed mode.

**Source**: `gconf.fullscreen = 1`

#### `--ui <ui>`
Accepted but has no effect. The parser stores the value in `gconf.ui`, but
no runtime code reads it, so it does not select another interface.

#### `--skin <path>`
Use the skin in this directory; it must contain `universe.view`.

```bash
./build.linux/movian --skin glwskins/old
./build.linux/movian --skin ~/my-skin
```

Without this option, Movian uses the skin chosen in the Skin setting, or `flat`
if none is saved. The supplied directory is
used to open `universe.view`; pass a directory path, not a skin name.

#### `-v <view>`
Sets `$self.requestedView` for the first page. The `mono` skin reads it when
choosing its current view; the default `flat` skin ignores it. This option
does not force every skin to use a particular view.

### Path Configuration

#### `--cache <path>`
Set path for cache directory.

```bash
movian --cache /tmp/movian-cache
```

**Effect**: 

- Overrides default cache location
- Used for thumbnails, temporary files, blob cache
- Directory is created if it doesn't exist

**Default**: Platform-specific (e.g., `~/.cache/movian` on Linux)

**Source**: `gconf.cache_path = argv[1]`

#### `--persistent <path>`
Set the path for persistent storage (settings and databases).

```bash
./build.linux/movian --persistent ~/movian-test-profile
```

**Default on Linux**: `~/.hts/showtime`. Short form: `-s <path>`. This is
separate from `--cache`; it is used for persistent settings and data.

### Network Options

At startup, Movian requests `http://ifconfig.co/json` to detect the country;
no command-line option disables this request.

#### `--proxy <host[:port]>`
Route eligible outgoing TCP connections through a SOCKS 4/5 proxy, not an
HTTP proxy. Loopback and local IPv4 connections can bypass it. The default
port is 1080 when omitted.

```bash
./build.linux/movian --proxy 127.0.0.1:1080
```

#### `--disable-upnp`
Disable UPNP/DLNA stack.

```bash
movian --disable-upnp
```

**Effect**: 

- Disables UPnP device discovery
- Disables DLNA media server
- Reduces network traffic

**Source**: `gconf.disable_upnp = 1`

**Availability**: Only when compiled with `ENABLE_HTTPSERVER`

#### `--disable-sd`
Disable service discovery (mDNS, Avahi, etc).

```bash
movian --disable-sd
```

**Effect**:

- Disables mDNS/Bonjour service discovery
- Disables automatic network service detection
- Reduces network traffic

**Source**: `gconf.disable_sd = 1`

### Plugin Development

#### `-p <path>`
Load plugin from directory (development mode).

```bash
movian -p /path/to/my-plugin
```

**Effect**:

- Loads plugin directly from filesystem
- Bypasses plugin repository
- Can be specified multiple times for multiple plugins
- Intended for plugin development and testing

**Source**: `strvec_addp(&gconf.devplugins, argv[1])`

#### `--plugin-repo <url>`
Use custom plugin repository URL.

```bash
movian --plugin-repo https://my-repo.com/plugins
```

**Effect**: 

- Overrides default plugin repository
- Useful for testing custom plugin repositories
- Intended for plugin development

**Source**: `gconf.plugin_repo = argv[1]`

#### `--disable-upgrades`
Disable automatic upgrades (plugins and app).

```bash
movian --disable-upgrades
```

**Effect**:

- Disables plugin auto-updates
- Disables application auto-updates
- Useful for development and testing

**Source**: `gconf.disable_upgrades = 1`

#### `--bypass-ecmascript-acl`
Allow plugin file functions to use paths beyond the plugin directory and its
storage. Parent-directory references are still rejected. This affects the
plugin file API, not every security boundary. **DANGEROUS**: use only with
trusted plugin code.

#### `--ecmascript <path>`, `-j <path>`
Run a script once at startup with file-ACL bypass. The file API still rejects
parent-directory references. This is a one-shot script, not a plugin load.

```bash
./build.linux/movian -j /path/to/script.js
```

### Advanced Debug Options

#### `--debug-glw`
Log GLW focus and event routing. The trace code is compiled only in
non-release builds, and `-d` enables debug-level output; use both options
together.

```bash
./build.linux/movian -d --debug-glw
```

#### `--pointer-is-touch`
Convert pointer events to touch events.

```bash
movian --pointer-is-touch
```

**Effect**:

- Treats mouse as touch input
- Useful for testing touch interfaces with mouse
- Enables touch-specific UI behaviors

**Source**: `gconf.convert_pointer_to_touch = 1`

#### `--show-usage-events`
Display usage tracking events.

```bash
movian --show-usage-events
```

**Effect**:

- Shows analytics/usage events in logs
- Useful for debugging usage tracking
- Shows what data would be sent to analytics

**Source**: `gconf.show_usage_events = 1`

### Input Options

#### `--stdin`
Control Movian with terminal keys (arrows, Enter, Tab, Backspace, Esc, F1–F12,
and text). This sends key events, not commands, and works only when stdin is
a terminal; a pipe or redirected input is ignored.

```bash
./build.linux/movian --stdin
```

### System Control Options

These options add menu entries. Choosing one makes Movian exit with the code
shown below; the wrapper that started Movian has to perform the system action.

| Action | Exit code |
|---|---:|
| Standby | 10 |
| Power off | 11 |
| Logout | 12 |
| Restart | 13 |
| Open shell | 14 |

#### `--with-standby`
Offer a “Standby” action in the UI. Choosing it exits Movian with code 10;
the launching wrapper must put the system in standby.

```bash
./build.linux/movian --with-standby
```

**Source**: `gconf.can_standby = 1`

#### `--with-poweroff`
Offer a “Power off system” action in Settings. Choosing it exits Movian with code 11;
the launching wrapper must power off the system.

```bash
./build.linux/movian --with-poweroff
```

**Source**: `gconf.can_poweroff = 1`

#### `--with-logout`
Offer a “Logout” action in the UI. Choosing it exits Movian with code 12;
the launching wrapper must log out the user.

```bash
./build.linux/movian --with-logout
```

**Source**: `gconf.can_logout = 1`

#### `--with-restart`
Enable the `/api/restart` HTTP request. It exits Movian with code 13 so the
program that started it can restart the app. No “Restart” entry is added to
the menus.

#### `--without-exit`
Hide the “Quit” entry. It does not stop the window manager from closing
Movian. The ordinary Quit event still shuts Movian down; this option only
changes the run-control setting exposed to the UI.

```bash
./build.linux/movian --without-exit
```

#### `--with-openshell`
Offer an “Open shell” action. Choosing it exits Movian with code 14; the
launching wrapper must open the shell.

```bash
./build.linux/movian --with-openshell
```

**Source**: `gconf.can_open_shell = 1`

## Internal/Platform-Specific Options

### `--showtime-shell-fd <fd>`
File descriptor for shell communication (internal use).

**Source**: `gconf.shell_fd = atoi(argv[1])`

**Note**: Used internally for IPC, not for general use.

### `--upgrade-path <path>`
Set the path used by the application updater (internal use).

### `--vmir-bitcode <path>`
Load VMIR bitcode in builds that enable VMIR. The Linux, macOS,
Android, and Raspberry Pi configure scripts enable it.
A custom configuration can change that compile-time feature selection.

### `-psn` (macOS only)
Process Serial Number argument (automatically added by macOS).

**Effect**: Ignored by Movian, handled by macOS launcher.

### Platform and Build Conditions

| Option | Condition |
|---|---|
| `--no-ui` | Only the macOS application reads it |
| `--debug-glw` | Non-release build; use with `-d` |
| `--stdin` | Stdin must be a terminal |
| `--vmir-bitcode` | VMIR must be enabled in the build |
| `-psn` | macOS launcher argument; ignored by Movian |

## Where Options Are Stored

Options are stored in the global `gconf` structure (`src/main.h`); they are
not saved and there is no command-line options file.

| Option | `gconf` field |
|---|---|
| `-d` | `trace_level` |
| `--syslog` | `trace_to_syslog` |
| `-L` | `log_server_ipv4`, `log_server_port` |
| `--no-ui` | `noui` (read by the macOS app) |
| `--fullscreen` | `fullscreen` |
| `--cache` | `cache_path` |
| `--persistent`, `-s` | `persistent_path` |
| `--proxy` | `proxy_host`, `proxy_port` |
| `--stdin` | `listen_on_stdin` |
| `--skin` | `skin` |
| `-v` | `initial_view` |
| `--debug-glw` | `debug_glw` |
| `--bypass-ecmascript-acl` | `bypass_ecmascript_acl` |
| `--ecmascript`, `-j` | `load_ecmascript` |
| `--vmir-bitcode` | `load_np` |
| `-p` | `devplugins` |
| `--plugin-repo` | `plugin_repo` |
| `--libav-log` | `libavlog` |
| `--disable-upnp` | `disable_upnp` |
| `--disable-sd` | `disable_sd` |
| `--disable-upgrades` | `disable_upgrades` |
| `--pointer-is-touch` | `convert_pointer_to_touch` |
| `--show-usage-events` | `show_usage_events` |
| `--ui` | `ui` (stored, unused) |
| `--upgrade-path` | `upgrade_path` |
| `--showtime-shell-fd` | `shell_fd` |
| `--with-openshell` | `can_open_shell` |
| `--with-standby` | `can_standby` |
| `--with-poweroff` | `can_poweroff` |
| `--with-logout` | `can_logout` |
| `--with-restart` | `can_restart` |
| `--without-exit` | `can_not_exit` |

## Common Usage Examples

### Development Mode

```bash
# Run from the repository root
./build.linux/movian -d --debug-glw --libav-log -p ~/my-plugin
```

### Isolated Data Paths

Use separate paths in a test run to avoid reusing the normal profile or cache:

```bash
# Replace the final URL with media available on this system
./build.linux/movian \
    --persistent ~/movian-test-profile \
    --cache ~/movian-test-cache \
    file:///path/to/media
```

### Kiosk Mode

```bash
# Fullscreen, hide Quit, and offer the Standby action
./build.linux/movian --fullscreen --without-exit --with-standby
```

### Headless Server

Movian has no headless mode on Linux.

### Testing Custom Skin

```bash
# Run from the repository root
./build.linux/movian -d --skin ~/myskin --debug-glw
```

### Network Debugging

```bash
# Through a SOCKS proxy
./build.linux/movian -d --proxy 127.0.0.1:1080
```

## Environment Variables

Linux uses `HOME` for its default paths; `SNAP_USER_COMMON` replaces both
defaults in a snap. The XDG config/cache variables do not override these
paths.

- `HOME` — base for the default cache and persistent paths
- `SNAP_USER_COMMON` — on Linux, overrides both default directories
- `DISPLAY` — X server used by the X11 backend
- `LANG` / `LC_ALL` — locale selection

## See Also

- [Development Setup](development-setup.md) - IDE configuration with debug
    flags
- [Debugging Plugins](debugging-plugins.md) - Plugin development debugging
- [Debugging View Files](debugging-view-files.md) - UI debugging techniques
- [Architecture Overview](../architecture/overview.md) - Application startup
    flow
- [Application Lifecycle](../architecture/lifecycle.md) - Initialization
    sequence

## Source Code Reference

All command-line parsing is implemented in:

- **File**: `src/main.c`
- **Function**: `parse_opts(int argc, char **argv)`
- **Lines**: 546-767 (movian6 08cbfc5fd)
- **Global Config**: `gconf_t gconf` in `src/main.h`

## Notes

1. **Order Matters**: Options are processed left-to-right.
2. **Multiple Plugins**: Use `-p` multiple times to load multiple
    development plugins.
3. **Security**: Use `--bypass-ecmascript-acl` only with trusted code.
4. **Platform Differences**: Availability can depend on the target platform
    and build configuration.
