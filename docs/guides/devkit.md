# Give the agent its tools

The **SDK** supplies instructions and templates. **DevKit** supplies `mdev`, the command that controls a test player. Neither installs Movian. From `movian-work` in [setup](../installation/README.md):

```sh
(cd movian-plugin-sdk && ./install.sh "$CORE")
export PATH="$HOME/.local/bin:$PATH"
command -v mdev
mdev --version
```

Use the installer’s directory if different. Compare the version with `lib/devkit.pin` in the SDK (reviewed: `0.2.0-dev.22`). Stop on download or checksum failure.

## A private screen

In a second terminal, start Xvfb on an **unused** display. Use this example only if `:191` is free:

```sh
Xvfb :191 -screen 0 1280x720x24 -nolisten tcp
```

Leave it running. If it exits, do not connect; pick another free number everywhere. No window appears on your desktop. Inspect pictures with `mdev shot`. Stop your named player with `mdev stop` before pressing Ctrl+C in the Xvfb terminal.

In the original terminal choose the practice player below. For M7 replace the first line with `export PLAYER="${M7:?}"`. Set these variables again in new shells.

```sh
export PLAYER="$CORE/build.debug/movian"
export TEST_DISPLAY=:191
```

Use a fresh session name per exercise. [Build the first plugin](building-first-plugin.md).
