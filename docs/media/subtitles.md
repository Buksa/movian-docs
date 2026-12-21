# Subtitle Support

## Supported Formats

Subtitle formats need both detection and rendering. Text tracks (for
example SRT or ASS) differ from bitmap overlays (such as VobSub). The
reviewed C tree contains [external subtitle parsing](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/subtitles/ext_subtitles.c),
[ASS handling](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/subtitles/sub_ass.c) and [VobSub](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/subtitles/vobsub.c).
Seeing the track listed does not prove styling or timing on every renderer.

## Loading Subtitles

- **Embedded:** use a sample with several distinguishable tracks and check
  their visible selection, language labels and timing after seeking.
- **External:** use a local subtitle you control; confirm the player
  selects or manually loads it and check encoding and time offset.
- **Plugin provider:** use [the subtitle-provider API](../plugins/api/subtitles-api.md)
  with a fixture containing zero, one and several matching results.
  Report provider results separately from successful loading by the player.

## Subtitle Styling

Test multiline text, characters outside ASCII and a different video
aspect ratio. Compare settings while the same track and position are
selected. ASS formatting, text and bitmap overlays need separate cases.
On failure record sample, format, renderer and selected track, without
including private stream URLs.
