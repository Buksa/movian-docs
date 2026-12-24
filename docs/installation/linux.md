# Linux Installation Guide

This guide covers building Movian from source on Linux distributions.

## Quick Installation (Ubuntu/Debian)

For Ubuntu and Debian:

```bash
# 1. Install dependencies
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

# 2. Clone and build
git clone -b movian6 https://github.com/Buksa/movian.git
cd movian
./configure
make -j$(nproc)

# 3. Run from the source directory
./build.linux/movian
```

## Distribution-Specific Instructions

### Ubuntu/Debian

#### Ubuntu 20.04 LTS (Focal Fossa)
```bash
sudo apt-get update
# Install build tools and development headers used by configure.linux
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

#### Ubuntu 18.04 LTS (Bionic Beaver)
```bash
sudo apt-get update
# Install build tools and development headers used by configure.linux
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

#### Debian 11 (Bullseye)
```bash
sudo apt-get update
# Install build tools and development headers used by configure.linux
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

### Fedora/CentOS/RHEL

#### Fedora 34+
```bash
# Install build tools and development headers used by configure.linux
sudo dnf install -y git gcc gcc-c++ make \
    pkgconf-pkg-config cmake curl \
    sqlite-devel freetype-devel \
    fontconfig-devel libX11-devel \
    libXext-devel mesa-libGL-devel \
    pulseaudio-libs-devel openssl-devel \
    avahi-devel libXScrnSaver-devel \
    libXxf86vm-devel libvdpau-devel
```

#### CentOS 8/RHEL 8
```bash
# Install build tools and development headers used by configure.linux
sudo dnf install -y git gcc gcc-c++ make \
    pkgconf-pkg-config cmake curl \
    sqlite-devel freetype-devel \
    fontconfig-devel libX11-devel \
    libXext-devel mesa-libGL-devel \
    pulseaudio-libs-devel openssl-devel \
    avahi-devel libXScrnSaver-devel \
    libXxf86vm-devel libvdpau-devel
```

#### CentOS 7/RHEL 7
```bash
# Install build tools and development headers used by configure.linux
sudo yum install -y git gcc gcc-c++ make \
    pkgconf-pkg-config cmake curl \
    sqlite-devel freetype-devel \
    fontconfig-devel libX11-devel \
    libXext-devel mesa-libGL-devel \
    pulseaudio-libs-devel openssl-devel \
    avahi-devel libXScrnSaver-devel \
    libXxf86vm-devel libvdpau-devel
```

### Arch Linux

```bash
# Install build tools and development headers used by configure.linux
sudo pacman -S --needed git base-devel \
    cmake curl sqlite freetype2 \
    fontconfig libx11 libxext \
    mesa libpulse openssl \
    avahi libxss libxxf86vm \
    libvdpau

# Clone and build
git clone -b movian6 https://github.com/Buksa/movian.git
cd movian
./configure
make -j$(nproc)

# Run from the source directory
./build.linux/movian
```

### openSUSE

#### openSUSE Leap 15.x
```bash
sudo zypper refresh
# Install build tools and development headers used by configure.linux
sudo zypper install -y git gcc gcc-c++ make \
    pkg-config cmake curl \
    sqlite3-devel freetype2-devel \
    fontconfig-devel libX11-devel \
    libXext-devel Mesa-libGL-devel \
    libpulse-devel libopenssl-devel \
    libavahi-devel libXss-devel \
    libXxf86vm-devel libvdpau-devel
```

#### openSUSE Tumbleweed
```bash
sudo zypper refresh
# Install build tools and development headers used by configure.linux
sudo zypper install -y git gcc gcc-c++ make \
    pkg-config cmake curl \
    sqlite3-devel freetype2-devel \
    fontconfig-devel libX11-devel \
    libXext-devel Mesa-libGL-devel \
    libpulse-devel libopenssl-devel \
    libavahi-devel libXss-devel \
    libXxf86vm-devel libvdpau-devel
