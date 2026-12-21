# Audio and Video UI Components

## Playdeck System Architecture

A deck is part of the skin, not the source of playback state. The C flat
skin loads orientation-specific decks for tracks and radio from its
universe view. Video controls instead live inside its video page.
Do not rely on this exact split in another skin or platform UI.
See [playdeck loading](playdeck-system.md) and [OSD navigation](osd-system.md).

## Video Player Controls

| Control family | Regression test |
| --- | --- |
| Play/pause | Watch controls and actual playback after both actions |
| Seekbar | Try a finite clip at start, midstream and near EOF; a live source is a separate test |
| Audio/subtitle menus | Test no tracks and multiple tracks; check the track rendered/heard, not merely the highlighted row |
| Back/Escape | Return from a submenu, close the overlay, then return to browsing from normal video |
| Orientation, layout and focus | Use overlapping overlays, long metadata, missing artwork and more than one viewport |

### Video Seekbar

The C flat video title computes the displayed position with
`$view.tentativeSeekPosition ?? $self.media.currenttime`. The slider
binds to `$self.media.currenttime`, uses media metadata duration as
its maximum, and passes `$core.media.current.buffer.delay` as
`secondBarValue`. That is a skin-side distinction between the previewed
position and the actual position reported by the media pipeline. Check
the difference during a drag, after release and with an unknown duration.
In the controls, distinguish a pointer dragging the knob from an
external playback UI reporting a position update.

## Media System Integration

Distinguish widget event, action acceptance, observable property change,
and actual decoded output. If a button appears but does not work, first
test the same action using the player controls without the new skin.
After a UI change, keep the runtime, file and settings constant.
For remote and touch setups check each input mechanism separately.

[C universe source](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/universe.view) ·
[C video page](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/pages/video.view) ·
[media pipeline](pipeline-architecture.md) · [playback check](streaming.md).
