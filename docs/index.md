# Movian Developer Handbook

Build a JavaScript plugin, preview a GLW view, or debug a media route in
the runtime you actually ship. This handbook keeps the instructions and
examples here; source links at the end of a chapter explain where to
verify the underlying behavior.

## Start with something runnable

1. [Choose a runtime](installation/README.md): original Movian, C Movian 6,
   M7 and Movian Go do not share a single platform or API support matrix.
2. [Set up DevKit](guides/devkit.md): run an isolated test session, then
   inspect a page, check/reload a plugin or capture a fixture screenshot.
3. [Build and test a plugin](guides/plugin-lab.md): start without a provider,
   then exercise route output, data, pagination and visual behavior
   independently.
4. [Give an AI assistant a verifiable task](guides/ai-assisted-development.md):
   copy a prompt for starting a plugin, porting it, testing a GLW view
   or reviewing a regression.

## Find the right layer

| If you're working on… | Start with… | What to verify |
| --- | --- | --- |
| A catalog, search, settings or provider | [Plugin development](plugins/README.md) and the [API index](reference/api-index.md) | Correct route, rows, error/empty states and cleanup after Back. |
| A poster grid, layout, navigation or theme | [UI and GLW](ui/README.md) and [view debugging](guides/debugging-view-files.md) | Real pixels, missing assets, long titles and D-pad focus. |
| Playback or watch history | [Media pipeline](media/pipeline-architecture.md) and [stable playback identity](guides/canonical_url_developer_guide.md) | Decode, clock, seek, Back and reopen; a successful page open is not playback. |
| A C or Go build | [Build overview](installation/build-system.md) and [runtime architecture](architecture/overview.md) | Exact source commit, platform, build result and runtime evidence. |
| A plugin or SDK report | [Verification](tests/README.md) and [sources and compatibility](meta/source-references.md) | Record what was observed and what remains unknown. |

## How the parts fit

A plugin registers a route and publishes data as properties. The navigator
opens the route and GLW renders the resulting model. A selected video is
then passed to a media backend; plugin HTTP requests and player stream
requests are not necessarily the same operation. DevKit sits outside the
player and controls only the test sessions you configure or start.

Use API v2 and conservative ES5 for new plugins intended to run across
C and Go. Then test the actual modules you call: syntax accepted by goja
does not make a plugin portable to C, and a C analyzer pass does not prove
the same behavior on Go.