```

## Build Process

### 1. Clone Repository

```bash
git clone -b movian6 https://github.com/Buksa/movian.git
cd movian
```

### 2. Configure Build

#### Basic Configuration
```bash
./configure
```

#### Configuration Options
```bash
# Release build (optimized)
./configure --release

# Debug build with symbols
./configure --optlevel=g --enable-bughunt

# Disable optional features
./configure --disable-webkit --disable-vdpau

# Custom data prefix (not an install destination)
./configure --prefix=/opt/movian

# Specify compiler
./configure --cc=gcc-9 --cxx=g++-9
```

### 3. Compile

```bash
# Use all CPU cores
make -j$(nproc)

# Or specify number of jobs
make -j4

# Verbose output for debugging
make V=1
```
### Debug Build Configuration

The repository provides a Linux debug configuration script. It also requires
the GMP and GnuTLS development packages (`libgmp-dev` and `libgnutls28-dev`).

```bash
./support/configure-linux-debug.sh
make BUILD=debug -j$(nproc)
```

For SteamOS, see the source tree's `support/flatpak/README.md`.

### 4. Run

```bash
# Run from the source directory; there is no make install target
./build.linux/movian
```

## Configuration Options

### Common Configure Flags

| Flag | Description | Default |
|------|-------------|---------|
| `--release` | Optimized release build | `-O2` with `DEBUG` defined |
| `--prefix=PATH` | Set the data path prefix | `/usr/local` |
| `--enable-webpopup` | Web popup; the Linux configure script does not set up WebKit, so do not use it on Linux | Disabled |
| `--disable-vdpau` | Disable VDPAU video acceleration | Enabled |
| `--disable-libpulse` | Disable PulseAudio support | Enabled |
| `--enable-bughunt` | Enable debugging features | Disabled |

### Advanced Options

```bash
# Cross-compilation
./configure --arch=arm --cpu=cortex-a7

# There is no static-link option
make "$PWD/build.linux/movian.bundle"   # resources built in

# Custom library paths
./configure --extra-cflags="-I/opt/include" --extra-ldflags="-L/opt/lib"

# AddressSanitizer
./configure --sanitize=address --extra-cflags=-fno-omit-frame-pointer
```

## Troubleshooting

### Common Build Issues

#### Missing Dependencies
```bash
# Error: Package 'freetype2' not found
sudo apt-get install libfreetype6-dev

# Error: Package 'fontconfig' not found
sudo apt-get install libfontconfig1-dev

# Error: GL/gl.h: No such file or directory
sudo apt-get install libgl1-mesa-dev

# Error: X11/Xlib.h: No such file or directory
sudo apt-get install libx11-dev libxext-dev
```

#### Compiler Issues
```bash
# Error: C99 support required
# Use newer GCC version
sudo apt-get install gcc-8 g++-8
./configure --cc=gcc-8 --cxx=g++-8

# Error: undefined reference to symbol 'pthread_create'
# Add pthread linking
./configure --extra-ldflags="-lpthread"
```

#### Library Version Issues
```bash
# Error: webkit/webkit.h: No such file or directory
# Configure again without --enable-webpopup

# Error: OpenSSL version incompatible
# Use the bundled PolarSSL instead of system OpenSSL
./configure --enable-polarssl
```

### Runtime Issues

#### Missing Libraries
```bash
# Check library dependencies
ldd build.linux/movian

# Identify missing shared libraries, then install the package that provides one
ldd build.linux/movian | grep 'not found'

# Error: libpulse.so.0: cannot open shared object file
sudo apt-get install libpulse0
```

#### Permission Issues
```bash
# Error: Permission denied accessing audio device
sudo usermod -a -G audio $USER
# Log out and back in

# Error: Permission denied accessing video device
sudo usermod -a -G video $USER
```

#### Display Issues
```bash
# Error: Cannot connect to X server
# Run Movian from a graphical session with a working X11 display

# Error: GLX extension not available
# Install proper graphics drivers
sudo apt-get install mesa-utils
glxinfo | grep "direct rendering"
```

## Development Environment Setup

### IDE Configuration

#### Visual Studio Code
```bash
# Install C/C++ extension
code --install-extension ms-vscode.cpptools

