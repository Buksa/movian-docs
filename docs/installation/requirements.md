# System requirements

Use the target's actual minimums, not a shared Movian brand requirement.
A plugin author usually needs a player binary, a DevKit host binary and
a reproducible fixture. Only C offline analysis requires the separate
C analyzer. A graphics session is needed for a real GLW frame.

- **Runtime:** confirm OS, CPU architecture, release flavor, graphics and
  audio stack. For Android inspect the exact APK minimum SDK and ABI.
- **C source build:** a compiler, pkg-config where required, make, and
  optional platform dependencies chosen by its configure script.
- **Go source build:** its versioned Go toolchain, selected target tags,
  C toolchain for cgo, and matched FFmpeg/GLFW when applicable.
- **DevKit:** use a supported release for the host; the SDK installer
  validates its pin. [Setup and limitations](../guides/devkit.md).
- **Usage:** choose resources according to actual catalog size and media
  profile. A RAM or codec claim from an unrelated board is not a minimum.

[Dependencies by feature](dependencies.md) · [Runtime selection](README.md).
