# System Dependencies

This document describes the dependencies used by Movian builds and which ones must come from the host system.

## Overview

Some dependencies are bundled and built from the source tree; others are system libraries required by a platform's configure script.

- **Build Tools**: a compiler and GNU Make; Linux configure also uses pkg-config and CMake for bundled libsmb2
- **Media**: bundled FFmpeg/libav, plus platform-specific audio and graphics interfaces
- **Graphics**: OpenGL or OpenGL ES and platform UI frameworks
- **TLS**: system OpenSSL on Linux; bundled PolarSSL on several other targets
- **Database**: system SQLite on Linux; internal SQLite on macOS, Android, PS3, Raspberry Pi, and iOS

## Common Dependencies (All Platforms)

### Build Essentials

**GCC or Clang Compiler**

- **Purpose**: C compilation
- **Required**: Yes; the compiler is selected by the platform configure script

**GNU Make**

- **Purpose**: Build automation
- **Required**: Yes

**pkg-config**

- **Purpose**: Linux configure scripts use pkg-config to locate system libraries
- **Required**: On Linux; not required by configure.osx

### Core Libraries

**FFmpeg**

- **Version**: bundled FFmpeg 4.4 in `ext/libav`
- **Purpose**: Media decoding, encoding, and format handling
- **Required**: Yes; configure builds the bundled source statically
- **System package**: Do not install FFmpeg from the distribution

**SQLite**

- **Purpose**: Local database storage; Linux uses system SQLite, while macOS and Android configure internal SQLite
- **Required**: Yes

**OpenSSL**

- **Purpose**: TLS support
- **Required**: Linux configure uses system OpenSSL by default; macOS, Android, PS3, and Raspberry Pi use bundled PolarSSL. GnuTLS is not the default TLS backend.

**zlib**

- **Purpose**: Compression support
- **Required**: Used by the build; the source scripts do not set a minimum version

**bzip2**

- **Purpose**: Additional compression support
- **Build source**: Configure downloads and builds it for cross targets; it is not needed as a Linux system package

**FreeType**

- **Purpose**: Font rendering
- **Build source**: Linux uses the system library; macOS downloads and builds FreeType 2.4.9

## Linux Dependencies

### Debian/Ubuntu

```bash
# Build tools and system-library headers used by configure.linux
sudo apt-get install -y \
    git \
    build-essential \
    pkg-config \
    cmake \
    curl \
    libsqlite3-dev \
    libfreetype6-dev \
    libfontconfig1-dev \
    libx11-dev \
    libxext-dev \
    libgl1-mesa-dev \
    libpulse-dev \
    libssl-dev \
    libavahi-client-dev \
    libxss-dev \
    libxxf86vm-dev \
    libvdpau-dev
```

`configure.linux` probes these system libraries through pkg-config; its source
does not specify a minimum Ubuntu or Debian release.

### Fedora/RHEL/CentOS

```bash
# Build tools and system-library headers used by configure.linux
sudo dnf install -y \
    git \
    gcc \
    gcc-c++ \
    make \
    pkgconf-pkg-config \
    cmake \
    curl \
    sqlite-devel \
    freetype-devel \
    fontconfig-devel \
    libX11-devel \
    libXext-devel \
    mesa-libGL-devel \
    pulseaudio-libs-devel \
    openssl-devel \
    avahi-devel \
    libXScrnSaver-devel \
    libXxf86vm-devel \
    libvdpau-devel
```

CentOS 7 uses `yum` in place of `dnf` with the same package list.
The source scripts do not specify minimum Fedora, RHEL or CentOS releases.

### Arch Linux

```bash
# Build tools and system-library headers used by configure.linux
sudo pacman -S --needed \
    git \
    base-devel \
    cmake \
    curl \
    sqlite \
    freetype2 \
    fontconfig \
    libx11 \
    libxext \
    mesa \
    libpulse \
    openssl \
    avahi \
    libxss \
    libxxf86vm \
    libvdpau
```

