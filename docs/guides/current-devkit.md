# SDK and DevKit workflow

The **SDK** is the plugin knowledge layer (skills, templates and rules).
The **DevKit** is the Go host binary (`mdev`), not Movian Go itself.
Use the SDK checkout's [installer instructions](https://github.com/Buksa/movian-plugin-sdk#mdev-and-the-go-devkit).
Its [pin](https://github.com/Buksa/movian-plugin-sdk/blob/main/lib/devkit.pin)
selects a release and verifies its SHA-256 per supported platform.
Do not install whatever happens to be on DevKit `main` in place of the SDK pin.
Standalone binaries are in [DevKit Releases](https://github.com/Buksa/movian-devkit/releases).

## Check and run a C session

From the plugin checkout, point `CORE` at a built C checkout; build the
analyzer in that checkout with `make movian-analyze` if needed. Start on a
local display you own. Replace the example view and route with the ones
from your plugin.

```sh
CORE=/absolute/path/to/movian
mdev check js --core "$CORE"
mdev check views --core "$CORE"
mdev run --name dev --core "$CORE" -p .
mdev probe --name dev
mdev preview --name dev views/list.view
mdev reload --name dev --js
mdev stop --name dev
```

Check `ready_verified` in the startup result; a live process is not
proof the UI has completed a frame. For screenshots, consult the
[preview options](https://github.com/Buksa/movian-devkit#preview-a-plugin-view)
and `mdev preview --help`. Named preview accepts in-scope plugin files;
using a fixture does not bypass the runtime's file ACL. C M7 preview
with a relative include, PNG and JSON fixture is documented in the
[port ledger](https://github.com/Buksa/movian-devkit/blob/main/docs/PYTHON-PORT.md).

## Run Go separately

```sh
mdev run --name go-dev --core none --runtime movian-go \
  --binary /absolute/path/to/movian-go -p .
mdev probe --name go-dev
mdev stop --name go-dev
```

- Offline JS/GLW checks still use a **C analyzer**. They do not execute
  plugin routes or attest Go compatibility.
- `reload --js` and `watch --js` only verify a reload when the runtime
  emits fresh per-plugin evidence. A page refresh is not JS reload
  evidence; see the port ledger for Go limitations.
- Named launch and stop are Unix-only. For an already-running target,
  use the DevKit's [explicit loopback configuration and witnesses](https://github.com/Buksa/movian-devkit#targets-and-witnesses).
  Do not expose the control port to an untrusted network. DevKit does not
  acquire process ownership by attaching.
- Do not use the old Python mdev as a current workflow. The
  [Movian 6 migration](https://github.com/Buksa/movian/pull/300) removed it
  from the current source; the optional Python-enabled GDB extension is
  separate from the retired CLI.
