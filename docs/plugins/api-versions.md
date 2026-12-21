# API versions and JavaScript dialect

Set `"apiversion": 2` for a new plugin. Use `require('movian/page')`,
`require('movian/service')` and other modules documented for API v2.
Examples using `plugin.addURI` and `plugin.createService` belong to a
different entry-point style; don't splice them into a v2 example.

For portable C/Go plugins use ES5-compatible source: `var`, ordinary
functions, and callbacks. Movian Go uses goja, which can accept newer
syntax; that doesn't raise the floor for a C plugin. Core wrapper
internals may rely on Duktape extensions such as buffers; those are not
ordinary Node APIs.

For an existing plugin, use the [migration checklist](../guides/api-v1-to-v2-migration.md)
and compare per feature, not just by a syntax check.
