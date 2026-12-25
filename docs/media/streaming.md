# Streaming Support

Movian supports various streaming protocols and adaptive streaming technologies.

## Supported Protocols

### HTTP/HTTPS

Standard HTTP streaming:

```javascript
var videoparams = {
  sources: [{
    url: "https://example.com/video.mp4",
    mimetype: "video/mp4"
  }]
};
```

Open it with `page.redirect('videoparams:' + JSON.stringify(videoparams))` or use that string as an item URL.

### HLS (HTTP Live Streaming)

Apple's adaptive streaming protocol:

```javascript
var videoparams = {
  sources: [{
    url: "https://example.com/playlist.m3u8",
    mimetype: "application/vnd.apple.mpegurl"
  }]
};
```

Movian has its own HLS player. It plays MPEG-TS segments with H.264 video and AAC, MP3 or AC-3 audio, including AES-128 encrypted ones. It does not play fragmented MP4 segments, HEVC in HLS, or subtitle renditions from the playlist. A playlist is recognised by its content (`#EXTM3U`), and the `hls:` prefix before an address forces the HLS player. The build option `--disable-hls` removes it.

[Movian Go](https://github.com/czz/movian-go) also plays fragmented MP4 segments (playlists with `EXT-X-MAP`).

### DASH (Dynamic Adaptive Streaming)

Not supported by the C player: it has no DASH backend, and its bundled libav is built without the DASH demuxer. Use the provider's HLS address.

### RTSP

Not supported by the C player: no backend or file protocol accepts `rtsp://`.

### Icecast and Shoutcast radio

Put `icecast:` before the address. The address may be the stream itself or an `.m3u`, `.pls` or XSPF playlist; with several servers in a playlist one is picked at random. Song titles sent by the station are shown. This is for audio only: use an item of type `station`, not `videoparams`. Needs Movian built with Icecast support (on by default, `--disable-icecast` removes it).

```javascript
page.appendItem('icecast:https://example.com/live', 'station', {
  title: 'A station'
});
```

See [Audio and Radio](../guides/audio-and-radio.md).

### RTMP

Addresses start with `rtmp://` or `rtmpe://`:

```javascript
var videoparams = {
  sources: [{ url: 'rtmp://example.com/app/stream' }]
};
```

With librtmp (`--disable-librtmp` leaves it out) Movian plays H.264 or VP6 video with AAC or MP3 audio, and librtmp options can follow the address after a space, such as `live=1`. A build without librtmp passes `rtmp://`, `rtmpt://` and `rtmpe://` addresses to FFmpeg instead.

### BitTorrent

- `magnet:?xt=urn:btih:<hash>&tr=<tracker>` opens the list of files in the torrent. A magnet link without a tracker (`tr=`) is rejected
- `torrent:browse:<address>` does the same for the address of a `.torrent` file
- `torrent:video:<address>` plays the largest file of the torrent; `<address>` is a `.torrent` file or a `magnet:` link

```javascript
var videoparams = {
  sources: [{ url: 'torrent:video:http://example.com/movie.torrent' }]
};
```

Needs Movian built with BitTorrent support (on by default, `--disable-bittorrent` removes it).

## Adaptive Streaming

### Quality Selection

Quality switching happens in HLS only. Movian uses the `BANDWIDTH` values of the master playlist:

1. It starts with the variant listed first.
2. It measures how fast segments download.
3. Among the variants with the fewest errors so far it picks the highest one whose `BANDWIDTH` is below the measured speed. If there is none, it takes the lowest variant that is not excluded. It moves up only when at least 10 seconds are buffered, and moves down without that condition.
4. A variant that fails is avoided; three failures within a minute exclude it for a while.

Screen resolution and CPU speed are not taken into account, so a playlist should not offer more than the target device can decode. A variant that has a `CODECS` attribute without `avc1` in it is treated as audio only.

### Manual Quality Control

There is no key for a preferred bitrate. List separate files with their `bitrate`:
Movian plays the one with the highest value and does not switch to the others.

```javascript
var videoparams = {
  sources: [
    { url: "https://example.com/1080.mp4", mimetype: "video/mp4", bitrate: 5000000 },
    { url: "https://example.com/720.mp4", mimetype: "video/mp4", bitrate: 2500000 }
  ]
};
```

## Buffering

### Buffer Configuration

A plugin cannot set the buffer. The user sets **Video buffer size** in the video
playback settings: 48 MB by default, from 16 MB.

### Buffer States

There are no separate buffering states. While a stream is being opened the player shows a loading indicator; after that it is `play`, `pause` or `stop`. If the network is too slow and the buffer runs empty, playback waits for more data; Movian does not pause and refill the buffer first.

## Network Optimization

### Connection Settings

Neither the user nor `videoparams` can set timeouts or retry counts. The built-in values:

- HTTP connection timeout: 30 seconds (3 seconds for HLS segments, which also have a 3-second read timeout)
- A failed read of a file over HTTP is retried, up to 5 attempts; radio streams are not retried this way
- Default User-Agent: `Movian <system type> <version>`. An HLS radio station is played by FFmpeg, which sends its own, see [Audio and Radio](../guides/audio-and-radio.md)

A plugin can change the request headers, including the User-Agent, with an HTTP inspector. The inspector also applies to the requests the player makes:

```javascript
var io = require('native/io');

io.httpInspectorCreate('^https://media\\.example\\.com/', function(request) {
  request.setHeader('User-Agent', 'MyPlugin/1.0');
  request.proceed();
}, false);
```

### Bandwidth Management

- HLS: the variant follows the measured download speed (see Quality Selection)
- Video files, HLS and RTMP: reading stops while the buffer is full (**Video buffer size**) and resumes as data is played; HLS also stops at 60 seconds of buffered media
- A single file URL has one quality: nothing adapts it

## See Also

- [Media Pipeline](pipeline-architecture.md)
- [Codecs](codecs.md)
- [HTTP API](../plugins/api/http-api.md)
