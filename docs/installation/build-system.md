# Build the right component

| Component | Build inputs | What success means |
| --- | --- | --- |
| C Movian 6 | A pinned core checkout, Bash configure, Make and platform libraries | A C executable for the chosen configuration; not hardware verification. |
| C analyzer | Same core checkout, `make movian-analyze` after configure | Offline Duktape/GLW checks. No runtime artwork, provider, or focus testing. |
| Movian Go | Its own `go.mod`, Makefile, pinned FFmpeg and platform dependencies | A Go executable with the tags included in that build. |
| Go DevKit | Its own Go toolchain; `go build -o mdev ./cmd/mdev` | The host CLI only, not the media player or analyzer. |
| This handbook | Python environment and MkDocs dependencies | A rendered static site with checked local links. |

For C Linux/macOS, start with `./configure --help` and the matching
platform script. When configure fails, locate the first dependency error
and decide if that feature is required. Don't ignore configure failures
or copy flags between unrelated runtimes. Keep configure and compiler
logs and record which revision was built. The SDK's DevKit installer
can build its **pinned** DevKit revision, which is not the same as
building whatever happens to be in a local checkout.

## Source, release and test are separate

A tag and the default branch can contain different changes. A Go build
that links does not prove that the packaged executable starts or that a
CEF/web popup/decoder is enabled. Match the environment, flags and
linked feature set to the failing runtime. Run a separate package-level
and device-level check before claiming supported behavior.

[Linux](linux.md) · [Cross-platform](cross-platform.md) · [DevKit](../guides/devkit.md).
