# Playback from a plugin

Start with a known playable local or permitted public sample and
`page.appendItem(url, 'video', metadata)`. Open it on the target,
confirm that video and audio start, seek or play to the end, then reopen
to check resume. A title or a successful route isn't playback evidence.

If you need multiple sources, a `videoparams:` JSON URL may be appropriate
on a supported build. Verify its exact fields. For rows using rotating
media URLs, a stable `canonicalUrl` can preserve playback identity on the
reviewed C implementation, which passes it to `bindPlayInfo` when present.
Do not use authentication URLs as canonical IDs. Do not assume
HTTP headers, subtitles, HLS, DASH or decoder support are identical on
different targets.

[Page wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js) · [SDK playback smoke](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/verify/references/media-playback-smoke.md).
The [Go HLS clock change](https://github.com/czz/movian-go/commit/23f2440)
is newer than the official 8.4.6 release; record which build you tested.
