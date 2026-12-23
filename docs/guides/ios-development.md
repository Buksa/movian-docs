# iOS Development

Guide for developing Movian on iOS platform.

## Prerequisites

- macOS with Xcode
- An iOS or tvOS SDK; the project targets iOS 8.3+ and tvOS 9.0+

## Setup

### Install Xcode

Download from Mac App Store or developer.apple.com.

### Clone Repository

```bash
git clone -b movian6 https://github.com/Buksa/movian.git
cd movian
git submodule update --init ext/libav ext/gumbo-parser ios/freetype2-ios
```

## Building

### Open Xcode Project

```bash
open ios/Movian.xcodeproj
```

### Configure Signing

1. Select project in Xcode
2. Go to Signing & Capabilities
3. Select your own team (the project has another team set)
4. Change the bundle identifier from `tv.Movian` to your own

### Build and Run

1. Select target device/simulator
2. Click Run (⌘R)

## Development

The Xcode project contains iOS (`Movian-iOS`) and tvOS (`Movian-tvOS`) targets.
A build phase runs `ios/build_libav.sh`, which builds FFmpeg from `ext/libav`.

### iOS-Specific Code

Located in `ios/`.

### Objective-C Code

iOS wrapper and UI code.

### C/C++ Code

Core functionality in `src/`.

## Debugging

### Xcode Debugger

Use Xcode's built-in debugger for breakpoints and inspection.

### Console Output

View logs in Xcode console.

## Testing

- Test on different iOS versions
- Test on iPhone and iPad
- Test with different orientations
- Test performance

## See Also

- [Build System](../installation/build-system.md)
- [macOS Development](../installation/macos.md)
- [Development Setup](development-setup.md)
