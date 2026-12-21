# Request JSON

`require('movian/http').request(url, options)` returns a response on synchronous success. Inspect `statuscode`, then parse `JSON.parse(response.toString())`. Check the shape before publishing any rows. Handle a thrown request and malformed JSON separately from an empty result.

With a third argument `function (err, response) { ... }`, handle errors before reading the response. The wrapper passes `null` as the response on error. Do not mix this form with the synchronous return value.

[Native request options](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ecmascript/es_io.c#L319) include `headers`, `postdata` and `args`. Keep private headers out of examples. See the [response implementation](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/http.js#L5-L64) for byte conversion and header maps.

[Read `movian/http`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/http.js#L92)

[Worked example](../../examples-templates/project-templates/content-provider/README.md)
