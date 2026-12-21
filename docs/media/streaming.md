# Streaming Support

## Supported Protocols

Test support on the intended build with a permitted stream. HTTP(S)
transport, HLS parsing, codec decoding, subtitles and DRM are separate
capabilities. Merely finding a backend in source does not guarantee it
is enabled on a particular package. The reviewed C tree contains an
[HLS backend](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/backend/hls/hls.c); Go has its own
[backend packages](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/backend).

## Practical Playback Test

First make an ordinary video row from a known, short sample. This is
an API v2 route-body fragment, not a complete plugin. Pass a real URI
that belongs to you or is permitted for test use.

```js
function appendPlaybackFixture(page, sampleUrl) {
    page.type = 'directory';
    page.metadata.title = 'Playback check';
    page.appendItem(sampleUrl, 'video', { title: 'Test sample' });
    page.loading = false;
}
```

Keep the local file, remote MP4 and HLS tests separate:

1. Open your route, select the row, and verify that audio and video start.
2. On a **finite** sample wait until position advances. Pause, resume and
   seek; record elapsed position. Press Back then reopen if resume is in scope.
3. Let the finite sample reach EOF in a separate run. Check how controls,
   focus and the previous page behave after natural end.
4. In a **live** run test start, buffering and return from Back. Do not
   assume the stream is seekable or persist its current point as VOD.
5. Repeat on each supported target before packaging.

## Adaptive Streaming

An apparently working HLS playlist is not proof that every variant works.
Record which variant was selected if available, whether it used a hardware
or software decoder, and whether seeking or position reporting was tested.
On Go, the [HLS clock change](https://github.com/czz/movian-go/commit/23f2440)
is later than 8.4.6's commit; report the build rather than assuming the
fix is in every package labeled 8.4.6.

## Metadata and Resume

When using a supported `videoparams:` URI, distinguish identity from
transport. In the reviewed C `appendItem` video branch, a string
`canonicalUrl` is preferred when binding play metadata; otherwise the
wrapper attempts the first source URL. Use a stable ID that contains no
credentials, then verify two different temporary sources for the same
episode and another episode that must **not** share its position.
The core [page wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js)
documents this binding path; it is not a cross-runtime guarantee.

[DevKit commands](../guides/devkit.md) · [offline plugin lab](../guides/plugin-lab.md)
· [pipeline](pipeline-architecture.md) · [subtitles](subtitles.md).
