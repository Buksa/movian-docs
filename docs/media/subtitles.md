# Subtitle Support

Movian supports various subtitle formats and provides subtitle rendering capabilities.

## Supported Formats

### Text-Based Formats

- **SRT (SubRip)**: Most common format
- **VTT (WebVTT)**: read by the SRT parser, so only simple files load: timestamps must include hours (`00:00:01.000`), the first cue must follow the `WEBVTT` line directly (no `Kind:`, `NOTE` or `STYLE` blocks), and an identifier on the first cue, if present, must be a number
- **ASS/SSA**: Advanced SubStation Alpha (styled subtitles)
- **SUB**: MicroDVD format
- **Others**: TTML, TimedText XML, MPL2, TMPlayer and plain-text timed formats

The format is recognised from the content of the file, not from its name. The file may be packed with gzip or ZIP, and text that is not UTF-8 is converted.

### Image-Based Formats

- **PGS**: Blu-ray subtitles
- **VobSub**: DVD subtitles
- **DVB**: Digital TV subtitles

## Loading Subtitles

### External Subtitle Files

```javascript
var videoparams = {
  sources: [{
    url: "http://example.com/video.mp4"
  }],
  subtitles: [{
    url: "http://example.com/subtitles.srt",
    language: "en",
    title: "English"
  }]
};
```

Each entry of `subtitles` takes `url`, `language` (two- or three-letter code), `title` and `source` (a label saying where it came from). Open the whole object with `'videoparams:' + JSON.stringify(videoparams)`.

`no_fs_scan: 1` stops the search in the folder of the video file. A `videoparams:` video never gets that search, so the key changes nothing there. The central subtitle folder and plugin providers are still searched; `no_subtitle_scan: 1` turns the whole search off.

For a file opened directly, Movian looks for `.srt`, `.vtt`, `.webvtt`, `.ass`, `.ssa`, `.sub`, `.txt`, `.xml`, `.mpl` and `.idx` (VobSub) files in the same folder, in `subs` folders and in ZIP files there. A file whose name matches the video is listed; other subtitle files of the folder are listed only if "Any subtitle in same folder as video" is enabled in the providers (it is off by default). For SRT, VTT, ASS and SSA files a three-letter code before the extension gives the language, as in `movie.eng.srt`.

The search, plugin providers included, runs only when the video has a title, an IMDb ID or a computed hash, and its duration or hash is known.

### Embedded Subtitles

Subtitle tracks inside a file (for example MKV, MP4, MPEG-TS or DVD) are listed automatically. Subtitle playlists referenced by an HLS stream are not used.

## Subtitle Providers

A plugin can offer subtitles for the videos that Movian searches subtitles for:

```javascript
var subtitles = require('movian/subtitles');

subtitles.addProvider(function(req) {
  // req.title, req.imdb, req.season, req.episode, req.opensubhash, ...
  req.addSubtitle('http://example.com/movie.eng.srt', 'Movie', 'eng',
                  'SRT', 'My provider', 0);
});
```

See the [Subtitles API](../plugins/api/subtitles-api.md).

## Automatic Selection

Among the tracks whose source allows automatic selection, Movian turns on the one with the highest score. The score is the sum of a language part and a source part:

1. The primary subtitle language gives 300000, the secondary 200000 and the tertiary 100000
2. Subtitles given in `videoparams` get 90000 more; a provider gets 1000 for each place in the provider order, plus the score it passes to `addSubtitle`

So the language decides first, unless a provider passes very large scores. A track you choose yourself is remembered for that video and is used instead.

## Subtitle Styling

### ASS/SSA Styling

Movian implements a subset of ASS. It uses the style's font, size and colors and these override tags:

- `\b`, `\i`, `\fn`, `\fs`; `\fscx` and `\fscy` are read as a font size too, not as a scale
- `\c` / `\1c`, `\3c`, `\4c` (text, outline and shadow color)
- `\an` (alignment), `\pos` (position), `\fad` (fade)

Animated transforms (`\t`), movement, karaoke and rotation are not applied, and a line that uses drawing mode (`\p`) is not shown. Fonts attached to an MKV file are loaded.

### Basic Styling

Plain text subtitles such as SRT and VTT use the settings below (size, color, shadow, outline, position). There is no background box setting. Simple inline tags such as `<i>` and `<b>` are understood. For ASS/SSA the file's own style wins unless "Ignore embedded styling" is on.

## Configuration

### User Settings

Under **Languages**: primary, secondary and tertiary subtitle language, as three-letter ISO codes (`eng`, `swe`, `fra`).

Under **Subtitles**:

- Subtitle size (30-500 %)
- Color, shadow color and outline color (hex, such as `FFFFFF`)
- Shadow offset and outline size
- Subtitle position (Auto, Left, Center, Right), vertical and horizontal displacement
- Force subtitles to reside on video frame
- Ignore embedded styling
- Path to a central subtitle folder
- Subtitle providers: enable, reorder, and allow automatic selection

For the video being played, the player also has subtitle **Delay**, **Scaling**, **Align on video frame** and **Vertical position**.

## See Also

- [Media Pipeline](pipeline-architecture.md)
- [Video Player UI](audio-video-ui.md)
