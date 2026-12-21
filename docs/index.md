# Movian developer documentation

Movian is the media center formerly known as Showtime. Pick a **runtime** before
copying an installation command, plugin example, or GLW snippet: original
Movian, the C forks, and Movian Go share concepts, not a single release or
compatibility contract.

| I want to… | Start here |
| --- | --- |
| Install the right player or find its source | [Choose a runtime](installation/README.md) |
| Write or update a JavaScript plugin | [Plugin development](plugins/README.md) |
| Run, check, reload, or preview a plugin locally | [SDK and DevKit workflow](guides/current-devkit.md) |
| Choose an API or debug a theme | [Architecture](architecture/overview.md) and [GLW and theming](ui/README.md) |
| Understand which material was checked | [Source and verification scope](meta/current-status.md) |

The [Plugin SDK](https://github.com/Buksa/movian-plugin-sdk) owns current
authoring guidance, templates and SDK-specific commands. The
[DevKit](https://github.com/Buksa/movian-devkit) owns the native `mdev`
runtime and analyzer interface. This site explains how to choose and use
them; it does not replace their versioned references.

Pages marked **Historical reference** remain available at their old
addresses. Their examples, package names, reported results, and C source
line numbers are not current compatibility guarantees.
