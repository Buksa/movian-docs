# OSD View Files Reference

## OSD Architecture

This map is verified against the pinned C flat skin. Inspect the actual
skin on your build before moving or reusing these view files. In
`pages/video.view`, the main view loader's alpha depends on state 1;
the other loader translates the numeric state into its selected source.

## View File Detailed Reference

| State | File in `glwskins/flat/osd/` | What to verify |
| --- | --- | --- |
| 0 | None shown | Video receives intended input again |
| 1 | `osd_main.view` | Initial focus and return path |
| 2 | `osd_settings_subs.view` | Subtitle settings and Back |
| 3 | `osd_settings_audio.view` | Audio settings and Back |
| 4 | `osd_settings_video.view` | Video settings and Back |
| 100 | `osd_subs.view` | Subtitle track list: no tracks, several tracks, focus |
| 101 | `osd_audio.view` | Audio track list and selected track |

The settings views share `osd_settings.view` as a helper, not another
loader state. Actual mapping: [video view](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/pages/video.view).
Main menu and shared layout: [main OSD](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/osd/osd_main.view),
[settings view](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/osd/osd_settings.view).

### Settings menu structure

The reviewed `OSD_SETTINGS_MENU(NODES, TITLE, ID)` macro wraps the title
and a `list_y` with `id: "list"`, then uses a `cloner` to load widgets
from `skin://items/list/` plus the item type. It hides items whose
`enabled` property is false. The scrollbar binds to the local list.
The macro handles both Back and Left by setting OSD state to 1 and
calling `focus("osd_main")`. If you change a focus ID, check all of
these event paths as well as the view that calls the macro.

## OSD Integration Patterns

Start in the caller's video view, find the loader and then follow relative
imports in the selected file. Verify the focus route visually on the
target build. A standalone fixture with no track model can exercise
layout and text but cannot verify playback track changes.
See [OSD test sequence](osd-system.md).
