# Architecture by runtime

The original C implementation organizes navigation and the UI around a
tree of properties. Plugins publish pages and items; GLW views subscribe
to properties and turn them into a layout. The file-access and media
layers handle sources and playback. These concepts are useful in both
families, but implementation details are not interchangeable.

- **C Movian:** consult the matching core for
  [properties](https://github.com/Buksa/movian/tree/movian6/src/prop),
  [GLW](https://github.com/Buksa/movian/tree/movian6/src/ui/glw), and
  [Duktape plugin bindings](https://github.com/Buksa/movian/tree/movian6/src/ecmascript).
  Do not assume that an M7 binary has the exact code of the public Movian 6
  source tree or that the old original source matches either fork.
- **Movian Go:** Go packages under
  [internal](https://github.com/czz/movian-go/tree/master/internal)
  implement runtime behavior, with goja for JavaScript. Start with
  [the Go README](https://github.com/czz/movian-go) and
  [plugin notes](https://github.com/czz/movian-go/blob/master/PLUGINS.md).
  C lifecycle probes, allocators and thread diagrams are not Go references.
- **Development tooling:** the [SDK](../guides/current-devkit.md) and
  [DevKit](https://github.com/Buksa/movian-devkit) run on the host and are
  not player subsystems.

See [runtime lifecycle](lifecycle.md) for the distinctions between process,
page and playback state. For deeper internals use the specific runtime's
source or Git history, not a cross-variant architecture index.
