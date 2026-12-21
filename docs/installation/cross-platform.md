# Cross-platform build and plugin testing

For a runtime build, identify build host, target triple or ABI, compiler,
FFmpeg target and packaging mechanism. Keep output separate by target so
a cached host library cannot accidentally satisfy a target dependency.
Use the exact build instructions for the selected release. Be honest
about whether the artifact compiled, linked, installed, or ran.

For plugin compatibility, use the **same source and golden fixture** on
each target. In practice:

1. Run the C analyzer once as a syntax floor for shared ES5.
2. Launch each player and open a deterministic route. Capture model title,
   expected rows and terminal loading state.
3. Test Back, remote/keyboard focus and artwork. Compare real render
   output, not just a property tree.
4. Test decode and resume on actual hardware if the plugin advertises
   playback support. Record the selected decoder and source characteristics.

Consult [runtime selection](README.md) and [DevKit platform notes](../guides/devkit.md).
