# Develop and test with Movian DevKit

Movian is the **player**. The Plugin SDK is the **authoring layer**: skills,
templates, type integration, and a small shell shim. Movian DevKit is the
**native host CLI** behind that shim: it starts a development player,
probes it, checks JS and GLW, and records what happened. Installing the SDK
and DevKit does not install a player or build the C analyzer.

## Install the SDK and its pinned DevKit

Linux and macOS developers on amd64 or arm64 can use the SDK installer:

```sh
git clone https://github.com/Buksa/movian-plugin-sdk.git
cd movian-plugin-sdk
./install.sh /absolute/path/to/movian
command -v mdev
mdev --version
```

Use an actual C checkout for the path, not an installed application bundle.
Omit the path if you just want the SDK shims and will select a core later.
If the shim is not on your PATH, use the binary directory printed by the
installer (normally `$HOME/.local/bin`). The default installer downloads the
exact version and platform binary specified by the checkout's
`lib/devkit.pin` and checks its SHA-256. A missing digest, mismatch, or
unavailable download is an install error, not permission to use an
arbitrary newer binary. The SDK baseline checked for this guide pins
**0.2.0-dev.22** (`1b3e277`); use your checkout's pin for ongoing work.

The installer also accepts `--devkit /absolute/path/to/mdev` for a matching
binary or `--devkit-src /absolute/path/to/movian-devkit` to build the pinned
commit out of a checkout. `--no-devkit` does not remove an existing copy,
but without a usable pinned DevKit the runtime commands cannot run.
`mdev kit …` explicitly invokes the native DevKit through the SDK shim;
the standalone binary has no `kit` prefix. `mdev pagination` belongs to the SDK
shim, not the native binary.

