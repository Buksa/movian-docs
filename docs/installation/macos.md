# macOS installation and builds

1. Determine the Mac architecture with `uname -m`: `arm64` and
   `x86_64` binaries are not the same release asset.
2. Choose the **player** build for that architecture. Keep the app bundle
   or tarball contents together. A player binary, a DevKit binary and a
   C analyzer are separate downloads/build products.
3. Verify the exact executable can start normally before starting a
   DevKit session. Don't disable Gatekeeper or system protections as a
   general installation step; use trusted releases.

The public C top-level configure dispatches Darwin to `configure.osx`.
Review that script's SDK and compiler requirements at your target
revision; an old Cocoa recipe does not prove a current Xcode or arm64
build. For Movian Go, use the target-specific build commands and its
vendored FFmpeg dependencies. A cross-compiled asset is not proof of
a Mac runtime test.

Use [DevKit setup](../guides/devkit.md) when the built player is supported.
For packaged apps, supply the actual executable if discovery cannot find
it. If debugging view behavior, check conventional inputs and rendered
output independently.

Sources: [C macOS configure](https://github.com/Buksa/movian/blob/movian6/configure.osx);
[Go build notes](https://github.com/czz/movian-go/blob/master/BUILDING.md).
