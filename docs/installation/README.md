# Choose and install a Movian runtime

Movian is a family of media players. Choose by device and by the features
you need, not by the largest version number. For a plugin compatibility
claim record the exact executable/version and the host/console model.

| Runtime | What to install or build | For plugin authors |
| --- | --- | --- |
| Original Showtime / Movian (C) | Original source is mainly a historical reference. | Don't copy legacy `showtime/*` or `plugin.addURI` examples into a new API v2 manifest. |
| Movian 6 (C) | Use the current `movian6` fork source for configure, player, analyzer and fixtures. | Useful public source oracle for C API/GLW; not the source of every M7 binary. |
| M7 (deank, C) | Use the download for your platform on the M7 site. Android and PS3 builds have independent versions. | Verify the actual M7 build when targeting its UI or Android decoder behavior. |
| Movian Go | Choose a release binary for your OS/architecture, or build the selected Go checkout. | goja accepts more syntax, but the implemented APIs and backend features can differ. |
| PS3 Next / PS5 experiments | Treat each as a separate project and follow that release's package notes. | Don't extrapolate plugin APIs, network shares or renderer behavior from desktop. |

## Quick route for a plugin author

- **Linux/macOS:** if a supported binary exists, start there. Install
  [DevKit](../guides/devkit.md) separately. To run offline C analysis,
  build `movian-analyze` in a C checkout or supply an existing analyzer.
- **Windows:** choose a native supported runtime. DevKit can attach to
  an explicitly configured loopback runtime; Unix named runs are not
  a Windows feature. [Windows notes](windows.md) cover WSL separately.
- **Android/TV:** verify APK flavor, ABI and minimum Android version.
  Test focus with the physical remote and playback with the device's decoder.
- **Consoles and SBCs:** check the target release, not the desktop build
  matrix. The player's backend, FFmpeg and endpoint support can differ.

[Linux](linux.md) · [macOS](macos.md) · [Windows](windows.md) ·
[Build the right component](build-system.md) · [Troubleshooting](troubleshooting.md).

Sources: [original C](https://github.com/andoma/movian),
[Movian 6](https://github.com/Buksa/movian/tree/movian6),
[M7 downloads](https://apps.movian.eu/), [Movian Go releases](https://github.com/czz/movian-go/releases),
[PS3 Next releases](https://github.com/Cruslan/PS3-Movian-Next/releases),
[PS5 releases](https://github.com/brinza666/movian_ps5/releases).
