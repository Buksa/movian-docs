# System Requirements and Dependencies

This document describes source-backed build inputs and platform targets for Movian.

## Overview

Movian's build scripts select platform-specific tools and libraries. They do not define universal CPU, memory, disk, or display thresholds.

## Minimum System Requirements

### Hardware Requirements

| Component | Source-backed fact | Notes |
|-----------|--------------------|-------|
| **CPU** | Decoder workload depends on codec and resolution | FFmpeg 4.4 is bundled under `ext/libav` |
| **RAM** | No fixed target-independent threshold | Playback and build targets use different resources |
| **Storage** | Build outputs depend on selected targets | The source tree includes bundled dependencies |
| **GPU** | GLW needs shader-capable graphics | Linux uses OpenGL; Android and iOS use OpenGL ES |
| **Display** | Output is platform-specific | The configure scripts define no fixed resolution |

### Platform Support Matrix

| Platform | Architecture | Status | Notes |
|----------|-------------|--------|-------|
| **Linux** | Target compiler | Build script present | `configure.linux` |
| **macOS** | Host compiler | Build script present | `configure.osx` ignores `--arch`; target flag is 10.8 |
| **Windows** | — | ❌ No native build | Use [Movian Go or WSL2](windows.md) |
| **Android** | ARMv7, x86 | Build script present | API 16 minimum; API 26 target |
| **Raspberry Pi** | 32-bit ARM | Cross-build script | VideoCore libraries come from the sysroot |
| **PlayStation 3** | PowerPC | Experimental | PSL1GHT toolchain |
| **iOS / tvOS** | ARM | Experimental | Built with Xcode; deployment targets 8.3 / 9.0 |

## Build Dependencies

### Core Build Tools

The build toolset varies by target:

#### Compiler Requirements

| Tool | Requirement in the source | Purpose |
|------|---------------------------|---------|
| **GCC or Clang** | Linux code is compiled as `gnu99` | C compiler |
| **GNU Make** | Required by the build | Build automation |
| **pkg-config** | Used by Linux configure | Locates system libraries |
| **Git** | Used to obtain source and submodules | Source management |
| **CMake** | Used to build bundled `libsmb2` on Linux | External dependency build |

**Compiler Feature Requirements:**

- C code uses `gnu99`; the project does not require C++11.
- Linux x86 builds disable FFmpeg's x86 assembly flags.
- Platform configure scripts select target-specific compiler settings.

#### Build System Tools

The build scripts use GNU Make, shell utilities (`sed`, `awk`, and `grep`),
and Git. Linux configure uses pkg-config and CMake; macOS configure does not
require pkg-config.

### Required Libraries

Linux uses the listed system libraries; other targets may use system frameworks or bundled libraries.

#### Graphics and UI Libraries

| Library | Purpose | Linux development package examples |
|---------|---------|------------------------------------|
| **FreeType** | Font rendering | `libfreetype6-dev` / `freetype-devel` |
| **Fontconfig** | Font configuration | `libfontconfig1-dev` / `fontconfig-devel` |
| **OpenGL** | 3D graphics | `libgl1-mesa-dev` / `mesa-libGL-devel` |
| **X11** | Window system | `libx11-dev` / `libX11-devel` |
| **Xext** | X11 extensions | `libxext-dev` / `libXext-devel` |

#### Audio Libraries

| Library | Linux configuration | Purpose | Package names when enabled |
|---------|--------------------|---------|----------------------------|
| **PulseAudio** | Enabled by default | Audio output unless `--disable-libpulse` | `libpulse-dev` / `pulseaudio-libs-devel` |

#### System Libraries

| Library | Purpose | Linux configuration | Package examples |
|---------|---------|---------------------|------------------|
| **SQLite** | Database | System library | `libsqlite3-dev` / `sqlite-devel` |
| **OpenSSL** | Cryptography/TLS | System library by default | `libssl-dev` / `openssl-devel` |
| **zlib** | Compression | Used by the build | `zlib1g-dev` / `zlib-devel` |
| **pthread** | Threading | POSIX threads | Included with libc |

### Linux Configure Checks

The Linux configure script probes system libraries by pkg-config module:

| Feature | Module |
|---------|--------|
| SQLite | `sqlite3` |
| FreeType | `freetype2` |
| Fontconfig | `fontconfig` |
| X11 | `x11` |
| X extensions | `xext` |
| PulseAudio | `libpulse` |
| Avahi discovery | `avahi-client` |
| Screensaver control | `xscrnsaver` |
| X video mode switching | `xxf86vm` |
| VDPAU | `vdpau` |