For **standalone** use, download the matching file and `SHA256SUMS` from
[DevKit releases](https://github.com/Buksa/movian-devkit/releases), verify its
hash against the manifest and put it on PATH as `mdev` or `mdev.exe`.
Or clone
[the DevKit source](https://github.com/Buksa/movian-devkit), check out a
known release tag, and run `go build -o mdev ./cmd/mdev` using that tag's
Go version (at this baseline, Go 1.23 or newer). The standalone executable
does not need Go or Python at runtime. A player checkout from before
the native workflow may still have Python tools; do not treat those as
the fallback for current C Movian 6.

| Platform or target | What to plan for |
| --- | --- |
| Linux/macOS host | Unix named launch and stop. You still need a working player/display. A cross-compiled client does not prove that a runtime worked on the target hardware. |
| Native Windows host | Run the player separately and use a configured loopback target. The native CLI does not own a Windows named player process. A WSL-owned Linux process is not a Windows-owned session. |
| C Movian / M7 | Start a supported executable with the correct resources. Keep the exact runtime version in reports; a C checkout or analyzer does not prove that an M7 build has the same behavior. |
| Movian Go | A built Go player can launch without a C checkout. JS and GLW offline checking still uses the separate C analyzer. |
| Linux diagnostics | Optional lifecycle/GDB tooling requires Python-enabled GDB, exact C symbols and a matching inventory. It is not required for ordinary plugin development and is not the Go debugger. |

## Offline checks and editor diagnostics

Configure and build the analyzer in the C source checkout with
`make movian-analyze`. In the **plugin root**, set `CORE` to that checkout:

```sh
CORE=/absolute/path/to/movian
mdev check js --core "$CORE"
mdev check views --core "$CORE"
mdev check views --core "$CORE" --json views/list.view
```

The final line assumes you actually have `views/list.view`. Put flags
before paths. If the analyzer is somewhere other than the expected build
directory, pass `--analyzer /absolute/path/to/movian-analyze`. Without paths,
the checker walks the plugin tree, skipping test, dependency and hidden
directories; empty input fails unless deliberately allowed. These checks
compile JS with Duktape and run C GLW tokenizer/parser/loader checks:
they do **not** execute routes, resolve JS imports, evaluate runtime
properties, verify imagery, or exercise Go compatibility. JSON output is
one record per input; use the reported diagnostic file and line, which
can differ from the entry view because of an include.

Configure an editor to start `mdev lsp --stdio` from the plugin root, or
`mdev kit lsp --stdio` through the SDK. Supply the matching C core and
analyzer. Use `mdev lsp doctor` for startup checks; with the SDK shim,
`mdev kit lsp doctor` uses the native implementation. Diagnostics and
completion do not prove runtime behavior, and the doctor does not
regenerate core metadata or check its freshness.

## Own a development session on Unix

Start a C session from the plugin directory, then open a route the plugin
really registers. This example uses `example:catalog`; replace it with your
route rather than renaming the route just to match the guide.

```sh
mdev run --name catalog-dev --core "$CORE" -p .
mdev session --name catalog-dev
mdev probe --name catalog-dev
mdev open --name catalog-dev example:catalog
mdev prop --name catalog-dev global/navigators/current/currentpage/model/type
mdev log --name catalog-dev --tail 40
mdev stop --name catalog-dev
```

For a standalone Movian Go executable use this launch **instead**:

```sh
mdev run --name catalog-go --runtime movian-go --core none \
  --binary /absolute/path/to/movian-go -p .
```

Use `catalog-go` in the subsequent probe, open and stop commands. The
session records runtime identity and uses its own profile and log. Keep
the same name for retained state; use a new name for a clean comparison.
`ready_verified:true` confirms the witnessed endpoint, first GLW frame
and expected startup page at that moment. A false value or `port:0` does
not by itself mean the process died. Check the session log, display and
launch binary. An explicit `--display :191` selects an already-running
local X11 display; DevKit does not start Xvfb for this command. Stop
only the session you created. Do not mix `--name` with
`--config/--target`.

### An already-running player

Start the runtime yourself. Configure the exact local HTTP port you
observed and a stable, non-secret expected property. For example, **if**
you configured the player's system name to `docs-dev` and it listens
on `42000`, save this as `mdev.json`:

```json
{
  "version": 1,
  "targets": {
    "local": {
      "runtime": "m7",
      "url": "http://127.0.0.1:42000",
      "expected_system_name": "docs-dev"
    }
  }
}
```

`mdev doctor --config mdev.json --target local` validates the file;
`mdev probe --config mdev.json --target local` connects and checks the
response. Replace the configured label with the intended runtime when
using `movian6` or `movian-go`. The label is not automatic identification,
and a witness is not authentication. DevKit expects a literal loopback
origin. Do not expose the player's control port to an untrusted network.
The attached target is not owned by DevKit; stop it yourself.

## Refresh, inspect and verify

While the C development session is running:

```sh
mdev reload --name catalog-dev --js
mdev watch --name catalog-dev --js --dir .
```

Stop watch with Ctrl-C, then stop the player separately. JS reload
requires fresh log evidence from loaded `-p` plugins. A refresh without
a new per-plugin reload result is not a pass. DevKit reports timeout or
failure instead of calling it verified. This matters on the tested Go
8.4.6 build: `ReloadData` refreshed a page without importing modified
plugin JS. Plain `reload` sends a UI reload and looks for fresh GLW errors,
not JS results. Avoid overlapping reloads while comparing logs.

On the same named session, preview a real view that exists in your
loaded plugin directory:

```sh
mdev preview --name catalog-dev --fixture fixtures/catalog.json \
  --shot --out catalog-preview.png views/list.view
```

A minimal `fixtures/catalog.json` for a view that reads
`$self.model.metadata.title`:

```json
{"metadata": {"title": "Catalog preview"}}
```

The named launcher normally loads the embedded helper. If it was started
with `--no-preview-helper`, restart with the helper available. Keep the
view, fixture, and trusted relative dependencies in the loaded plugin
tree. DevKit does not disable file access controls. For explicit attached
targets, their helper must already be loaded and able to read the paths.
Choose a fresh screenshot path; a screenshot does not exercise focus,
Back/reopen or playback. Probe and inspect the real route as well.

When filing a bug, record player version, platform, plugin revision,
session selector, expected UI/property, observed command result and a
small sanitized log. A successful dispatch is not a render; a render is
not a navigation or playback pass. Remove provider tokens, private
URLs, and local profile data before sharing evidence.

## Continue on this site

- [Build your first plugin](building-first-plugin.md)
- [Debug a view](debugging-view-files.md)
- [Review the plugin workflow](plugin-workflow.md)

Implementation references: [SDK pin](https://github.com/Buksa/movian-plugin-sdk/blob/24352f4cd97c6a4c9cb4304ef3bb904ac3bbd33f/lib/devkit.pin)
and [DevKit dev.22](https://github.com/Buksa/movian-devkit/tree/1b3e277bc1eb054e136094ca8dfbc11007bd1c4d).
Commands were checked against native CLI help and the reviewed source;
this chapter does not add new live runtime evidence.
