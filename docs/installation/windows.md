# Movian on Windows

The C version of Movian, which most of this documentation describes, has no native Windows build: the source tree has no Windows project files, and `./configure` accepts only Linux and macOS. There are two ways to use Movian on a Windows computer.

## Movian Go (recommended)

[Movian Go](https://github.com/czz/movian-go) is a port of Movian to the Go language with a native Windows version. It runs Movian plugins and GLW skins.

1. Open the [latest release](https://github.com/czz/movian-go/releases/latest).
2. Download the installer: `movian-go-windows-amd64-setup.exe` for 64-bit Windows, `movian-go-windows-386-setup.exe` for 32-bit Windows.
3. Run the installer and start Movian Go.

To try a plugin you are writing, start the program with `-p` and the plugin folder:

```text
movian-go.exe -p C:\path\to\my-plugin
```

Movian Go runs plugins on a different JavaScript engine, so a plugin that works there can still fail in the C version. If you want your plugin to run in both, write ES5 code as these pages show and test it in both players.

## The C version in WSL2

WSL2 runs Linux inside Windows, so the Linux build works there.

1. Install WSL2 with a recent Ubuntu and graphical application support (WSLg).
2. Follow the [Linux guide](linux.md) inside the WSL terminal.
3. Run `./build.linux/movian` from the source directory.

Movian detects WSL2 when it starts and adjusts its OpenGL setup; there is no `configure` option for it.

## See Also

- [Build System](build-system.md)
- [Troubleshooting](troubleshooting.md)
- [Development Setup](../guides/development-setup.md)