CMake separately builds bundled `libsmb2`.

### Components Built from the Source Tree

| Component | Source path | Build behavior |
|-----------|-------------|----------------|
| FFmpeg | `ext/libav` | Bundled version 4.4 |
| SMB2 | `ext/libsmb2` | Built with CMake on Linux |
| RTMP | `ext/rtmpdump` | Bundled protocol implementation |
| DVD | `ext/dvd` | Bundled reading/navigation source |
| PolarSSL | `ext/polarssl-1.3` | Used on macOS, Android, PS3, and Raspberry Pi |
| FreeType | platform-specific | Linux uses system FreeType; macOS builds 2.4.9 |

Configure initializes the submodules it needs (FFmpeg, libsmb2, RTMP); the DVD
sources are part of the repository.
Separate system copies of these bundled components are not needed by the
default builds; configure selects host or bundled dependencies per target.

### Optional Libraries

On Linux, Avahi, VDPAU, libXss, libXxf86vm and Fontconfig are enabled by
default. If a library is missing, configure stops; install it or pass the
matching `--disable-…` option (`--disable-avahi`, `--disable-vdpau`,
`--disable-libxss`, `--disable-libxxf86vm`, or `--disable-libfontconfig`).

#### Enhanced Features

| Feature | Configure behavior | Details |
|---------|--------------------|---------|
| **WebKit** | Web popup: on by default on macOS and PS3, off on Linux | Uses the platform's WebKit on macOS |
| **Avahi** | Enabled by default on Linux | `--disable-avahi` |
| **LIRC** | Enabled by default; no client library needed | Movian reads the `lircd` socket |
| **ALSA** | Optional; `--enable-libasound` replaces PulseAudio | `libasound2-dev` / `alsa-lib-devel` |
| **librtmp** | Bundled in `ext/rtmpdump` | No system package needed |

#### Video Acceleration and Display

| Feature | Configure behavior | Details |
|---------|--------------------|---------|
| **VDPAU** | Enabled by default on Linux | `--disable-vdpau` |
| **libXss** | Enabled by default on Linux | `--disable-libxss` |
| **libXxf86vm** | Enabled by default on Linux | `--disable-libxxf86vm` |

### Build-Time Tools

| Tool | Purpose | Required | Package Names |
|------|---------|----------|---------------|
| **yasm** | Assembler | Not used on x86 Linux; used by macOS build | `yasm` |
| **ccache** | Compiler cache | Optional | `ccache` |
| **distcc** | Distributed compilation | Optional | `distcc` |

## Platform-Specific Requirements

### Build Inputs by Target

| Target | Host-side inputs |
|--------|------------------|
| Linux | GCC/Clang, GNU Make, pkg-config, CMake, and the Linux system packages below |
| macOS | Xcode/Command Line Tools and yasm; configure fetches bundled FreeType |
| Android | NDK with GCC 4.9, SDK platform 26, build-tools 27.0.3, and JDK 8 |
| Raspberry Pi | 32-bit ARM cross-toolchain and a sysroot with Broadcom VideoCore libraries |
| PlayStation 3 | PSL1GHT toolchain |
| iOS / tvOS | Xcode project and platform SDK |

### Linux

#### Debian/Ubuntu

```bash
sudo apt-get install -y git build-essential pkg-config cmake curl \
    libsqlite3-dev libfreetype6-dev libfontconfig1-dev libx11-dev libxext-dev \
    libgl1-mesa-dev libpulse-dev libssl-dev libavahi-client-dev libxss-dev \
    libxxf86vm-dev libvdpau-dev
```

This list covers Linux configure's default system-library checks and the
CMake-built `libsmb2` dependency.

**Build storage depends on:**

- The checked-out source and initialized submodules
- The selected platform and target architecture
- Generated executables and optional distribution packages
- Submodule sources included in the checkout
- Any external toolchain, sysroot, or SDK installed for cross-builds
- Separate target builds can create additional output directories and distribution packages

#### Fedora/CentOS/RHEL

```bash
sudo dnf install -y git gcc gcc-c++ make pkgconf-pkg-config cmake curl \
    sqlite-devel freetype-devel fontconfig-devel libX11-devel libXext-devel \
    mesa-libGL-devel pulseaudio-libs-devel openssl-devel avahi-devel \
    libXScrnSaver-devel libXxf86vm-devel libvdpau-devel
```

