# Development Environment Setup

This guide helps you set up a complete development environment for Movian development.

## Prerequisites

### Required Tools

- **Git**: Version control
- **C and C++ compilers**: GCC or Clang (`gnu99` support for C)
- **GNU Make** and `pkg-config`: the build system
- **CMake**: only to build the bundled `libsmb2` dependency on Linux

### Platform-Specific Requirements

#### Linux

```bash
sudo apt-get update
sudo apt-get install -y git build-essential \
    pkg-config cmake \
    curl libsqlite3-dev \
    libfreetype6-dev libfontconfig1-dev \
    libx11-dev libxext-dev \
    libgl1-mesa-dev libpulse-dev \
    libssl-dev libavahi-client-dev \
    libxss-dev libxxf86vm-dev \
    libvdpau-dev
```

#### Windows

There is no native Windows build of Movian. On Windows use Movian Go or WSL2, see [Windows](../installation/windows.md).

#### macOS

```bash
xcode-select --install
brew install yasm
```

## IDE Setup

### Visual Studio Code

#### Extensions

Install these extensions:

- C/C++ (Microsoft)
- GitLens
- Markdown All in One

#### Configuration

The build is Make-based; no CMake provider or build-directory setting is
needed. Open the repository as a folder and run `./configure` and `make` from
its root. `.view` files use GLW syntax, not XML.

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Movian",
      "type": "cppdbg",
      "request": "launch",
      "program": "${workspaceFolder}/build.linux/movian",
      "args": ["-d"],
      "cwd": "${workspaceFolder}",
      "environment": [],
      "externalConsole": false
    }
  ]
}
```

### CLion

1. Open the project folder as a Makefile project.
2. Run `./configure` once, then build with `make`.
3. Run `build.linux/movian` with `-d` and set the project root as the working directory.

### Xcode

For macOS, use Xcode's “External Build System” target with `make` as the tool.
The only Xcode project in the source tree is for iOS and tvOS:
`ios/Movian.xcodeproj`.

### Code::Blocks

No Code::Blocks project is provided. Any editor can be used; configure and
build Movian from the repository root with `./configure` and `make`.

## Building from Source

### Clone Repository

```bash
git clone -b movian6 https://github.com/Buksa/movian.git
cd movian
```

### Configure Build

```bash
./configure
```

### Build

```bash
make -j$(nproc)
```

### Run

```bash
./build.linux/movian -d     # run from the repository root
```

On macOS, also from the repository root:

```bash
./build.osx/Movian.app/Contents/MacOS/movian -d
```

## Development Workflow

### Code Changes

1. Create feature branch
2. Make changes
3. Build and test
4. Commit changes
5. Push and create PR

There is no hot reload for C code: run `make` and restart Movian.

### Testing

There is no `ctest` or `make test` target. Build and run the affected feature:

```bash
./build.linux/movian -d
```

### Debugging

#### GDB (Linux)

```bash
gdb ./build.linux/movian
(gdb) run -d
(gdb) bt  # backtrace on crash
```

#### LLDB (macOS)

```bash
lldb ./build.osx/Movian.app/Contents/MacOS/movian
(lldb) run -d
(lldb) bt  # backtrace on crash
```

## Plugin Development

### Setup Plugin Directory

```bash
# A plugin can live in any directory; point Movian at it with -p
mkdir -p ~/movian-plugins/my-plugin
cd ~/movian-plugins/my-plugin
# create plugin.json and the entry script here, then:
cd /path/to/movian && ./build.linux/movian -p ~/movian-plugins/my-plugin
```

### Live Development

1. Edit plugin files.
2. Use “Reload page” in the page’s side menu to reload a `-p` plugin and its page.
3. Test changes.

### Debugging Plugins

Enable plugin debug logging:

```bash
./build.linux/movian -d -p /path/to/my-plugin
```

## UI Development

### View File Editing

1. Edit view files in skin directory
2. Press F5 to reload the UI after editing a view file. “Reload page” (or Shift+F5) reloads a `-p` plugin and its page, but not cached views.
3. Check logs for syntax errors

### Testing UI Changes

```bash
./build.linux/movian -d --debug-glw
```

## Documentation Development

### Setup

```bash
cd movian-docs
pip install -r requirements.txt
```

### Live Preview

```bash
mkdocs serve
```

Open http://localhost:8000

### Build Documentation

```bash
mkdocs build
```

## Useful Tools

### Code Formatting

There is no formatter configuration; follow the style of the surrounding code.

### Static Analysis

```bash
cppcheck src/
```

### Memory Debugging

```bash
valgrind --leak-check=full ./build.linux/movian
```

## Troubleshooting

### Build Fails

- Clean build output: run `make distclean`, then configure again with `./configure`.
- If configure reports a missing submodule, initialize the named path with `git submodule update --init <path>`.
- Check dependencies are installed

### Runtime Crashes

Build with debug symbols and no optimization:

```bash
./configure --build=debug --optlevel=0 --extra-cflags=-g
make BUILD=debug
```

`--optlevel=0` disables optimization; `--extra-cflags=-g` requests debug symbols.

Check logs in `~/.cache/movian/log/movian-0.log`; older runs are rotated to
`movian-1.log`, `movian-2.log`, and later numbered files.

## Next Steps

- [Building on Linux](../installation/linux.md)
- [Windows (WSL2)](../installation/windows.md)
- [Building on macOS](../installation/macos.md)
- [Plugin Development](../plugins/getting-started.md)
- [UI Development](../ui/getting-started.md)

## See Also

- [Contributing Guidelines](../CONTRIBUTING.md)
- [Architecture Overview](../architecture/overview.md)
- [Debugging Guide](debugging-plugins.md)
