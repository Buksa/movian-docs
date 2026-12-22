# Setup failed

Run `mdev doctor`. If the command is missing, try `~/.local/bin/mdev doctor`. Compare the reported checkout with the one you built. For a wrong path repeat [DevKit setup](../guides/devkit.md). For a missing analyzer rebuild `build.debug/movian-analyze`. If only screenshots fail, check Xvfb and look for `"ready_verified":true` in the startup response.

[Continue: devkit](../guides/devkit.md)
