# Supply subtitle candidates

`require('movian/subtitles').addProvider(function (req) { ... })` supplies a request per search. For each actual match call `req.addSubtitle(url, title, language, format, source, score)`. The wrapper adds the base score. Do not report success merely because registration returned: check language, selection and synchronization on an authorized clip.

[Read `movian/subtitles`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/subtitles.js#L5)

[Worked example](../../media/subtitles.md)
