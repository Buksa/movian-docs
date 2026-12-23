# Desktop Development

Guide for developing Movian on desktop platforms (Linux and macOS).

## Linux Development

### Prerequisites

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

### Build

```bash
./configure
make
./build.linux/movian
```

## macOS Development

### Prerequisites

```bash
brew install yasm
xcode-select --install
```

### Build

```bash
./configure
make
# Run from the repository root so Movian can find its resources
./build.osx/Movian.app/Contents/MacOS/movian
```

## Windows Development

There is no native Windows build of Movian. On Windows use Movian Go or WSL2, see [Windows](../installation/windows.md).

## Development Tips

### IDE Setup

- **Linux**: VSCode, CLion
- **macOS**: Xcode, VSCode

### Debugging

```bash
# GDB on Linux
gdb ./build.linux/movian

# LLDB on macOS
lldb ./build.osx/Movian.app/Contents/MacOS/movian
```

### Hot Reload

After changing C code, run `make` and restart Movian. A plugin loaded with
`-p` can be reloaded without restarting by selecting “Reload page” from the
page’s side menu.

## See Also

- [Build System](../installation/build-system.md)
- [Dependencies](../installation/dependencies.md)
- [Development Setup](development-setup.md)
