# Choose a Movian runtime

Version numbers belong to their project. A Movian Go build is not a newer
release of C Movian. Download only a package that names your OS,
architecture and device; do not treat a successful cross-build as proof
it works on hardware.

| Runtime | Use this source |
| --- | --- |
| Original Movian / Showtime (C) | [andoma/movian](https://github.com/andoma/movian) for original source and historical architecture. |
| Movian 6 (C) | [Buksa/movian, movian6](https://github.com/Buksa/movian/tree/movian6) for the maintained fork, its build configuration and analyzer. |
| M7 (C, deank) | [M7 download and platform instructions](https://apps.movian.eu/). Android, PS3 and other packages can have different version numbers and features. |
| Movian Go | [czz/movian-go releases](https://github.com/czz/movian-go/releases) for binaries; [BUILDING.md](https://github.com/czz/movian-go/blob/master/BUILDING.md) for Go/FFmpeg/platform prerequisites. |
| PlayStation forks | [Cruslan's PS3 Movian Next](https://github.com/Cruslan/PS3-Movian-Next/releases) and [brinza666's Movian PS5](https://github.com/brinza666/movian_ps5/releases). Treat pre-releases and console behavior separately from desktop builds. |

## Build or develop

- **C Movian 6 checkout:** use that checkout's [configure wrapper](https://github.com/Buksa/movian/blob/movian6/configure)
  and [Makefile](https://github.com/Buksa/movian/blob/movian6/Makefile).
  Select dependencies and flags for the target rather than reusing
  package lists from an old distro. The analyzer is a separate
  `movian-analyze` make target.
- **Go:** follow the build instructions at the exact source ref you intend
  to build. Movian Go and the Go DevKit are different programs with
  different Go toolchain requirements.
- **Plugin development:** install the [SDK and DevKit](../guides/current-devkit.md).
  Neither installation installs the player itself.

The older [Linux build notes](linux.md), [macOS build notes](macos.md) and
[dependency lists](requirements.md) are retained for older checkouts and
are not current installation recipes.
