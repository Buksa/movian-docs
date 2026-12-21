# HTTP and provider data

Use `movian/http`, not Node's HTTP API. On the reviewed C core,
`request(url, options)` blocks; `request(url, options, callback)` invokes
`callback(error, response)` asynchronously. The wrapper doesn't turn
failed HTTP or JSON parsing into a usable provider result. Test options
and asynchronous behavior on each target.

```js
var http = require('movian/http');

function fetchCatalog(url, done) {
    http.request(url, { headers: { Accept: 'application/json' } },
        function (error, response) {
            if (error) {
                done(error);
                return;
            }
            var data;
            try {
                data = JSON.parse(response.toString());
            } catch (parseError) {
                done(parseError);
                return;
            }
            done(null, data);
        });
}
```

Set page state before the request; validate response shape, not just
status. Treat 401/403, rate limits, empty pages and malformed payloads
separately. Keep TLS certificate validation enabled. Don't put secrets
in examples, route URLs, logs, screenshots or shared fixtures. Scope
credentials to their intended origin and don't forward them across
redirects.

The [C wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/http.js)
and [generated declarations](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/generated/movian-api.d.ts)
are the signature reference, not a proof of runtime behavior on every Go
or M7 build. See [pagination and caching](../../guides/pagination-and-caching.md).
