# macOS Installation Guide

This guide covers building Movian on macOS from source code and creating application bundles.

## Quick Installation

For macOS with Homebrew:

```bash
# 1. Install Xcode Command Line Tools
xcode-select --install

# 2. Install Homebrew (if not already installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 3. Install the assembler; OpenSSL is not needed by default
brew install yasm
# OpenSSL is not needed: bundled PolarSSL is used unless you pass --enable-openssl

# 4. Clone and build
git clone -b movian6 https://github.com/Buksa/movian.git
cd movian
./configure
make -j$(sysctl -n hw.ncpu)

# 5. Run
./build.osx/Movian.app/Contents/MacOS/movian
```

## Prerequisites

### Xcode and Command Line Tools

Movian requires Xcode or at least the Command Line Tools for compilation.

#### Option 1: Full Xcode (Recommended for development)
1. Install Xcode from the Mac App Store
2. Launch Xcode and accept the license agreement
3. Install additional components when prompted

#### Option 2: Command Line Tools Only (Minimal installation)
```bash
# Install Command Line Tools
xcode-select --install

# Verify installation
xcode-select -p
# Should output: /Applications/Xcode.app/Contents/Developer
# or: /Library/Developer/CommandLineTools
```

### Package Manager

Choose one of the following package managers:

#### Homebrew (Recommended)
```bash
# Install Homebrew
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Verify installation
brew --version
```

#### MacPorts (Alternative)
```bash
# Download and install from https://www.macports.org/install.php
# Then update ports tree
sudo port selfupdate
```

## Dependency Installation

### Using Homebrew

#### Essential Dependencies
```bash
brew install yasm
# OpenSSL is not needed: bundled PolarSSL is used unless you pass --enable-openssl
```

#### Optional Dependencies

None. FFmpeg and librtmp are git submodules built by configure; FreeType 2.4.9
is downloaded and built by configure, which needs `curl` and network access.

### Using MacPorts

```bash
# Essential dependency
sudo port install yasm
# OpenSSL is not needed: bundled PolarSSL is used unless you pass --enable-openssl
```

FFmpeg, librtmp and FreeType are built from the Movian source by configure;
installing separate MacPorts copies of those libraries is not needed.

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

#### Release Configuration
```bash
./configure --release
```

#### Advanced Configuration Options
```bash
# Use system OpenSSL on Intel Homebrew installations
./configure --enable-openssl

# For Apple Silicon Homebrew, add its paths when enabling system OpenSSL
./configure --enable-openssl \
           --extra-cflags=-I/opt/homebrew/opt/openssl/include \
           --extra-ldflags=-L/opt/homebrew/opt/openssl/lib

# Debug build
./configure --optlevel=g --enable-bughunt
```

### 3. Compile

```bash
# Use all CPU cores
make -j$(sysctl -n hw.ncpu)

# Or specify number of jobs
make -j4

# Verbose output for debugging
make V=1
```

### 4. Create Application Bundle

```bash
# Build the distributable app and ZIP archive
make -j$(sysctl -n hw.ncpu) dist

# Optional DMG; support/mkdmg uses SetFile from the Xcode tools
support/mkdmg build.osx/dist Movian support/Movian.app/Contents/Resources/hts.icns Movian.dmg
```

`make dist` creates `build.osx/dist/Movian.app` and `build.osx/Movian.zip`.

## Configuration Options

### macOS-Specific Configure Flags

| Flag | Description | Default |
|------|-------------|---------|
| `--release` | Release build (`NDEBUG`) | Debug build |
| `--arch=ARCH` | Accepted but ignored by `configure.osx` | — |
| `--macosx-sdk=PATH` | Accepted but unused | — |

### Common Configuration Examples

```bash
# configure.osx accepts --arch but ignores it; it targets the host compiler's architecture.
./configure

# The minimum macOS version is fixed at 10.8 in configure.osx (MACOSXSDK_CFLAGS).

# Disable Bonjour service discovery; WebKit is linked by configure.osx
./configure --disable-bonjour

# Static linking is unsupported; make dist embeds resources in the app bundle
make -j$(sysctl -n hw.ncpu) dist
```

## Platform-Specific Considerations

### Apple Silicon (M1/M2) Macs

