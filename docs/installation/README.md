# Prepare a test player

Use a coding agent that can edit files and run commands in a new folder. Do not share your player profile. Ask it to stop at the first error. Review system package changes yourself.

## Linux or a Linux shell in WSL

Ask the agent to check these tools:

- For the player: Git, a C compiler, Make, Python 3, [the Ubuntu headers](https://github.com/Buksa/movian/blob/08cbfc5fd/README.markdown#linux-debug-build), `libgmp-dev`, `libgnutls28-dev` and `xvfb`.
- For SDK setup, offline tests and packaging: `jq`, Node.js (`nodejs` 22 or later), `zip` and `unzip`.

Create an empty folder named `movian-work`. Ask the agent to use it as the working directory **for each command**, even in a fresh shell. The third checkout contains these lessons.

```sh
git clone --branch movian6 https://github.com/Buksa/movian.git
git clone https://github.com/Buksa/movian-plugin-sdk.git
git clone https://github.com/Buksa/movian-docs.git
(cd movian && ./support/configure-linux-debug.sh && make BUILD=debug -j"$(nproc)" && make BUILD=debug movian-analyze)
```

The build includes FFmpeg and can take 15 minutes or more. Ask the agent to run it in the background and wait for it to finish; a long silence is not an error.

Look inside `movian/build.debug` for `movian-analyze` and `movian`. The latter is a public C practice player, **not an M7 installer**. Do not launch it by hand.

Next: [set up DevKit](../guides/devkit.md). No player yet? Try [offline tests](../tests/README.md) first.