Linux configure probes system packages with pkg-config. The module names show
what each group in the package lists above supplies:

| Configure check | pkg-config module |
|-----------------|-------------------|
| SQLite | `sqlite3` |
| FreeType | `freetype2` |
| Fontconfig | `fontconfig` |
| X11 | `x11` |
| X extensions | `xext` |
| PulseAudio | `libpulse` |
| Screen saver control | `xscrnsaver` |
| X video mode control | `xxf86vm` |
| Service discovery | `avahi-client` |
| VDPAU | `vdpau` |

Linux also builds bundled `libsmb2` with CMake.

## macOS Dependencies

### Using Homebrew

```bash
# Install Homebrew if not already installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Xcode Command Line Tools
xcode-select --install

# Install the assembler used by the build
brew install yasm
```

`configure.osx` uses bundled PolarSSL by default, builds FFmpeg and librtmp
from the source tree, and downloads FreeType 2.4.9 (requiring curl and network
access). Its compiler flags set `-mmacosx-version-min=10.8`; Xcode provides the
compiler and Apple frameworks.

### Using MacPorts

```bash
# Install the assembler used by the build
sudo port install yasm
```

The same bundled-library and TLS behavior applies when using MacPorts.

## Windows Dependencies

There is no native Windows build of Movian. On Windows use Movian Go or WSL2, see [Windows](windows.md).

## Platform-Specific Dependencies

### Android

**Android NDK**

- **Version**: r17 or older, with the GCC 4.9 toolchain
- **Purpose**: Native code compilation for Android
- **Required**: Yes

**Android SDK**

- **Version**: platform `android-26` and build-tools `27.0.3`
- **Purpose**: Android application packaging; the app supports API 16+
- **Required**: Yes

`configure.android` supports the `api16_armv7` and `api16_x86` build kinds.
Set `ANDROID_HOME` or pass the SDK path with `--sdk=`.

**Java Development Kit (JDK)**

- **Version**: JDK 8 exactly, with `JAVA_HOME` set
- **Purpose**: Android build tools
- **Required**: Yes

```bash
# Install Android SDK and NDK via Android Studio
# Or download standalone tools from developer.android.com

# Set environment variables
export ANDROID_HOME=/path/to/android-sdk
export NDK=/path/to/android-ndk
```

### iOS

**Xcode**

- **Purpose**: iOS and tvOS project compilation
- **Required**: Yes

**iOS SDK**

- **Deployment target**: iOS 8.3 in the Xcode project
- **Purpose**: iOS framework headers and libraries
- **Required**: Yes

**CocoaPods**

- Not used by the project: there is no Podfile

`ios/Movian.xcodeproj` builds the app; `ios/build_libav.sh` builds libav from
`ext/libav` for the selected architecture, and FreeType is an Xcode subproject.
No package manager is used for these libraries.

### Raspberry Pi

Movian uses a 32-bit ARM cross-toolchain. `configure.rpi` takes the compiler
prefix and an optional sysroot; the VideoCore libraries (`vchostif`,
`openmaxil`, `bcm_host`, and GLES/EGL) come from that sysroot.

```bash
./configure.rpi --toolchain=/path/to/bin/arm-linux-gnueabihf- \
    --sysroot=/path/to/sysroot
make -j$(nproc) squashfs
```

## Optional Dependencies

### DVD Playback Support

DVD navigation and reading sources are bundled under `ext/dvd`; no distribution
`libdvdread` or `libdvdnav` development package is required.

### Advanced Audio Support

**PulseAudio**

- **Purpose**: Linux audio output; enabled by default
- **Installation**: `apt-get install libpulse-dev` (Debian/Ubuntu)

**ALSA**

- **Purpose**: Optional direct Linux audio output; `--enable-libasound` replaces PulseAudio
- **Installation**: `apt-get install libasound2-dev` (Debian/Ubuntu)

### Network Protocol Support

**librtmp**

- **Purpose**: RTMP streaming protocol support
- **Build source**: bundled in `ext/rtmpdump`

**libsmb2**