CentOS 7 uses `yum` with the same package list. This set includes compiler and
build tools, graphics, audio, TLS, service discovery, screensaver, and VDPAU
development packages.

#### Arch Linux

```bash
sudo pacman -S --needed git base-devel cmake curl sqlite freetype2 fontconfig \
    libx11 libxext mesa libpulse openssl avahi libxss libxxf86vm libvdpau
```

The Arch package set provides the same Linux configure dependencies as the
Debian and Fedora lists above.

### macOS

`configure.osx` uses Xcode or the Command Line Tools. Its compiler flags set
`-mmacosx-version-min=10.8`; this is not a declaration of a supported host
macOS version.

**Required Tools:**

- Xcode or Xcode Command Line Tools
- Homebrew only if installing yasm

**Xcode Installation:**
```bash
# Install Xcode Command Line Tools
xcode-select --install

# Or install full Xcode from App Store
# Then accept license
sudo xcodebuild -license accept
```

**Build Dependency:**
```bash
brew install yasm
```

The build uses bundled PolarSSL, FFmpeg and librtmp; configure downloads and
builds FreeType 2.4.9. System OpenSSL is only needed when `--enable-openssl`
is passed.

**Build storage depends on:**

- The installed Xcode version and SDKs
- The selected target and generated `build.osx` output
- `make dist` output under `build.osx/dist` and the ZIP archive
- An optional DMG created from the distribution app

### Windows

There is no native Windows build of Movian. On Windows use Movian Go or WSL2, see [Windows](windows.md).

### Android

**Minimum Version:** Android 4.1 (API 16); target SDK 26

**Build Requirements:**

- Android NDK r17 or older with the GCC 4.9 toolchain
- Android SDK platform `android-26`, build-tools `27.0.3`
- Java JDK 8 with `JAVA_HOME` set
- Linux or macOS host system

**NDK and SDK paths:**
```bash
export ANDROID_HOME=/path/to/android-sdk
export NDK=/path/to/android-ndk
./configure.android --kind=api16_armv7 --ndk="$NDK"
```

Build kinds are `api16_armv7` and `api16_x86`; configure targets API 26.
Storage use depends on installed SDK components and build outputs, including
the selected API platform, build-tools package, and NDK toolchain. The ARMv7
and x86 build kinds can produce separate outputs.

### Raspberry Pi

Movian for Raspberry Pi is cross-compiled as 32-bit ARM against Broadcom
VideoCore libraries in the sysroot. This configure script has no 64-bit build.

```bash
./configure.rpi \
    --toolchain=/path/to/bin/arm-linux-gnueabihf- \
    --sysroot=/path/to/sysroot
make -j$(nproc) squashfs
```
The SquashFS output is produced by the project make target after configuration.

## Runtime Requirements

### System Resources

Playback load depends on the media codec, resolution, selected decoder, and
available hardware acceleration. The project defines no universal CPU or RAM
threshold for playback.

**Codec Support:**

- Decoding uses bundled FFmpeg 4.4 from `ext/libav`.
- Available codecs and hardware decoders depend on the target build.
- Linux VDPAU support is enabled by default when its development library is present.
- Audio decoding is provided by the bundled FFmpeg build.

### Network Requirements

**For Streaming:**

- Protocols: HTTP, HTTPS, HLS, RTMP, SMB, FTP, BitTorrent.
- Buffering depends on the stream bitrate, server behavior, and network conditions.
- The project does not impose a minimum network bandwidth or latency.
- Plugin providers may need internet access and DNS resolution.

**For Plugin Functionality:**

- Internet connection for content providers
- DNS resolution
- Firewall: Allow outbound HTTP/HTTPS

### Display Requirements

| Target | Rendering path |
|--------|----------------|
| Linux | GLW with OpenGL shader support |
| macOS | Xcode application and platform graphics frameworks |
| Android | OpenGL ES through the Android project |
| iOS / tvOS | OpenGL ES through the Xcode project |

Display connectors and supported resolutions depend on the device and operating system; no single connector or resolution is required across platforms.

## Dependency Version Matrix

### Source-Defined Platform Settings

