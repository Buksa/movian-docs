# Windows runtime and plugin development

Use a native Windows build only when that runtime publishes or supports
one. Movian Go and the native DevKit have separate Windows artifacts.
The reviewed C top-level `configure` dispatches Linux and Darwin, not
native Windows; old MSYS/MinGW C recipes are not current verified builds.

## Use the native player

Extract the artifact following the release notes, then run the actual
player executable. Check its own logs for missing assets or dependencies.
If you want native DevKit to inspect it, start the player separately and
use its supported control endpoint with [explicit loopback target
configuration](../guides/devkit.md). Don't expose the control port to
another machine. Named run/stop is a Unix workflow, not a Windows one.

## Use WSL for C development

WSL can build Linux binaries, not native Windows packages. Keep tools
that expect Unix paths in the same Linux environment and use a display
available there. Treat WSLg and a dedicated Xvfb display as different
environments. Verify that the named profile, plugin files and analyzer
are inside the chosen environment. A Windows host and a WSL runtime
require explicit verification before assuming the same loopback endpoint.

[Build overview](build-system.md) · [Troubleshooting](troubleshooting.md).