#### Native ARM64 Build
```bash
# Install the build dependency from an ARM64 Homebrew installation
arch -arm64 brew install yasm

# configure.osx uses the host compiler's architecture; --arch is accepted but ignored.
arch -arm64 ./configure
arch -arm64 make -j$(sysctl -n hw.ncpu)
```

#### Rosetta 2 (x86_64 emulation)
```bash
# Install x86_64 Homebrew
arch -x86_64 /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install dependencies for x86_64
arch -x86_64 /usr/local/bin/brew install yasm

# Run the whole build under Rosetta
arch -x86_64 ./configure
arch -x86_64 make -j$(sysctl -n hw.ncpu)
```

### Intel Macs

#### Standard Build
```bash
# Install the build dependency
brew install yasm

# Configure for the host compiler
./configure
make -j$(sysctl -n hw.ncpu)
```

## Troubleshooting

### Common Build Issues

#### Xcode License Agreement
```bash
# Error: Xcode license agreement not accepted
sudo xcodebuild -license accept
```

#### Missing Command Line Tools
```bash
# Error: xcrun: error: invalid active developer path
xcode-select --install

# Reset developer directory if needed
sudo xcode-select --reset
```

#### OpenSSL Issues
```bash
# Error: openssl/ssl.h: No such file or directory
# Enable system OpenSSL and pass its Homebrew paths to configure
./configure --enable-openssl \
    --extra-cflags=-I/usr/local/opt/openssl/include \
    --extra-ldflags=-L/usr/local/opt/openssl/lib

# For Apple Silicon Homebrew
./configure --enable-openssl \
    --extra-cflags=-I/opt/homebrew/opt/openssl/include \
    --extra-ldflags=-L/opt/homebrew/opt/openssl/lib
```

#### YASM Not Found
```bash
# Error: yasm not found
brew install yasm

# Verify installation
which yasm
yasm --version
```

#### Architecture Mismatch
```bash
# Error: building for wrong architecture
# Check current architecture
uname -m

# configure.osx accepts --arch but ignores it; use the host compiler's architecture
./configure
```

### Runtime Issues

#### Library Loading Issues
```bash
# Check library dependencies
otool -L build.osx/Movian.app/Contents/MacOS/movian

# Error: dylib not found
# Fix library paths
install_name_tool -change old_path new_path binary
```

#### Code Signing Issues
```bash
# Error: App can't be opened because it is from an unidentified developer
# Remove quarantine from this app only
xattr -dr com.apple.quarantine /Applications/Movian.app

# Or sign the distributable application
codesign --force --deep --sign - build.osx/dist/Movian.app
```

#### Permission Issues
```bash
# Error: Permission denied accessing media files
# Grant Full Disk Access in System Preferences → Security & Privacy
```

## Development Environment Setup

### Xcode Project Setup

#### Create Xcode Project (Optional)
```bash
# Use the existing Makefile with Xcode
# File → New → Project → Other → External Build System
# Set build tool to: make
# Set arguments to: -j$(sysctl -n hw.ncpu)
```

### Visual Studio Code Setup

```bash
# Install C/C++ extension
code --install-extension ms-vscode.cpptools

# Create .vscode/c_cpp_properties.json
mkdir -p .vscode
cat > .vscode/c_cpp_properties.json << 'EOF'
{
    "configurations": [
        {
            "name": "Mac",
            "includePath": [
                "${workspaceFolder}/**",
                "/Applications/Xcode.app/Contents/Developer/Platforms/MacOSX.platform/Developer/SDKs/MacOSX.sdk/usr/include/**"
            ],
            "defines": [],
            "macFrameworkPath": [
                "/Applications/Xcode.app/Contents/Developer/Platforms/MacOSX.platform/Developer/SDKs/MacOSX.sdk/System/Library/Frameworks"
            ],
            "compilerPath": "/usr/bin/clang",
            "cStandard": "gnu99",
            "cppStandard": "c++11",
            "intelliSenseMode": "macos-clang-x64"
        }
    ],
    "version": 4
}
EOF
```

### Debugging Setup

#### LLDB Configuration
```bash
# Build with debug symbols
./configure --optlevel=g --enable-bughunt
make -j$(sysctl -n hw.ncpu)

# Run with LLDB
lldb ./build.osx/Movian.app/Contents/MacOS/movian
(lldb) run
(lldb) bt  # backtrace on crash
```

