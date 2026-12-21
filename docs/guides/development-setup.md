# Development environment setup

Use separate checkouts for the player, SDK/DevKit, and plugin. Mark
which binary you actually run. Keep settings and cache per named test
session; don't use your normal media profile for smoke checks.

Minimum setup: a working player, [DevKit](devkit.md), sample plugin
directory, and a C analyzer if working on ES5/GLW. The optional SDK can
install its pinned DevKit and provide templates and editor metadata.
Node is useful for pure JS fixture tests on the host, not an API in the
player. See [first plugin](building-first-plugin.md) for the first route.
