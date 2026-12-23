# Android Development

Guide for developing Movian on Android platform.

## Prerequisites

- Android SDK with platform `android-26` and build-tools `27.0.3` (the app runs on Android 4.1+)
- An Android NDK that still ships the GCC 4.9 toolchains (r17 or older)
- JDK 8, with `JAVA_HOME` set
- Android Studio is not needed: the build uses Make

## Setup

### Install Android SDK/NDK

```bash
# Via Android Studio
# Or download standalone tools from developer.android.com

export ANDROID_HOME=/path/to/android-sdk
export NDK=/path/to/android-ndk
export JAVA_HOME=/path/to/jdk8
```

### Clone Repository

```bash
git clone -b movian6 https://github.com/Buksa/movian.git
cd movian
```

## Building

### Configure Build

```bash
./configure.android --kind=api16_armv7   # or api16_x86
```

### Build APK

```bash
make
```

### Install on Device

```bash
# Without MOVIAN_KEYSTORE_PASS the APK is unsigned; sign it with your debug key
# Create the debug key once, if you do not have one
mkdir -p ~/.android
[ -f ~/.android/debug.keystore ] || keytool -genkeypair \
    -keystore ~/.android/debug.keystore -storepass android -keypass android \
    -alias androiddebugkey -dname "CN=Android Debug" -keyalg RSA -validity 10000
$ANDROID_HOME/build-tools/27.0.3/apksigner sign \
    --ks ~/.android/debug.keystore --ks-pass pass:android \
    --out movian-debug.apk build.android.api16_armv7/movian.apk
adb install -r movian-debug.apk
make run    # start the app on the device
```

## Development

### Android-Specific Code

Java code, resources and the manifest are in `android/`; the Android-specific C
code is in `src/arch/android/`.

### Native Code

C/C++ code in `src/` is compiled via the NDK.

### Java Code

Java wrapper in `android/src/com/lonelycoder/mediaplayer/`.

## Debugging

### Logcat

```bash
adb logcat | grep Movian
make logcat   # same, filtered by tag
```

### Native Debugging

Native crashes are printed to logcat with the `DEBUG` tag:

```bash
make logcat
```

## Testing

- Test on different Android versions
- Test on different screen sizes
- Test with hardware buttons
- Test performance

## See Also

- [Build System](../installation/build-system.md)
- [Cross-Platform Guide](../installation/cross-platform.md)
- [Development Setup](development-setup.md)