- **Purpose**: SMB/CIFS network share access
- **Build source**: bundled in `ext/libsmb2`; Linux configure uses CMake to build it

### Subtitle Support

Movian renders subtitles in its own `src/subtitles/` code; libass is not used.
No distribution libass package is required.

## Dependency Verification

### Checking Installed Versions

```bash
# Check GCC version
gcc --version

# Check pkg-config
pkg-config --version

# The FFmpeg source is bundled; restore it if ext/libav is empty
git submodule update --init ext/libav

# Check SQLite
sqlite3 --version

# Check system OpenSSL on Linux
openssl version
```

### Verifying Build Environment

```bash
# List configure options
./configure --help

# Configure checks the dependencies for this platform
./configure

# Inspect the generated Linux configuration
cat build.linux/config.mak
```

## Troubleshooting

### Common Issues

**Missing pkg-config Files**

If pkg-config cannot find libraries:
```bash
# Check PKG_CONFIG_PATH
echo $PKG_CONFIG_PATH

# Add the directory containing pkg-config files for a system dependency
export PKG_CONFIG_PATH=/usr/local/lib/pkgconfig:$PKG_CONFIG_PATH
```

**Bundled FFmpeg Source Missing**

Movian builds FFmpeg from `ext/libav`. If that submodule is empty, initialize
the source with `git submodule update --init ext/libav`.

**OpenGL Not Found (Linux)**

If OpenGL headers are missing:
```bash
# Install the OpenGL development files used by configure.linux
sudo apt-get install libgl1-mesa-dev
```

**Library Conflicts**

If multiple versions of libraries are installed:
```bash
# Point pkg-config at a custom SQLite installation
PKG_CONFIG_PATH=/opt/sqlite/lib/pkgconfig ./configure
```

## Dependency Matrix

| Dependency | Linux | macOS | Android | iOS | Required |
|------------|-------|-------|---------|-----|----------|
| GCC/Clang | ✓ | ✓ | ✓ | ✓ | Yes |
| GNU Make | ✓ | ✓ | ✓ | ✓ | Yes |
| pkg-config | ✓ | — | — | — | Linux only |
| FFmpeg | bundled | bundled | bundled | bundled | Yes |
| SQLite | system | internal | internal | internal | Yes |
| TLS backend | system OpenSSL | bundled PolarSSL | bundled PolarSSL | — | Platform-specific |
| OpenGL | ✓ | ✓ | OpenGL ES | OpenGL ES | Yes |
| X11 | ✓ | — | — | — | Linux only |
| PulseAudio | ✓ | — | — | — | Optional |
| ALSA | optional | — | — | — | Optional |
| libdvd | bundled | bundled | — | — | Optional |

## Version Compatibility

The source declares a few concrete platform/toolchain settings; it does not
declare general minimum compiler or system-library versions.

### Minimum Versions

- **C compiler**: GCC or Clang with `gnu99` support
- **Android**: NDK with GCC 4.9; API 16 minimum, API 26 target, build-tools 27.0.3
- **iOS**: deployment target 8.3
- **tvOS**: deployment target 9.0
- **macOS**: configure passes `-mmacosx-version-min=10.8`
- **FFmpeg**: bundled source is version 4.4

### Recommended Versions

Use the toolchain expected by the target's configure script or Xcode project.
No separate system FFmpeg, SQLite or TLS library version is required on targets
that build those dependencies from the source tree.

## Next Steps

After installing dependencies:

1. **Verify Installation**: Run dependency checks
2. **Configure Build**: See [Build System](build-system.md)
3. **Platform-Specific Setup**: See platform-specific guides:
    - [Linux Build Guide](linux.md)
    - [macOS Build Guide](macos.md)
    - [Windows Build Guide](windows.md)
    - [Cross-Platform Build Guide](cross-platform.md)

## See Also

- [Build System Documentation](build-system.md)
- [Installation Requirements](requirements.md)
- [Troubleshooting Guide](troubleshooting.md)
- [Development Setup](../guides/development-setup.md)
