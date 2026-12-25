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

### DASH (Dynamic Adaptive Streaming)

Not supported by the C player: it has no DASH backend, and its bundled libav is built without the DASH demuxer. Use the provider's HLS address.

### RTSP

Not supported by the C player: no backend or file protocol accepts `rtsp://`.

## Adaptive Streaming

### Quality Selection

Movian automatically selects appropriate quality based on:

- Available bandwidth
- Screen resolution
- CPU capabilities
- Buffer status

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

- **Buffering**: Loading initial data
- **Playing**: Sufficient buffer
- **Rebuffering**: Buffer depleted

## Network Optimization

### Connection Settings

- Connection timeout
- Read timeout
- Retry attempts
- User agent

### Bandwidth Management

- Adaptive bitrate selection
- Buffer-based throttling
- Network condition monitoring

## See Also

- [Media Pipeline](pipeline-architecture.md)
- [Codecs](codecs.md)
- [HTTP API](../plugins/api/http-api.md)
