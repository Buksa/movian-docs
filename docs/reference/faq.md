# Frequently asked questions

## Does Movian Go replace M7?

No. Go, M7 and public Movian 6 have separate release and platform
choices. See [runtime selection](../installation/README.md).

## Can I use promises or TypeScript in a shared plugin?

Use API v2 and ship conservative ES5 source for C compatibility. The
SDK's types are editor/static checks, not a runtime polyfill. Go accepting
modern syntax is not a test against Duktape. [API versions](../plugins/api-versions.md).

## My route opens. Does that prove the plugin works?

It proves a navigation slice at most. Check model, final loading state,
focus, next page, playback and Back separately. Start with the
[offline lab](../guides/plugin-lab.md) and layer in real scenarios.

## Why does my plugin not see a Node.js module?

Movian supplies its own loader, globals and APIs. `require()` syntax by
itself doesn't imply the Node standard library. Use the [module index](api-index.md).

## Do I need an SDK or a DevKit on the viewer's device?

No. The player runs installed plugins. The SDK/DevKit are development
tools used on your host. [Development workflow](../guides/devkit.md).

## Do I need Python for mdev?

The native Go executable is not the old Python mdev. MkDocs has Python
dependencies and optional GDB collectors use Python-enabled GDB; those
are separate contexts. [DevKit setup](../guides/devkit.md).

## My GLW parse is green but the screen is blank

Check active view, model URL, copied fixture and relative assets before
touching the widget tree. Then verify focus and screenshot separately.
[View debugging](../guides/debugging-view-files.md).

## Why is progress or resume missing on HLS?

Compare a known playable local file, HLS playback clock and stable media
identity. A named update to one Go commit does not establish another
release was rebuilt with it. [Playback identity](../guides/canonical_url_developer_guide.md).

## Can an AI assistant test a plugin for me?

Yes for offline syntax/fixture tests, and for runtime tasks when it can
actually start or attach to the selected build. Ask for evidence rather
than a blanket claim. [Copyable prompts](../guides/ai-assisted-development.md).
