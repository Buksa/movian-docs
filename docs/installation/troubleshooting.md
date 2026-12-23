# Installation Troubleshooting Guide

This guide helps resolve common issues encountered when building and installing Movian on various platforms.

## Quick Diagnosis

### Build Issues Checklist

Before diving into specific problems, run through this quick checklist:

- [ ] **Dependencies installed**: All required libraries and development packages
- [ ] **Compiler**: GCC or Clang with `gnu99` support
- [ ] **Storage**: Space for the source tree, initialized submodules, SDKs, and selected build outputs
- [ ] **Network access**: Required for downloading dependencies
- [ ] **Permissions**: Write access to build directory

### Common Error Patterns

| Error Pattern | Likely Cause | Quick Fix |
|---------------|--------------|-----------|
| `Package 'X' not found` | Missing package metadata or development files | Match the name with `pkg-config`, then install the distribution's development package |
| `undefined reference to 'symbol'` | Link failed or a dependency was not detected | Capture the complete link command with `make V=1` |
| `No such file or directory` | Missing header or source file | Check the reported path and install the corresponding development files or submodule |
| `Permission denied` | Incorrect file ownership or permissions | Fix permissions; do not run Movian as root |
| `… not found` / `Invalid option` from `./configure` | Missing dependency or unsupported flag | Install the dependency or remove/fix the flag |
| `cmake` not found while setting up libsmb2 | CMake is not installed | Install `cmake` |
| `Files missing under ext/` | Submodules were not fetched | Run `git submodule update --init` |

### Configuration Triage

Keep the complete output from `./configure`; the first failing check usually
identifies the missing tool, header, or library. A later linker error can be a
consequence of an earlier configure check.

The Linux configure script first requires `pkg-config` and working C and C++
compilers. It then checks required libraries and headers for the selected
features. Compare each reported module with its `pkg-config` metadata before
changing compiler or linker flags:

```bash
pkg-config --modversion sqlite3
pkg-config --modversion freetype2
pkg-config --modversion fontconfig
pkg-config --modversion x11
pkg-config --modversion xext
```

A module that is not available on a system may be optional for the selected
configuration; follow the configure error's suggested `--disable-...` option
only when the associated feature is not needed.

## Platform-Specific Issues

### Linux Issues

#### Ubuntu/Debian Package Problems

**Problem**: Package not found errors
```bash
# Error examples:
# Package 'freetype2' not found
# Package 'fontconfig' not found
# Package 'x11' not found
```

**Solution**: Install development packages
```bash
# Update package database first
sudo apt-get update

# Install missing packages
sudo apt-get install libfreetype6-dev    # for freetype2
sudo apt-get install libfontconfig1-dev  # for fontconfig
sudo apt-get install libx11-dev          # for x11
sudo apt-get install libxext-dev         # for xext

# Install the audited Linux build dependencies
sudo apt-get install -y git build-essential pkg-config cmake curl \
    libsqlite3-dev libfreetype6-dev libfontconfig1-dev libx11-dev libxext-dev \
    libgl1-mesa-dev libpulse-dev libssl-dev libavahi-client-dev libxss-dev \
    libxxf86vm-dev libvdpau-dev
```

**Problem**: WebKit package errors occur only when `--enable-webpopup` is used.

**Solution**: Configure without `--enable-webpopup` unless web popup support is needed.

#### Fedora/CentOS/RHEL Issues

**Problem**: Development tools not available
```bash
# Error: gcc: command not found
# Error: make: command not found
```

**Solution**: Install development group
```bash
# Fedora
sudo dnf groupinstall "Development Tools"
sudo dnf install gcc gcc-c++ make

# CentOS/RHEL 8
sudo dnf groupinstall "Development Tools"

# CentOS/RHEL 7
sudo yum groupinstall "Development Tools"
```

**Problem**: yasm is unavailable on x86 Linux.

**Solution**: x86 builds pass `--disable-x86asm`; yasm is not required.

**Problem**: The selected compiler rejects `gnu99`.

**Solution**: Use GCC or Clang with `gnu99` support.

### macOS Issues

#### Xcode Command Line Tools Problems

**Problem**: Xcode license not accepted
```bash
# Error: Xcode license agreement not accepted
```

**Solution**: Accept license
```bash
sudo xcodebuild -license accept
```

