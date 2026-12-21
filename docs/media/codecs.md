# Codec Support

No single codec matrix applies to C Movian 6, M7, Movian Go and console
forks. A container can hold several different codecs. Seeing MKV or MP4
open does not identify the decoder, or show that every track works.

## Video Codecs

| Inspect | Why it matters |
| --- | --- |
| Codec and profile, such as H.264 or HEVC Main 10 | A hardware path may not support the entire codec family |
| Resolution, frame rate and bit depth | Can change the available decoder and real-time cost |
| Pixel format and HDR/colour metadata | Successful decode is not the same as correct presentation |
| Container/transport | A demux or timeline failure can look like a codec problem |

## Audio Codecs

Record the selected stream and output configuration. Stereo downmix,
multi-channel routing and passthrough are different outcomes. A receiver
showing a format name does not prove correct channels or synchronization.
Use a stereo AAC local control; test your required multichannel or
passthrough case separately.

## Hardware Acceleration

The C tree includes target-specific decoders such as [VideoToolbox](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/video/vtb.c)
and [VDPAU](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/video/vdpau.c). This is source presence only, not an
enablement or device support claim. Check the specific build, device,
drivers and log. In a bug report cite the decoder actually selected.
Do not estimate playback FPS or memory from the fact that a decoder exists.

## Container Formats

Document container, audio/video tracks separately, and whether an
embedded or external subtitle is enabled. Start with a known local
H.264/AAC MP4, then keep the same encoded content while varying transport
where possible. Switch one requirement at a time when isolating
failures. [Playback checklist](streaming.md) · [media pipeline](pipeline-architecture.md).
