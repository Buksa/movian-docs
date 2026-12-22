# Stable canonicalUrl and playback history

A plugin can have three different URLs: the episode page, the actual
media stream, and the stable playback-history key. A different CDN or a
new signature can change the stream URL without changing the episode's
identity. Do not put credentials, signed parameters, translated titles,
or row positions into the history key.

## API v2 example

In the reviewed C wrapper, `page.appendItem(..., 'video', ...)` for
a `videoparams:` URL uses the string `canonicalUrl` as the key for
`bindPlayInfo`. Without it the wrapper tries the URL in `sources`.
This describes the cited implementation, not a guarantee that all
modules and builds persist progress the same way.

```js
function appendEpisode(page, episodeId, mediaUrl, title) {
    var episodeKey = JSON.parse(Plugin.manifest).id + ':episode:' + encodeURIComponent(episodeId);
    var payload = {
        canonicalUrl: episodeKey,
        sources: [{ url: mediaUrl }]
    };
    page.appendItem('videoparams:' + JSON.stringify(payload), 'video', {
        title: title
    });
}
```

If the plugin also opens `episodeKey` as a URL, register a matching route.
Do not automatically forward the plugin's private HTTP headers to the
player stream. Confirm what the player accepts and which access is authorized.

## Verify resume

1. Play an episode for a measured 25–30 seconds in a disposable profile.
2. Leave playback and obtain a new stream URL for the same episode.
3. Check that the key is unchanged and playback actually resumes, not just
   that metadata displays a position.
4. Open the next episode. It must not inherit the previous position.
5. For HLS, verify the clock and stored progress separately; a faulty
   clock can look like a broken canonical key.

Use separate, stable keys for a catalog, a collection, and an episode. Do
not write experimental values directly into the user's global history.
[Playback checks](../media/streaming.md) · [Page API](../plugins/api/page-api.md).

Source: [C page wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js).