**Problem**: Command Line Tools not installed
```bash
# Error: xcrun: error: invalid active developer path
```

**Solution**: Install Command Line Tools
```bash
xcode-select --install

# If that fails, reset and try again
sudo xcode-select --reset
xcode-select --install
```

#### Homebrew Issues

**Problem**: Homebrew not found
```bash
# Error: brew: command not found
```

**Solution**: Install Homebrew
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Add to PATH (Apple Silicon)
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc
source ~/.zshrc

# Add to PATH (Intel)
echo 'eval "$(/usr/local/bin/brew shellenv)"' >> ~/.zshrc
source ~/.zshrc
```

**Problem**: OpenSSL headers are missing on macOS.

**Solution**: `configure.osx` uses bundled PolarSSL by default. If
`--enable-openssl` is passed, install OpenSSL under `/usr/local/opt/openssl`.

#### Apple Silicon (M1/M2) Issues

`configure.osx` ignores `--arch`; the output follows the host compiler. To
build for Intel under Rosetta, run the whole build under `arch -x86_64`:

```bash
arch -x86_64 ./configure
arch -x86_64 make -j$(sysctl -n hw.ncpu)
```

### Windows Issues

There is no native Windows build of Movian. On Windows use Movian Go or WSL2, see [Windows](windows.md).

## Build Configuration Issues

### Configure Script Failures

#### Missing pkg-config

**Problem**: pkg-config not found
```bash
# Error: pkg-config not found
```

**Solution**: Install pkg-config on Linux (macOS configure does not use it).
```bash
# Debian/Ubuntu
sudo apt-get install pkg-config

# Fedora/RHEL
sudo dnf install pkgconf-pkg-config
```

#### CMake or Missing Submodules

The default Linux configuration builds `libsmb2` and requires CMake. Check that
CMake is available before rerunning configure:

```bash
cmake --version
```

If SMB support is not required, configure accepts `--disable-libsmb2`; otherwise
keep the feature enabled and provide CMake.

If configure reports that source files are missing under `ext/`, initialize
the repository's submodules and rerun configure:

```bash
git submodule status
git submodule update --init
./configure
```

#### Library Detection Issues

**Problem**: Libraries installed but not detected
```bash
# Error: Package 'library' not found
# But library is installed
```

**Solution**: Check and fix pkg-config paths
```bash
# Check current pkg-config paths
pkg-config --variable pc_path pkg-config

# Add custom paths
export PKG_CONFIG_PATH="/usr/local/lib/pkgconfig:$PKG_CONFIG_PATH"

# For 64-bit systems, also check lib64
export PKG_CONFIG_PATH="/usr/local/lib64/pkgconfig:$PKG_CONFIG_PATH"

# Verify library is found
pkg-config --exists freetype2 && echo "Found" || echo "Not found"
```

When a module is found, inspect the flags returned by its `.pc` file:

```bash
pkg-config --cflags freetype2
pkg-config --libs freetype2
```

These commands report the include and link options configure reads. If the
metadata points to an old installation, remove that directory from
`PKG_CONFIG_PATH` and retry the check rather than adding more flags.

#### Custom Library Locations

**Problem**: Libraries in non-standard locations are not found.

**Solution**: Add their pkg-config directory or pass one path in each option:

```bash
PKG_CONFIG_PATH=/opt/local/lib/pkgconfig ./configure
# Or:
./configure --extra-cflags=-I/opt/local/include \
    --extra-ldflags=-L/opt/local/lib
```

`PKG_CONFIG_PATH` locates `.pc` metadata; `--extra-cflags` and
`--extra-ldflags` add one value each to the configured build. Pass each option
as a single shell argument. Re-run configure after changing these values so
the generated configuration matches the paths being diagnosed.

## Compilation Issues

### Compiler Errors

#### Compiler Language Mode

**Problem**: The compiler rejects GNU C99.

**Solution**: Use GCC or Clang with `gnu99` support. The Makefile selects
`gnu99`; the project does not require C++11.

#### Missing Headers

**Problem**: System headers not found
```bash
# Error: sys/types.h: No such file or directory
# Error: pthread.h: No such file or directory
```

**Solution**: Install system development packages
```bash
# Ubuntu/Debian
sudo apt-get install libc6-dev build-essential

# Fedora/CentOS
sudo dnf install glibc-devel kernel-headers

