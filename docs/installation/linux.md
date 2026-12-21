# Linux installation and builds

## Use a release first

Select the Linux artifact for your CPU from the runtime's release page
and preserve its installed assets or bundle layout. A C build with
external resources may need its source/build directory as the working
directory. Audio and video backend selection depend on the build.

To diagnose a startup problem, record the exact file, current working
directory, display stack (X11/Wayland), and startup log. Don't copy an old
GTK/WebKit package list into a current Go setup.

## Build C Movian 6 from an explicit checkout

Run the following **from the C checkout** after selecting a revision:

```sh
./configure --help
./configure
make
make movian-analyze
```

Do not add every optional dependency just because it appears in an old
recipe. When configure reports a missing optional feature, install its
development library or disable that specific feature if the checkout
offers it and you don't need it. The reviewed Linux C configure has
`--disable-avahi` and `--disable-vdpau`; these affect discovery and video
decode capabilities respectively. They are not universal build fixes.
The current build commonly uses a `build.debug` directory; inspect the
output and configure flags before assuming a binary path.

## Build Movian Go

Go has a separate Makefile, Go toolchain requirement and FFmpeg/GLFW
prerequisites. Read `go.mod` at the chosen tag and check the availability
of the pinned FFmpeg and GLFW libraries, not only `go version`. In the
reviewed source `make build` is the desktop GLFW build; the release
bundle targets differ from the default. An older distro GLFW may lack the
features used by the vendored build. Start with the build artifacts and
dependency instructions for the exact revision.

## Plugin session

Use [DevKit](../guides/devkit.md) rather than debugging against your normal
profile. On a headless host a renderer still needs an available display
for frame/screenshot tests. If you supply `--display :N`, start the
matching X server yourself. A port listening is not evidence of UI
readiness or hardware decoding.

Sources: [C Linux configure](https://github.com/Buksa/movian/blob/movian6/configure.linux);
[Go build notes](https://github.com/czz/movian-go/blob/master/BUILDING.md).
