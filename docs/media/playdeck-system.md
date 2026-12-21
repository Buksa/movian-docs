# Playdeck System Architecture

## Directory Structure

This is the **reviewed C flat skin**, not a portable plugin interface.
`glwskins/flat/playdecks/` contains a shared `playdeck_include.view`
and separate `landscape` and `portrait` directories. Each orientation
has a `tracks.view` and a `radio.view`.

## Loading System

The loader in [universe.view](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/universe.view) translates
`$core.media.current.type`: `tracks` chooses the orientation's track
view, `radio` chooses its radio view, and other types map to an empty
source in that loader. The orientation segment comes from
`$ui.orientation`. This is distinct from the playback controls and
OSD managed by the [video view](osd-system.md).

## Shared Components: playdeck_include.view

The [shared include](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/playdecks/playdeck_include.view)
defines reusable controls. Read current definitions and use sites before
copying macros: their meaning depends on the media property scope, skin
resources and event consumer. A parsed custom control can still send an
action to the wrong target or fail to show whether it is selected.

### Button macros

| Macro | Observable role in the reviewed include |
| --- | --- |
| `PLAYDECK_BUTTON(ICON, EVENT, ENABLED)` | Dispatches the supplied activation event and changes icon alpha when disabled |
| `PLAYDECK_BUTTON2(ICON, EVENT, ENABLED)` | Shares the container/event pattern, with a different alpha calculation |
| `PLAYDECK_BUTTON_TOGGLE(ICON, VALUE, ENABLED)` | Toggles the passed property and varies icon colour with that value |
| `PLAYDECK_BUTTON_ROW()` / `PLAYDECK_BUTTONS()` | Shared control composition, not permission to send player commands from an arbitrary plugin page |

A view-side button does not imply the player implements an action on
all targets. To diagnose an apparently dead button, first inspect the
`ENABLED` expression, then whether activation reached the intended
consumer, then the changed playback state.

## Landscape Playdecks

Compare [tracks](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/playdecks/landscape/tracks.view) and
[radio](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/playdecks/landscape/radio.view) with the same long
title and missing art. Record focus and the space left for browse content.

In landscape tracks the seek UI uses `$core.media.current.canSeek`;
current time and metadata duration supply the position and scale.
Test a finite track versus a live radio stream, and repeat after seeking
and reopening the deck so that deferred updates do not masquerade as
the latest track state.

## Portrait Playdecks

Compare [tracks](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/playdecks/portrait/tracks.view) and
[radio](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/playdecks/portrait/radio.view).
Test orientation changes while playing instead of assuming the same
layout and control sequence.

## Troubleshooting

If the deck is absent, inspect the media type and orientation before
editing widgets. If controls draw but do not act, verify focus,
dispatch and changed media state separately. For video controls use the
[video layout guide](audio-video-ui.md).