# Check compiler installation
gcc --version
which gcc
```

If these checks succeed but a header is still reported missing, inspect the
include flags for the matching module:

```bash
pkg-config --cflags freetype2
pkg-config --cflags fontconfig
```

Install the development package that supplies the missing header on that
distribution. A runtime library alone does not provide the headers needed to
compile Movian.

#### Symbol Resolution Issues

**Problem**: Undefined references during linking.

**Solution**: Configure supplies the standard `pthread`, `dl`, `m`, and `rt`
link libraries. If linking still fails, run `make distclean`, then
`./configure` and `make V=1`; report the complete failing link line. `make
showconfig` prints the arguments recorded for the current build directory:

```bash
make showconfig
```

Use the complete command printed by `make V=1` when reporting a linker error;
a shortened error message often omits the library order and configured flags.

### Memory and Resource Issues

#### Out of Memory During Compilation

**Problem**: Compilation fails due to insufficient memory
```bash
# Error: virtual memory exhausted
# Error: cc1: out of memory allocating X bytes
```

**Solution**: Reduce parallel jobs or add swap
```bash
# Reduce parallel compilation
make -j1  # Use single thread
make -j2  # Use 2 threads instead of all cores

# Add swap space (Linux)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Check available memory
free -h
```

A smaller `make -j` value lowers peak compiler memory use at the cost of
longer build time. Do not add swap or change system-wide settings solely to
hide a compiler error; first verify that the selected build directory has
enough free memory and that the compiler process is not being terminated.

#### Disk Space Issues

**Problem**: No space left on device
```bash
# Error: No space left on device
```

**Solution**: Clean up and free space
```bash
# Check disk usage
df -h

# Clean the current build output
make clean

# Remove every build.* directory, then configure the selected target again
make distclean
./configure

# Clean package cache (Ubuntu/Debian)
sudo apt-get clean
sudo apt-get autoremove
```

`make clean` removes generated source, external dependency, and bundle output
for the current configured target. `make distclean` removes every `build.*`
directory, so configure the intended target again before the next build. Do
not delete shared temporary directories to reclaim space; they may contain
files used by other processes.

## Runtime Issues

### Library Loading Problems

#### Missing Shared Libraries

**Problem**: A required shared library is not available at runtime.

**Solution**: List unresolved libraries and install the distribution package
that provides each one:

```bash
ldd build.linux/movian | grep 'not found'
```

Resolve each missing entry with the runtime package that provides that library
for the target distribution. If the library is in a non-standard location,
inspect the loader configuration before setting `LD_LIBRARY_PATH`; a temporary
value can be used to test one launch:

```bash
LD_LIBRARY_PATH=/usr/local/lib ./build.linux/movian
```

Do not copy shared libraries from another distribution into the system library
directory; incompatible dependencies can break unrelated programs.

#### GLIBC Version Conflicts

**Problem**: The target system does not provide a required GLIBC symbol version.

**Solution**: Check the needed versions, then rebuild on the target system or
on an older compatible system. Movian has no static-link configure option.

```bash
objdump -T build.linux/movian | grep GLIBC
```

A GLIBC version conflict is separate from a missing shared-library file. The
`objdump` output shows the symbol versions required by the executable; compare
them with the target system before deciding where to rebuild. Building on the
target system or an older compatible system avoids requiring newer symbols.

### Permission Issues

#### Audio Output Problems

Movian uses PulseAudio; it does not open `/dev/dsp` or `/dev/video0` for audio.
Check that PulseAudio or PipeWire's PulseAudio service is running:

```bash
pactl info
```

#### File System Permissions

**Problem**: Cannot read media files
```bash
# Error: Permission denied accessing file
```

**Solution**: Fix the file permissions instead of running Movian as root.
Check the file and its parent directories:

```bash
ls -la /path/to/media/file
chmod 644 /path/to/media/file
```

Check read permission on the media file and search permission on every parent
directory. Use the permissions appropriate to the file's owner and intended
readers; do not recursively loosen permissions on a media tree.

### Display and Graphics Issues

#### X11 Connection Problems

**Problem**: Cannot connect to X server
```bash
# Error: cannot connect to X server :0
```

**Solution**: Run Movian from the desktop session that owns the display.
Check the current session's display and Xauthority:

```bash
printf 'DISPLAY=%s\n' "$DISPLAY"
xauth list
```

An empty `DISPLAY` means the process has no selected X11 display. Do not set
it to a guessed display number or disable X server access control; launch
Movian from the desktop session that owns the display and inspect that
session's `DISPLAY` and Xauthority entries.

#### OpenGL Issues

**Problem**: OpenGL not available
```bash
# Error: GLX extension not available
# Error: OpenGL context creation failed
```

**Solution**: Check the active OpenGL driver and install the distribution's
OpenGL development/runtime packages if needed:

```bash
glxinfo | grep "direct rendering"
pkg-config --modversion gl
```

If `pkg-config` has no `gl` metadata, Linux configure checks for `GL/gl.h`,
`GL/glx.h`, and a linkable `libGL` directly. Distinguish a missing development
interface from a runtime driver problem before reinstalling graphics packages.

## Advanced Troubleshooting

### Debug Builds

Create debug builds for better error information:

```bash
# Configure for debugging
./configure --optlevel=g --enable-bughunt

