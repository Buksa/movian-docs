# Subtitle providers

The reviewed C wrapper uses `movian/subtitles.addProvider(fn)`. Its
callback receives a request with `addSubtitle(url, title, language,
format, source, score)`. Check the source for scoring and automatic
selection. Test a fixture with zero, one and competing language results,
and distinguish an available track from one successfully loaded and
rendered on your target.

[C subtitle wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/subtitles.js). External provider requirements
and platform support must be verified separately.
