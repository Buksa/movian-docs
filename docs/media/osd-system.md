# OSD System Architecture and Navigation

## System Architecture

The reviewed C **flat skin**, not the plugin API, owns the video overlay.
The entry point is `glwskins/flat/pages/video.view`. There are two
orthogonal concepts: a playback-control/playdeck state and an OSD menu
page state. The video can keep playing while the overlay is shown.
Treat global playback controls and plugin directory navigation separately.

## Page Management System

In the reviewed video view, `$clone.osdpage` starts at zero. Menu input
opens the main overlay and the view chooses other pages from its loader
mapping. See [the file mapping](osd-view-files-reference.md) before
modifying a view. Page numbers are local skin state, not portable APIs.

## Focus Management System

Check who owns focus when the overlay appears, when returning from
settings, and after closing the overlay. The overlay can render but
never receive D-pad events if the intended child cannot focus. Test
keyboard, remote and pointer separately; do not infer native Android TV
guide behavior from this C GLW overlay.

## OSD Integration in Video Playback

Use one fixture containing audio/subtitle alternatives. Capture the same
scene at rest, open the overlay, choose another track, press Back once,
and verify the focus returns to the video controls rather than exiting
unexpectedly. Then test Back from the closed overlay and verify playback
stops when expected. For a style edit capture both focus and selected
track states, not only a screenshot of the menu at start.

[Video view source](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/pages/video.view) ·
[playdeck system](playdeck-system.md) · [audio/video controls](audio-video-ui.md).
