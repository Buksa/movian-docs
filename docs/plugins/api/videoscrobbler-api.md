# Playback callbacks and scrobbling

The reviewed C `movian/videoscrobbler` wrapper exports
`new VideoScrobbler()`. It invokes optional `onstart`, `onpause`,
`onresume` and `onstop` handlers for its playback events and exposes
`destroy()`. This is not a progress clock or a guarantee that every
device emits the same events.

Test pause/resume, seek and early Back with a fake receiver before you
connect an account. Respect account consent; do not log viewing URLs
or tokens. Filter events to content the plugin should report and handle
duplicates or missing termination gracefully.

[C wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/videoscrobbler.js).
