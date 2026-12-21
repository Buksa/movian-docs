# Media Pipeline Architecture

## Data Flow

```text
Video row → open playback URI → select backend
           → file/network input → demux → packet queues
           → decode → clock and frame ordering → audio/video output
```

The stages are conceptual. A filesystem or network transport can also
feed a demuxer; not every source uses the same backend, and selecting a
backend is not the same as selecting a decoder. An OSD overlay can
display player state but cannot establish which stage is blocked.

## Pipeline Components

| Stage | What to isolate | Reviewed C entry points |
| --- | --- | --- |
| Source | Does the same content work locally? | [File access](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/fileaccess/fileaccess.c), [video playback](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/video/video_playback.c) |
| Demux/backend | Does HLS fail when a local MP4 succeeds? | [Libav glue](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/libav.c), [HLS backend](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/backend/hls/hls.c) |
| Buffers/codec | Are packets arriving and frames being decoded? | [Media queue](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/media/media_queue.c), [codec API](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/media/media_codec.h) |
| Clock/output | Do audio, position, and shown frames move? | [Video decoder](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/video/video_decoder.c), [media core](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/media/media.c) |

Go implements these concerns in its own [backend](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/backend),
[media](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/media) and [video](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/video) packages.
Do not translate C symbols or assume the same hardware backend.

## Synchronization

Playback timestamps and the reported current position are different
observations. A stream can visibly play while position reporting or
resume remains wrong. Use one finite sample to test seek/reopen and a
separate live sample to test uninterrupted playback. Do not report a
passing live test as a VOD resume pass.

## Debugging

Use a consistent reporting sequence: container and stream transport,
first decoded picture, first audio, clock movement, seek, EOF or Back,
then reopen. Compare settings and builds one change at a time.
[Practical playback test](streaming.md) · [codec checklist](codecs.md).
