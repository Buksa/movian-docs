# Movian Installation Guide

This directory contains installation instructions for building Movian from source or running it on supported platforms.

## Quick Platform Selection

| Platform | Guide |
|----------|-------|
| **Ubuntu/Debian** | [Linux Guide](linux.md) |
| **Fedora/CentOS** | [Linux Guide](linux.md) |
| **macOS** | [macOS Guide](macos.md) |
| **Windows** | [Windows Guide](windows.md) (Movian Go or WSL2) |
| **Steam Deck / Flatpak** | `support/flatpak/README.md` in the source tree |
| **Android** | [Cross-Platform Guide](cross-platform.md) |
| **Raspberry Pi** | [Cross-Platform Guide](cross-platform.md) |
| **PlayStation 3** | [Cross-Platform Guide](cross-platform.md) |

## Prerequisites

Before starting, ensure you have:

- **Git** - For cloning the repository
- **Build tools** - Platform-specific compilers and build systems
- **Dependencies** - Required libraries (see [System Requirements](requirements.md))
- **Disk space** - Space for the checkout and build outputs; FFmpeg and libsmb2 are built from source
- **Internet connection** - For downloading dependencies

For detailed system requirements and dependency information, see the **[System Requirements](requirements.md)** guide.

## Installation Overview

```mermaid
graph TB
    Start([Start Installation])
    
    subgraph "Platform Detection"
        Linux{Linux?}
        macOS{macOS?}
        Other{Other Platform?}
    end
    
    subgraph "Dependency Installation"
        LinuxDeps[Install Linux Dependencies]
        macOSDeps[Install macOS Dependencies]
        CrossDeps[Setup Cross-Compilation]
    end
    
    subgraph "Build Process"
        Clone[Clone Repository]
        Configure[Run Configure Script]
        Build[Compile Source Code]
        Run[Run from the source directory]
    end
    
    subgraph "Verification"
        Test[Test Installation]
        Troubleshoot[Troubleshoot Issues]
        Success([Installation Complete])
    end
    
    Start --> Linux
    Start --> macOS
    Start --> Other
    
    Linux --> LinuxDeps
    macOS --> macOSDeps
    Other --> CrossDeps
    
    LinuxDeps --> Clone
    macOSDeps --> Clone
    CrossDeps --> Clone
    
    Clone --> Configure
    Configure --> Build
    Build --> Run
    
    Run --> Test
    Test --> Success
    Test --> Troubleshoot
    Troubleshoot --> Configure
```

## Quick Start (Ubuntu/Debian)

For the impatient, here's a one-liner for Ubuntu/Debian systems:

```bash
# Install dependencies, clone and build
sudo apt-get update && \
sudo apt-get install -y git build-essential pkg-config cmake curl \
    libsqlite3-dev libfreetype6-dev libfontconfig1-dev libx11-dev libxext-dev \
    libgl1-mesa-dev libpulse-dev libssl-dev libavahi-client-dev libxss-dev \
    libxxf86vm-dev libvdpau-dev && \
git clone -b movian6 https://github.com/Buksa/movian.git && \
cd movian && \
./configure && \
make -j$(nproc)

# Run it from the source directory
./build.linux/movian
```

To create a self-contained executable from the repository root:

```bash
make "$PWD/build.linux/movian.bundle"
```

## Platform-Specific Guides

### [Linux Installation](linux.md)
Complete guide for Linux distributions including:

- Ubuntu/Debian package installation
- Fedora/CentOS/RHEL setup
- Arch Linux installation
- Generic Linux from source
- Development environment setup

### [macOS Installation](macos.md)
Comprehensive macOS build guide covering:

- Xcode and command line tools setup
- Homebrew dependency management
- Native compilation and app bundle creation
- Code signing and distribution

### [Windows](windows.md)
Run Movian with the Movian Go app; use WSL2 and the Linux guide when building the C version.

### [Cross-Platform Builds](cross-platform.md)
Advanced cross-compilation for:

- Android devices and Android TV
- Raspberry Pi and ARM boards
- PlayStation 3 homebrew
- iOS devices (experimental)

## Build System Documentation

For detailed information about Movian's build system:

- [System Requirements](requirements.md) - Hardware, software, and dependency requirements
- [Build System Overview](build-system.md) - Architecture and configuration
- [Troubleshooting Guide](troubleshooting.md) - Common issues and solutions

## Development Environment Setup

### Recommended IDEs

| IDE | Platform | Setup Guide |
|-----|----------|-------------|
| **Visual Studio Code** | Linux/macOS (or WSL2) | [VSCode Setup](../guides/development-setup.md#visual-studio-code) |
| **CLion** | All | [CLion Setup](../guides/development-setup.md#clion) |
| **Xcode** | macOS | [Xcode Setup](../guides/development-setup.md#xcode) |
| **Code::Blocks** | Linux | [Code::Blocks Setup](../guides/development-setup.md#codeblocks) |

### Debugging Tools

- **GDB** - GNU Debugger for Linux/macOS
- **LLDB** - LLVM Debugger for macOS/iOS
- **Valgrind** - Memory debugging on Linux
- **AddressSanitizer** - Memory error detection
- **Movian Debug Mode** - Built-in debugging features

## Common Issues

### Build Failures
- **Missing dependencies** → Check platform-specific dependency lists
- **Compiler errors** → Verify compiler version and flags
- **Linker errors** → Check library paths and versions

### Runtime Issues
- **Segmentation faults** → Build with debug symbols and use debugger
- **Missing libraries** → Check LD_LIBRARY_PATH or install missing packages
- **Permission errors** → Verify file permissions and user privileges

### Performance Issues
- **Slow startup** → Check plugin loading and disable unnecessary features
- **High CPU usage** → Profile with system tools and optimize build flags
- **Memory leaks** → Use Valgrind or AddressSanitizer for detection

## Getting Help

### Documentation
- [FAQ](../reference/faq.md) - Frequently asked questions
- [Troubleshooting](troubleshooting.md) - Detailed problem solving
- [API Reference](../reference/api-index.md) - Complete API documentation

### Community Support
- **GitHub Issues** - [Report bugs and request features](https://github.com/Buksa/movian/issues)

### Contributing
- [Contributing Guide](../CONTRIBUTING.md) - How to contribute to Movian
- [Development Workflow](../guides/development-setup.md) - Setting up for development
- [Plugin Development](../plugins/getting-started.md) - Creating plugins

---

**Next Steps:**

1. Choose your platform from the guides above
2. Follow the step-by-step instructions
3. Test your installation with a simple media file
4. Explore [plugin development](../plugins/getting-started.md) or [UI customization](../ui/getting-started.md)

**Need Help?** Check the [troubleshooting guide](troubleshooting.md) or report issues at [Buksa/movian](https://github.com/Buksa/movian/issues).