# Create .vscode/c_cpp_properties.json
mkdir -p .vscode
cat > .vscode/c_cpp_properties.json << 'EOF'
{
    "configurations": [
        {
            "name": "Linux",
            "includePath": [
                "${workspaceFolder}/**",
                "/usr/include/**"
            ],
            "defines": [],
            "compilerPath": "/usr/bin/gcc",
            "cStandard": "gnu99",
            "cppStandard": "c++11",
            "intelliSenseMode": "linux-gcc-x64"
        }
    ],
    "version": 4
}
EOF
```

#### CLion
1. Open project as "Makefile Application"
2. Set build directory to `build.linux`
3. Configure toolchain in File → Settings → Build → Toolchains

### Debugging Setup

#### GDB Configuration
```bash
# Build with debug symbols
./configure --optlevel=g --enable-bughunt
make -j$(nproc)

# Run with GDB
gdb ./build.linux/movian
(gdb) run
(gdb) bt  # backtrace on crash
```

#### Valgrind Memory Debugging
```bash
# Install Valgrind
sudo apt-get install valgrind

# Run with memory checking
valgrind --leak-check=full --show-leak-kinds=all ./build.linux/movian
```

#### AddressSanitizer
```bash
# Build with AddressSanitizer and retain frame pointers
./configure --sanitize=address --extra-cflags=-fno-omit-frame-pointer
make -j$(nproc)

# Run normally - crashes will show detailed info
./build.linux/movian
```

## Performance Optimization

### Build Optimizations

```bash
# Configure release optimization
./configure --release

# Build with the compiler's standard optimization settings
make -j$(nproc)

# Native CPU optimization
./configure --extra-cflags=-march=native
```

### Runtime Optimizations

```bash
# Set CPU governor to performance
echo performance | sudo tee /sys/devices/system/cpu/cpu*/cpufreq/scaling_governor

# Run at a higher priority (requires root)
sudo nice -n -10 sudo -u "$USER" ./build.linux/movian

# Use dedicated GPU (NVIDIA Optimus)
__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia ./build.linux/movian
```

## System Integration

Before creating a desktop entry for a system-wide path, build the bundled
executable and copy it into place:

```bash
make "$PWD/build.linux/movian.bundle"
sudo cp build.linux/movian.bundle /usr/local/bin/movian
```

### Desktop Integration

#### Create Desktop Entry
```bash
# Create desktop file
mkdir -p ~/.local/share/applications
cat > ~/.local/share/applications/movian.desktop << 'EOF'
[Desktop Entry]
Name=Movian
Comment=Media Player
Exec=/usr/local/bin/movian
Icon=movian
Terminal=false
Type=Application
Categories=AudioVideo;Player;
MimeType=video/x-msvideo;video/mp4;video/x-matroska;
EOF

# Update desktop database
update-desktop-database ~/.local/share/applications
```

#### File Associations
```bash
# Associate vi[glw](../reference/glossary.md#glw-opengl-widget) files with Movian
xdg-mime default movian.desktop video/mp4
xdg-mime default movian.desktop video/x-matroska
xdg-mime default movian.desktop video/x-msvideo
```

### Service Installation

#### Starting with the Desktop Session

Movian is a graphical player and has no headless mode, so it is not run as a
system service. To start it with your desktop, use the desktop entry above.

## Next Steps

After successful installation:

1. **Test Installation**: Play a media file to verify everything works
2. **Explore Plugins**: Check out the [Plugin Development Guide](../plugins/getting-started.md)
3. **Customize UI**: Learn about [UI Theming](../ui/getting-started.md)
4. **Join Community**: Visit the [Movian Forum](https://movian.tv/forum) for support

---

**Source References:**

- `configure.linux` - Linux-specific build configuration
- `README.markdown` - Original build instructions
- `support/configure.inc` - Common configuration options

**Checked against:** Buksa/movian `movian6` 08cbfc5fd source; not built on these distributions.