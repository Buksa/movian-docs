# Give the agent its tools

The SDK checkout contains instructions for the agent. Its installer sets up commands and saves the path to your practice player’s source tree; it does **not** teach the agent those instructions. You will point it to the files in the first lesson.

Run each command from `movian-work` after [setup](setup.md). If `mdev` is not found, ask the agent to use `~/.local/bin/mdev` instead of `mdev` in every command (or the installer’s bin directory if different).

```sh
./movian-plugin-sdk/install.sh "$PWD/movian"
mdev --version
mdev doctor
```

Compare the version with `movian-plugin-sdk/lib/devkit.pin` (reviewed: `0.2.0-dev.22`). Check that `doctor` finds the intended checkout, player and analyzer. Stop on a wrong path, download or checksum failure. Read the installer's last error line and run `mdev doctor` again. Player build errors: [installation troubleshooting](../installation/troubleshooting.md).

## A private screen

In a second terminal, ask the agent to check that display `:191` is unused. If `/tmp/.X11-unix/X191` exists, choose another free number in **all** the examples. Start Xvfb there:

```sh
Xvfb :191 -screen 0 1280x720x24 -nolisten tcp
```

Leave it running. If it exits, do not connect. No window appears on your desktop. Inspect pictures with `mdev shot`.

Use a fresh session name. After every `mdev run`, continue only if the response contains `"ready_verified":true`. Otherwise inspect the log and display. Stop your named session with `mdev stop --name shelf` before pressing Ctrl+C in the Xvfb terminal.

[Build the first plugin](first-plugin.md).
