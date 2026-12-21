# Troubleshooting by layer

- **Installation:** distinguish player, SDK shim, DevKit binary and C
  analyzer. They are four different artifacts. See
  [runtime selection](../installation/README.md) and
  [SDK setup](../guides/current-devkit.md).
- **Plugin:** start with a manifest at the ZIP root, confirm loader logs,
  then exercise one local route. See [plugin debugging](../guides/debugging-plugins.md).
- **GLW:** isolate parser, model and rendering in that order. See
  [view debugging](../guides/debugging-view-files.md).
- **Playback:** isolate the URL, transport, container, codecs, decoder
  and clock. See [playback verification](../media/streaming.md).
- **Regression reports:** include exact build IDs, platform, expected
  versus observed result and steps that work with fake data where possible.
