# Prepare a test player

Use a coding agent that can edit files and run commands in a new folder. Do not share your player profile. Ask it to run one line at a time and stop at the first error. Review any system package installation yourself.

## Linux or a Linux shell in WSL

Ask the agent to check Git, a C compiler, Make, Python 3, [the Ubuntu headers](https://github.com/Buksa/movian/blob/08cbfc5fd/README.markdown#linux-debug-build), `libgmp-dev`, `libgnutls28-dev` and `xvfb`. Start in an empty folder. The third repository holds these exercises.

```sh
mkdir movian-work && cd movian-work
git clone --branch movian6 https://github.com/Buksa/movian.git
git clone https://github.com/Buksa/movian-plugin-sdk.git
git clone https://github.com/Buksa/movian-docs.git
export CORE="$PWD/movian"
(cd "$CORE" && ./support/configure-linux-debug.sh && make BUILD=debug && make BUILD=debug movian-analyze)
```

Look inside `movian/build.debug` for `movian-analyze` and `movian`. The latter is a public C practice player, **not an M7 installer**. For your final check use a Linux M7 executable with matching resources and set `M7` to its absolute path. Never launch it by hand.

Keep this terminal open so `CORE` stays set. Next: [install the SDK and DevKit](../guides/devkit.md). No player yet? Try [offline tests](../tests/README.md) first.
