# Command-line options reference

Movian and `mdev` are separate executables. A flag accepted by the
reviewed Linux C build may be unavailable in M7, Go, or a console package.
Use the exact executable's help rather than assuming other projects
share its startup options.

## Basic usage

```sh
/path/to/movian --help
/path/to/mdev run --help
/path/to/mdev preview --help
```

The commands below describe the public C `movian6` parser at the
[reviewed source version](../meta/source-references.md). They are not a
compatibility table for all releases.

| C player option | Meaning |
| --- | --- |
| `-d` | Enable debug output; inspect the selected build's log sink. |
| `-p PATH` | Load a development plugin directory; repeat for multiple plugins. |
| `--persistent PATH` (or `-s PATH`) | Set persistent state directory, not the source directory. |
| `--cache PATH` | Set cache directory. Keep it distinct from valuables and production state. |
| `--skin PATH` | Select a GLW skin on supported desktop builds. |
| `--no-ui` | Start without a UI. This is not appropriate for frame or screenshot smoke checks. |
| `--fullscreen` | Request fullscreen where the chosen UI supports it. |
| `--debug-glw` | Enable GLW diagnostics; useful to confirm what the build reports, not a performance benchmark. |
| `--pointer-is-touch` | Treat pointer as touch on builds that support it; not proof of physical control behavior. |
| `--libav-log` | Include playback-library diagnostics, which can be verbose. |
| `--disable-upgrades` | Disable upgrade checks for the isolated launch. |

Use the [DevKit workflow](devkit.md) for named sessions and cleanup rather
than retyping state/cache paths. Put flags on the correct command:

```sh
mdev run --name dev --core /path/to/core -p .
mdev open --name dev my-plugin:start
mdev stop --name dev
```

On Movian Go, prefer the Go release's help and use explicit
`--runtime movian-go` when launching a standalone Go binary through
DevKit. The label belongs to DevKit, not the Go player's executable.

Avoid changing global defaults or exposing a debug listener just to
inspect a plugin. Use a disposable profile and keep file ACLs enabled.
Source: [C argument parser](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/main.c).