#### Instruments Profiling
```bash
# Profile with xctrace
xcrun xctrace record --template 'Time Profiler' --launch -- ./build.osx/Movian.app/Contents/MacOS/movian

# Memory debugging
xcrun xctrace record --template 'Leaks' --launch -- ./build.osx/Movian.app/Contents/MacOS/movian
```

## Application Bundle Structure

### Bundle Layout
```
Movian.app/
└── Contents/
    ├── Info.plist
    ├── MacOS/
    │   ├── movian          # launcher (trampoline) in the dist app
    │   └── movian.bin      # program with resources built in
    └── Resources/
        └── hts.icns
```

### Info.plist Configuration

The `Info.plist` file contains application metadata:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>English</string>
    <key>CFBundleExecutable</key>
    <string>movian</string>
    <key>CFBundleIconFile</key>
    <string>hts</string>
    <key>CFBundleIdentifier</key>
    <string>com.lonelycoder.showtime</string>
    <key>CFBundleName</key>
    <string>Movian</string>
    <key>CFBundleVersion</key>
    <string>1.0</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleSignature</key>
    <string>SHTI</string>
    <key>NSMainNibFile</key>
    <string>MainMenu</string>
    <key>NSPrincipalClass</key>
    <string>NSApplication</string>
</dict>
</plist>
```

## Distribution

### Creating DMG for Distribution

```bash
# Build the distributable app and ZIP archive
./configure --release
make -j$(sysctl -n hw.ncpu) dist

# Optional DMG, using the script from the source tree
support/mkdmg build.osx/dist Movian support/Movian.app/Contents/Resources/hts.icns Movian.dmg
```

### Code Signing (for distribution)

```bash
# Sign the distributable app
codesign --force --deep --sign "Developer ID Application: Your Name" build.osx/dist/Movian.app

# Verify signature
codesign --verify --verbose build.osx/dist/Movian.app

# Create signed DMG
hdiutil create -srcfolder build.osx/dist/Movian.app -volname "Movian" Movian-signed.dmg
codesign --sign "Developer ID Application: Your Name" Movian-signed.dmg
```

### Notarization (for macOS 10.15+)

```bash
# Submit for notarization and wait for the result
xcrun notarytool submit Movian-signed.dmg --keychain-profile "AC_PROFILE" --wait

# Staple notarization ticket
xcrun stapler staple Movian-signed.dmg
```

`build.osx/Movian.app` is the developer bundle; `build.osx/dist/Movian.app` is
the packaged bundle used for signing and distribution.

## Performance Optimization

### Build Optimizations

```bash
# Maximum optimization
./configure --release --optlevel=3

# Link-time optimization
./configure --extra-cflags=-flto --extra-ldflags=-flto

# Native CPU optimization
./configure --extra-cflags=-march=native
```

### Runtime Optimizations

```bash
# Run at a higher priority (requires root)
sudo nice -n -10 sudo -u "$USER" ./build.osx/Movian.app/Contents/MacOS/movian

# Use discrete GPU (MacBook Pro with dual GPUs)
# This is handled automatically by macOS
```

## System Integration

### Launch Agent (Auto-start)

Create a launch agent for automatic startup:

```bash
# Create launch agent directory
mkdir -p ~/Library/LaunchAgents

# Create plist file
cat > ~/Library/LaunchAgents/com.lonelycoder.showtime.plist << 'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.lonelycoder.showtime</string>
    <key>ProgramArguments</key>
    <array>
        <string>/Applications/Movian.app/Contents/MacOS/movian</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <false/>
</dict>
</plist>
EOF

# Load launch agent
launchctl load ~/Library/LaunchAgents/com.lonelycoder.showtime.plist
```

### File Associations

```bash
# Associate video files with Movian
# This is typically done through Finder:
# Right-click video file → Get Info → Open with → Choose Movian → Change All
```

## Next Steps

After successful installation:

1. **Test Installation**: Play a media file to verify everything works
2. **Explore Plugins**: Check out the [Plugin Development Guide](../plugins/getting-started.md)
3. **Customize UI**: Learn about [UI Theming](../ui/getting-started.md)
4. **Join Community**: Visit the [Movian Forum](https://movian.tv/forum) for support

---

**Source References:**

- `configure.osx` - macOS-specific build configuration
- `Autobuild/osx.sh` - Automated macOS build script
- `README.markdown` - Original macOS build instructions

**Checked against:** Buksa/movian `movian6` 08cbfc5fd source; not built on macOS.