| Component | Source setting |
|-----------|----------------|
| Linux C language | `gnu99` |
| Linux system discovery | pkg-config modules listed above |
| Bundled FFmpeg | Version 4.4 in `ext/libav` |
| Android NDK | GCC 4.9 toolchain; r17 or older |
| Android SDK | API 16 minimum; API 26 target; build-tools 27.0.3 |
| iOS / tvOS | Deployment targets 8.3 / 9.0 |
| macOS | Compiler flag `-mmacosx-version-min=10.8` |

### Known Incompatibilities

- An Android NDK without the GCC 4.9 toolchain does not match `configure.android`.
- Linux configure enables several system features by default and stops if their libraries are missing.
- `configure.osx` accepts `--arch` but ignores it; the output follows the host compiler.
- Static linking is not a supported configure option.
- The web popup is on by default on macOS and PS3; the Linux configure script does not set it up.

## Verification Commands

### Check Installed Versions

```bash
# Compiler versions
gcc --version
g++ --version
clang --version

# Library versions (pkg-config)
pkg-config --modversion freetype2
pkg-config --modversion fontconfig
pkg-config --modversion sqlite3
pkg-config --modversion openssl

# OpenGL version
glxinfo | grep "OpenGL version"

# System information
uname -a
lsb_release -a  # Linux only
sw_vers         # macOS only
```

### Test Build Environment

```bash
# Test C compiler
echo 'int main() { return 0; }' | gcc -x c - -o /tmp/test && echo "C compiler OK"

# Test C++ compiler
echo 'int main() { return 0; }' | g++ -x c++ - -o /tmp/test && echo "C++ compiler OK"

# Test pkg-config
pkg-config --exists freetype2 && echo "FreeType found"
pkg-config --exists fontconfig && echo "Fontconfig found"
pkg-config --exists sqlite3 && echo "SQLite found"

# Test OpenGL
pkg-config --exists gl && echo "OpenGL found"
```

## Troubleshooting

### Common Dependency Issues

#### Missing pkg-config Files

**Problem:** `Package 'xxx' not found`

**Solution:**
```bash
# Debian/Ubuntu
sudo apt-get install pkg-config
export PKG_CONFIG_PATH=/usr/lib/pkgconfig:/usr/local/lib/pkgconfig

# Fedora
sudo dnf install pkgconf-pkg-config
```

#### Library Version Conflicts

**Problem:** pkg-config selects a different FreeType installation than intended

**Solution:**
```bash
# Check the selected version
pkg-config --modversion freetype2

# Point pkg-config at the desired installation
PKG_CONFIG_PATH=/opt/freetype/lib/pkgconfig ./configure
```

#### Compiler Does Not Support gnu99

**Problem:** The selected compiler rejects GNU C99 language mode.

**Solution:** Use GCC or Clang with `gnu99` support; the Linux Makefile selects that language mode.

#### OpenGL Not Found

**Problem:** No OpenGL development files

**Solution:**
```bash
# Debian/Ubuntu
sudo apt-get install -y libgl1-mesa-dev

# Fedora
sudo dnf install -y mesa-libGL-devel

# Verify
pkg-config --modversion gl
```

### Platform-Specific Issues

#### macOS: Xcode License Not Accepted

```bash
sudo xcodebuild -license accept
```

#### macOS: OpenSSL Not Found

OpenSSL headers are not needed: `configure.osx` uses bundled PolarSSL.
If `--enable-openssl` is passed, install OpenSSL under
`/usr/local/opt/openssl`, the path used by `configure.osx`.

#### Linux: Missing X11 Development Files

```bash
# Debian/Ubuntu
sudo apt-get install -y libx11-dev libxext-dev

# Fedora
sudo dnf install -y libX11-devel libXext-devel
```

## Next Steps

After verifying all requirements are met:

1. **[Linux Installation Guide](linux.md)** - Build on Linux
2. **[macOS Installation Guide](macos.md)** - Build on macOS
3. **[Windows Guide](windows.md)** - Run Movian Go on Windows; use WSL2 for Linux source builds
4. **[Cross-Platform Guide](cross-platform.md)** - Android, Raspberry Pi, etc.
5. **[Troubleshooting Guide](troubleshooting.md)** - Common build issues

## See Also

- [Build System Overview](build-system.md) - Understanding Movian's build system
- [Development Setup](../guides/development-setup.md) - IDE configuration
- [Contributing Guide](../CONTRIBUTING.md) - Contributing to Movian
- [FAQ](../reference/faq.md) - Frequently asked questions

---

**Checked against:** Buksa/movian `movian6` 08cbfc5fd source.
