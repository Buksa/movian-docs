# Media Pipeline Architecture

This document describes the media playback pipeline of the C version of Movian.

## Overview

Movian's media pipeline handles the complete flow of media data from source to output, including:

- Media source handling (files, streams, network)
- Demuxing and container parsing
- Codec selection and decoding
- Audio/video synchronization
- Output rendering

## Pipeline Components

### Media Source Layer

Handles various input sources:

- **Local Files**: Direct file system access
- **Network Streams**: HTTP/HTTPS (including WebDAV), FTP, SMB, HLS, RTMP, Icecast, HTSP (Tvheadend) and BitTorrent; which of these exist depends on how Movian was built
- **Plugin Sources**: URLs that plugins pass to the player, see [Custom Sources](#custom-sources)

### Demuxer Layer

Parses container formats:

- MP4/MOV
- MKV/WebM
- AVI
- MPEG-TS
- And more...

### Decoder Layer

Decodes audio and video streams:

- **Video Codecs**: H.264, H.265, VP9, MPEG-2, MPEG-4, etc. (AV1 is not decoded)
- **Audio Codecs**: AAC, MP3, Opus, FLAC, etc.
- **Hardware Acceleration**: Platform-specific (VDPAU, VideoToolbox, VDA, MediaCodec, OpenMAX, ...)

### Synchronization

Maintains audio/video sync:

- PTS (Presentation Time Stamp) management
- Clock synchronization
- Buffer management

### Output Layer

Renders to display and audio devices:

- **Video Output**: GLW on OpenGL, OpenGL ES (Raspberry Pi, Android) or RSX (PlayStation 3)
- **Audio Output**: Platform audio APIs

## Data Flow

```
Source → Demuxer → packet queues → Decoder → Output
                   (video, audio)              (video frames are timed
                                                against the audio clock)
```

## Implementation Details

### Source Code References

Key files in the media pipeline:

```
src/media/
├── media.c              # Media pipe: creation, configuration, pause reasons
├── media_queue.c        # Video and audio packet queues
├── media_buf.c          # Packet buffers
├── media_codec.c        # Decoder selection
├── media_track.c        # Audio and subtitle track lists
├── media_event.c        # Playback events (pause, seek, volume, tracks)
└── media_settings.c     # Per-video settings

src/video/video_decoder.c      # Video decoder thread
src/audio2/audio.c             # Audio decoder thread and output drivers' common part
src/ui/glw/glw_video_common.c  # Frame timing and A/V sync for the GLW renderer
src/backend/                   # Protocol backends: hls, rtmp, icecast, htsp, bittorrent, dvd
src/fileaccess/fa_video.c      # Demuxing of files and HTTP streams
```

### Media Context

The media pipe (`media_pipe_t`, `src/media/media.h`) holds the state of one playback. An excerpt:

```c
typedef struct media_pipe {
  /* ... */
  unsigned int mp_buffer_current; // Bytes current queued (total for all queues)
  unsigned int mp_buffer_delay;   // Current delay of buffer in µs
  unsigned int mp_buffer_limit;   // Max buffer size
  /* ... */
  hts_mutex_t mp_mutex;
  hts_cond_t mp_backpressure;

  media_queue_t mp_video, mp_audio;
  /* ... */
  hts_mutex_t mp_clock_mutex;
  int64_t mp_audio_clock;
  /* ... */
  int mp_avdelta;           // Audio vs video delta (µs)
  int mp_svdelta;           // Subtitle vs video delta (µs)
  /* ... */
} media_pipe_t;
```

## Playback States

### State Machine

```
play ⇄ pause
  └──→ stop
```

The media property `global.media.current.playstatus` is one of:

- **play**: Active playback
- **pause**: Playback held. `global.media.current.pausereason` holds a text; the player can be held by the user, by the system, by a DVD, or while HLS streams are being aligned
- **stop**: Playback was stopped

There is no separate buffering state.

## Buffer Management

### Queue System

Demuxed, still compressed packets wait in two queues of the media pipe:

- **Video queue**: video and subtitle packets
- **Audio queue**: audio packets

Decoded video frames are held by the renderer in a small set of surfaces (up to 10 in the GLW renderer); the video decoder waits when none is free.

### Buffer Levels

Both queues share one byte limit:

- video files, HLS, RTMP and live TV over HTSP: the **Video buffer size** setting under "Video playback" (48 MB by default, at least 16 MB; the maximum is 128 MB, less on small devices)
- audio files, radio and DVD: 1 MB

When the limit is reached, the demuxer waits until a decoder takes a packet (it goes on adding packets while the video or the audio queue holds fewer than 5). Live TV over HTSP is the exception: it never waits for space.

## Synchronization

### Clock Management

The audio clock is the master:

1. The audio output records which timestamp is being played and when.
2. The GLW video renderer extrapolates that clock to the time of the frame it is about to show and compares the two. Small differences are corrected by showing frames a little longer or shorter; when the difference exceeds about 0.1 s it holds the current frame or drops one. At 30 s or more it does not try to correct.
3. The "Audio delay" setting shifts the audio clock used for this comparison.

After a seek or flush, video is not corrected until audio from the same position is playing.

### PTS Handling

```
Packet PTS → Decode → Frame PTS → Display Time
```

## Hardware Acceleration

### Supported APIs

- **Linux (X11)**: VDPAU
- **macOS**: VideoToolbox, VDA
- **iOS**: VideoToolbox
- **Android**: MediaCodec
- **Raspberry Pi**: OpenMAX
- **PlayStation 3**: Cell video decoder
- **Allwinner (sunxi)**: Cedar

The C version has no Windows build and does not use VAAPI. See [Codecs](codecs.md) for the codecs each one handles, and [Movian Go](codecs.md#movian-go) for the decoders of the Go port.

### Acceleration Flow

```
Encoded Data → HW Decoder → GPU Memory → Display
```

## Error Handling

### Recovery Strategies

- **Decode Errors**: the packet that fails is skipped and decoding continues with the next one
- **Read Errors**: an error while reading a file or HTTP stream ends playback as if the end had been reached (the file layer may retry before it reports the error)
- **Buffer Underrun**: playback waits for more data; Movian does not pause and refill the buffer first
- **Sync Loss**: the renderer holds or drops frames until video matches the audio clock again

## Performance Optimization

### Threading

- The demuxer, the video decoder and the audio decoder each run in their own thread; frames are drawn by the UI thread
- The packet queues are protected by a mutex and condition variables
- The FFmpeg software video decoder is given as many threads as the machine has CPU cores (2 on PlayStation 3), except for H.264 while "Enable VDPAU" is on

### Caching

- Metadata caching
- Thumbnail caching
- Codec, language and other stream details of files already examined

## Plugin Integration

### Custom Sources

A plugin normally gives Movian a URL to open: a plain media URL, or a `videoparams:` URL that lists the source and subtitles (run this inside a route):

```javascript
page.type = 'video';
page.source = 'videoparams:' + JSON.stringify({
  title: 'Video Title',
  sources: [{ url: 'http://example.com/video.mp4', mimetype: 'video/mp4' }]
});
```

To supply the bytes itself, a plugin registers its own address scheme with `native/faprovider`; [Audio and Radio](../guides/audio-and-radio.md) has a complete example.

### Metadata

Plugins can provide metadata:

```javascript
page.appendItem(url, 'video', {
  title: "Video Title",
  duration: 3600  // seconds
});
```

Codec and resolution are read from the stream; a plugin does not set them.

## Debugging

### Enable Debug Logging

```bash
movian -d
```

### Useful Logs

With `-d` the log shows each stream of the file, decoder messages and errors. Buffer fill, codec and A/V difference are shown on screen by **Show media info** in the player's sidebar. To log the A/V difference of every frame, turn on "Log AV-diff stats" under "Developer settings".

## See Also

- [Codecs](codecs.md)
- [Streaming](streaming.md)
- [Audio/Video UI](audio-video-ui.md)
- [OSD System](osd-system.md)