# Build with debug optimization
make -j$(nproc)

# Run with debugger
gdb ./build.linux/movian
(gdb) run
(gdb) bt  # Get backtrace on crash
```

`--optlevel=g` selects the debug optimization level, and `--enable-bughunt`
enables the bug-hunt build option. Reconfigure when changing either option;
then build and start the executable from the matching `build.linux` directory.

A debugger can capture the crashing thread's stack after the failure:

```text
(gdb) run
(gdb) bt
```

### Verbose Output

Trace the Linux configure script and print the full build command:

```bash
bash -x ./configure.linux
make V=1
```

For debug logging, run `./build.linux/movian -d`. Unknown command-line
arguments are treated as an initial URL, not as verbosity options. Keep the
configure trace and verbose build output together when a failure occurs: they
show whether the error came from a feature check or a compiler/link command.

### Sanitizers

Configure and build with one sanitizer at a time:

```bash
./configure --sanitize=address
make clean && make

./configure --sanitize=thread
make clean && make

./configure --sanitize=undefined
make clean && make
```

Each sanitizer is a separate configure setting. Reconfigure with the desired
setting before building; the options above are not meant to be combined in one
configuration.

### System Information Collection

Collect system information for bug reports:

```bash
#!/bin/bash
# System information script

echo "=== System Information ==="
uname -a
echo

echo "=== Distribution ==="
if [ -f /etc/os-release ]; then
    cat /etc/os-release
elif [ -f /etc/redhat-release ]; then
    cat /etc/redhat-release
fi
echo

echo "=== Compiler Information ==="
gcc --version 2>/dev/null || echo "GCC not found"
clang --version 2>/dev/null || echo "Clang not found"
echo

echo "=== Library Versions ==="
pkg-config --modversion freetype2 2>/dev/null || echo "freetype2 not found"
pkg-config --modversion fontconfig 2>/dev/null || echo "fontconfig not found"
pkg-config --modversion openssl 2>/dev/null || echo "openssl not found"
echo

echo "=== Build Configuration ==="
if [ -f build.linux/config.mak ]; then
    grep "^CONFIG_" build.linux/config.mak
fi
```

## Getting Help

### Before Asking for Help

1. **Search existing issues**: Check GitHub issues for similar problems
2. **Collect information**: Run the system information script above
3. **Minimal reproduction**: Create minimal steps to reproduce the issue
4. **Try workarounds**: Attempt suggested solutions in this guide

### Where to Get Help

- **GitHub Issues**: [Report bugs and build issues](https://github.com/Buksa/movian/issues)
- **Community Forum**: [General discussion and help](https://movian.tv/forum)
- **Documentation**: [Complete documentation](../index.md)

### Information to Include

When reporting issues, include:

- **Platform**: OS, version, architecture
- **Build configuration**: Configure command and flags used
- **Error messages**: Complete error output, not just summaries
- **System info**: Output from system information script
- **Steps to reproduce**: Exact commands that cause the issue

---

**Source References:**
- `configure.linux`, `configure.osx` - Platform-specific configuration
- `support/configure.inc` - Common configuration functions
- `Makefile` - Build and clean targets
- `src/main.c` - Runtime command-line options

**Checked against:** Buksa/movian `movian6` 08cbfc5fd source.