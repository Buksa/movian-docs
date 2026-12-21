# Plugin development

For code shared between C Movian and Movian Go, start with **API v2** and
write JavaScript compatible with **ES5**. Movian Go uses goja; that does
not make newer JavaScript portable to C runtimes using Duktape.
Use only the modules and options confirmed for your target.

1. Start from the current SDK [authoring skill](https://github.com/Buksa/movian-plugin-sdk/tree/main/plugins/movian/skills/authoring).
   Confirm the manifest fields and imports against the
   [API skill](https://github.com/Buksa/movian-plugin-sdk/tree/main/plugins/movian/skills/api)
   and the [Go plugin notes](https://github.com/czz/movian-go/blob/master/PLUGINS.md)
   if targeting Go.
2. Keep credentials outside source and fixtures. Test a local fixture
   before relying on a provider response or a live endpoint.
3. Use the [SDK and DevKit workflow](../guides/current-devkit.md) to check
   syntax, open a route and verify its result in an isolated session.
4. Record runtime version, platform, plugin revision, test path, and
   whether the behavior was observed or inferred from source.

For paginated M7 grids, the SDK's `mdev pagination` can scaffold a pager
and GLW view. It is not a standalone DevKit command. Use the
[SDK pagination guide](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/authoring/references/catalog-pagination.md);
the SDK demo was exercised on M7, not established as Go-compatible.

The [older API notes](api/README.md) and [examples](examples/README.md)
are preserved for reference. Do not infer that a module, method or example
works on every build because it appears in that archive.
