# Test and package a plugin

1. With a disposable profile, run offline JS/GLW checks from the plugin
   root. Verify actual routes and content on each supported runtime.
2. Test first install, upgrade from the last release, Back during load,
   verified JS reload, and restart. Record success separately for
   install, navigation and actual playback.
3. Put `plugin.json` and the referenced entry file at the root of your
   ZIP. Package only runtime assets. Exclude `.git`, local credentials,
   accounts, logs, tests, and generated workspace state not used by the plugin.
4. Inspect the ZIP file list, then install the packaged artifact into
   another disposable profile. The development-directory test does not
   prove the ZIP works. Keep release and feed URLs intentional: changing
   origin can create a distinct installed entry on some builds.

Use [DevKit workflow](current-devkit.md) and the [verification guide](debugging-plugins.md).
