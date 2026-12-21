# Plugin development workflow

1. Identify the player build and API level. Choose a deterministic route
   and use [DevKit](devkit.md) with a new named profile.
2. Use the C analyzer for JS/GLW syntax. Use normal JS tests for pure
   parser and pagination logic; don't treat Node as the runtime.
3. Run the player, check model title/rows, interact and check cleanup.
   Watch/reload only if the runtime emits fresh plugin evidence.
4. Test playback separately with a permitted sample, including clock,
   seek, Back and reopening. Check D-pad separately from mouse.
5. Create a ZIP containing `plugin.json`, the entry file and needed
   assets at the correct relative paths. Do not include credentials,
   caches, logs or `.git`. Inspect the file list, then install the ZIP on
   an empty profile and upgrade a disposable copy of the prior version.
6. Document observed platform/runtime combinations, not assumed ones.

[Offline lab](plugin-lab.md) · [Manifest](../plugins/manifest-reference.md) ·
[AI review prompt](ai-assisted-development.md).
