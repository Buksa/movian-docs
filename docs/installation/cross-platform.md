# Cross-Platform Builds

Movian is built with its own `configure` scripts and GNU Make. There is no CMake
or Gradle build. Available targets use their platform-specific configure script or
project:

| Target | Configure | Needs | Result |
|---|---|---|---|
| Linux | `./configure` | system libraries, see [Linux](linux.md) | `build.linux/movian` |
| macOS | `./configure` | Xcode tools, see [macOS](macos.md) | `build.osx/Movian.app` |
| Android (ARMv7, x86) | `./configure.android --kind=…` | Android SDK, an NDK that still has GCC 4.9 | `build.android.<kind>/movian.apk` |
| Raspberry Pi | `./configure.rpi --toolchain=…` | ARM cross toolchain and sysroot | `make squashfs` → `build.rpi/showtime.sqfs` |
| PlayStation 3 | `./configure.ps3 --ps3dev=… --psl1ght=…` | PS3 toolchain with PSL1GHT | `make pkg self` |
| Allwinner (sunxi) | `./configure.sunxi --toolchain=…` | ARM cross toolchain | — |
| Native Client | `./configure.nacl --pepper=…` | Pepper SDK | — |
| iOS / tvOS | Xcode project `ios/Movian.xcodeproj` | Xcode on macOS | app built by Xcode |

There is no native Windows build of Movian. On Windows use Movian Go or WSL2, see [Windows](windows.md).

## Android

```bash
export ANDROID_HOME=/path/to/android-sdk
./configure.android --ndk=/path/to/android-ndk --kind=api16_armv7   # or api16_x86
make -j$(nproc)
```

## Raspberry Pi (cross-compile from Linux)

```bash
./configure.rpi --toolchain=/path/to/bin/arm-linux-gnueabihf- --sysroot=/path/to/sysroot
make -j$(nproc) squashfs
```

`Autobuild.sh -t rpi` and `Autobuild.sh -t ps3` download a ready toolchain from
movian.tv before building.

See [Build System](build-system.md) for common configure options.
