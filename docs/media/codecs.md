# Codec Support

This document describes the audio and video codecs supported by the C version of Movian. The Go port has other hardware decoders, see [Movian Go](#movian-go).

## Video Codecs

### H.264 (AVC)

- **Support**: Full (software decoding on every platform)
- **Hardware Acceleration**: Linux (VDPAU), macOS and iOS (VideoToolbox; macOS also has a VDA fallback), Android (MediaCodec), Raspberry Pi, PlayStation 3, Allwinner/sunxi (Cedar)
- **Container**: MP4, MKV, TS, AVI
- **Profiles**: Baseline, Main, High; High 10 is not accelerated by VDPAU or PS3 and is decoded in software there

### H.265 (HEVC)

- **Support**: Full (software decoding on every platform; whether a given device is fast enough depends on its CPU)
- **Hardware Acceleration**: Android only (MediaCodec, if the device has an HEVC decoder)
- **Container**: MP4, MKV, TS
- **Profiles**: Main, Main 10

### VP9

- **Support**: Full
- **Hardware Acceleration**: Android only (MediaCodec)
- **Container**: WebM, MKV
- **Profiles**: Profile 0, Profile 2

### AV1

- **Support**: Not supported. The bundled FFmpeg has no software AV1 decoder, and Movian sets up no AV1 hardware path
- **Hardware Acceleration**: None
- **Container**: an AV1 track in MP4, WebM or MKV is recognised, but its video is not decoded

### MPEG-2

- **Support**: Full
- **Hardware Acceleration**: Linux (VDPAU), Android (MediaCodec), Raspberry Pi (if the firmware reports the MPEG-2 codec as enabled), PlayStation 3; not on macOS or iOS
- **Container**: MPEG-PS, MPEG-TS, VOB

### MPEG-4 Part 2

- **Support**: Full
- **Hardware Acceleration**: Linux (VDPAU, Simple and Advanced Simple profiles), Android (MediaCodec), Raspberry Pi
- **Container**: AVI, MP4, MKV

### Other Codecs

- **VC-1**: Full support
- **Theora**: Full support
- **VP8**: Full support

## Audio Codecs

### AAC

- **Support**: Full
- **Profiles**: LC, HE-AAC, HE-AACv2
- **Container**: MP4, MKV, TS

### MP3

- **Support**: Full
- **Bitrates**: All standard bitrates
- **Container**: MP3, MP4, MKV, AVI

### Opus

- **Support**: Full
- **Container**: WebM, MKV, Ogg

### FLAC

- **Support**: Full
- **Container**: FLAC, MKV, Ogg

### Vorbis

- **Support**: Full
- **Container**: Ogg, WebM, MKV

### AC-3 (Dolby Digital)

- **Support**: Full
- **Passthrough**: Linux with PulseAudio (automatic when the output device accepts it) and Raspberry Pi over HDMI ("AC3 Pass-Through" setting); not available with ALSA, on macOS, Android or PS3
- **Container**: MP4, MKV, TS

### E-AC-3 (Dolby Digital Plus)

- **Support**: Full
- **Passthrough**: Linux with PulseAudio only (automatic when the output device accepts it)
- **Container**: MP4, MKV, TS

### DTS

- **Support**: Full
- **Passthrough**: Linux with PulseAudio and Raspberry Pi over HDMI ("DTS Pass-Through" setting); not available elsewhere
- **Container**: MKV, TS

### Other Codecs

- **PCM**: Full support
- **ALAC**: Full support
- **WMA**: Full support
- **TrueHD**: Decoded to PCM in software; no passthrough
- **DTS-HD**: Decoded to PCM in software; with DTS passthrough only the DTS core is sent

## Hardware Acceleration

### Platform Support

| Platform | API | Codecs |
|----------|-----|--------|
| Linux (X11) | VDPAU | H.264, MPEG-1, MPEG-2, MPEG-4 Part 2, H.263, VC-1, WMV3 |
| macOS | VideoToolbox, VDA | H.264 |
| iOS | VideoToolbox | H.264 |
| Android | MediaCodec | H.264, H.265, VP8, VP9, MPEG-4, MPEG-1, MPEG-2 |
| Raspberry Pi | OpenMAX | H.264, MPEG-1, MPEG-2, MPEG-4, H.263, VP6, VP8, MJPEG, VC-1/WMV3, Theora (each only if the firmware reports it as enabled) |
| PlayStation 3 | Cell video decoder | H.264, MPEG-2 |
| Allwinner (sunxi) | Cedar | H.264 |

The C version has no Windows build and does not use VAAPI. Turn hardware decoding off under "Video playback": "Enable VDPAU" on Linux, "Hardware accelerated decoding" on Apple systems and Android.

### Codec Acceleration

| Codec | Linux (VDPAU) | macOS | Android | Raspberry Pi | PS3 |
|-------|---------------|-------|---------|--------------|-----|
| H.264 | ✓ | ✓ | ✓ | ✓ | ✓ |
| H.265 | ✗ | ✗ | ✓ | ✗ | ✗ |
| VP9 | ✗ | ✗ | ✓ | ✗ | ✗ |
| AV1 | ✗ | ✗ | ✗ | ✗ | ✗ |
| MPEG-2 | ✓ | ✗ | ✓ | ✓ | ✓ |

A ✓ means Movian has a hardware path; the device still has to support the profile and resolution.

### Movian Go {#movian-go}

[Movian Go](https://github.com/czz/movian-go), the Go port, brings a newer FFmpeg and other hardware decoders:

- **Linux**: VAAPI and NVDEC; VDPAU was removed
- **Windows**: D3D11VA and DXVA2
- **macOS**: VideoToolbox
- **Android**: MediaCodec, also for AV1 if the device has an AV1 decoder
- **Raspberry Pi**: OpenMAX

## Container Formats

### MP4

- **Video**: H.264, H.265, MPEG-4
- **Audio**: AAC, MP3, AC-3
- **Subtitles**: MOV text (tx3g), CEA-608 captions

### MKV (Matroska)

- **Video**: All supported codecs
- **Audio**: All supported codecs
- **Subtitles**: SRT, ASS/SSA, PGS, VobSub, DVB, and WebVTT written with the WebM codec IDs (`D_WEBVTT/...`)

### WebM

- **Video**: VP8, VP9 (an AV1 track is recognised but not decoded)
- **Audio**: Vorbis, Opus
- **Subtitles**: VTT

### AVI

- **Video**: MPEG-4, H.264, MJPEG
- **Audio**: MP3, PCM, AC-3

### MPEG-TS

- **Video**: H.264, H.265, MPEG-2
- **Audio**: AAC, MP3, AC-3
- **Subtitles**: DVB subtitles

## Codec Selection

### Automatic Selection

Movian does not compare codecs, performance or quality. For each stream it offers the stream to its decoders in a fixed order and uses the first one that accepts it:

1. The platform's hardware decoder, where there is one and it takes this codec. On Apple systems and Android the "Hardware accelerated decoding" setting turns it off.
2. The FFmpeg software decoder. On Linux, VDPAU is engaged inside this step when "Enable VDPAU" is on and the codec and profile are supported.

If a file has several video streams, the first one that gets a decoder is played.

### Manual Override

A plugin cannot force a codec: an entry of `sources` in `videoparams:` has only `url`,
`mimetype` and `bitrate`. The decoder is chosen from the stream.

## Performance Considerations

### CPU Usage

| Codec | Decode Complexity | Hardware path in Movian |
|-------|-------------------|-------------------------|
| H.264 | Medium | All platforms in the table above |
| H.265 | High | Android only; software elsewhere |
| VP9 | High | Android only; software elsewhere |
| AV1 | Very High | None: AV1 is not decoded |
| MPEG-2 | Low | Linux, Android, Raspberry Pi, PS3; software decoding is usually enough |

### Quality vs Performance

- **High Quality**: H.265
- **Balanced**: H.264, VP9
- **Low Overhead**: MPEG-2, MPEG-4

## Troubleshooting

### Codec Not Supported

Run Movian with debug output and open the file:

```bash
movian -d /path/to/file.mkv
```

Each stream is logged as `Stream #N: <description>`, followed by `Stream #N: Codec created` when a decoder accepted it. Add `--libav-log` to see FFmpeg's own messages. The set of decoders is fixed when Movian is built (bundled FFmpeg, `CONFIG_<NAME>_DECODER` in `<build directory>/libav/build/config.h`). `movian -h` prints the version.

### Hardware Acceleration Not Working

Enable debug logging:

```bash
movian -d
```

Then play the video and look for the lines of the hardware decoder:

- **Linux**: `VDPAU: Created accelerated decoder for ...` means VDPAU decodes this video. `Can't decode <codec> profile <N>` or `Unable to create decoder: <reason>` says why it does not. `Unable to create VDPAU device` at start-up means VDPAU is not available at all. With none of these lines, check that "Enable VDPAU" is on (a build without VDPAU does not show the setting)
- **macOS and iOS**: `VTB: Opened decoder` (on macOS also `VDA: Opened decoder`) means hardware decoding; `VTB: Failed to open -- <code>` is a refusal
- **Android**: `Unable to create Android decoder for <type>` is a refusal; for a hardware-decoded video **Show media info** shows `(Accelerated)` after the codec

### Audio/Video Sync Issues

Adjust **Audio delay**: in the player's audio settings for the current video, or for everything under "Audio settings". You can also select another audio track. If the picture stutters, try turning hardware decoding off under "Video playback" ("Enable VDPAU" or "Hardware accelerated decoding").

## See Also

- [Media Pipeline](pipeline-architecture.md)
- [Streaming](streaming.md)
- [Performance Optimization](../guides/performance-optimization.md)
