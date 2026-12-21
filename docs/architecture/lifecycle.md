# Runtime lifecycle for plugin authors

Treat player startup, page construction, playback, Back, plugin reload,
and process shutdown as separate transitions. A discovered HTTP port
does not imply that the navigator and first frame are ready. A new
page may exist before its provider call finishes. Measure the state at
each transition instead of inserting a fixed delay.

Use the [plugin lifecycle](../plugins/lifecycle.md) for ordinary changes.
The DevKit [port ledger](https://github.com/Buksa/movian-devkit/blob/main/docs/PYTHON-PORT.md)
documents collector and process evidence; Linux C GDB artifacts are
not automatically meaningful on Go, and a trace collected during
startup does not prove reload or shutdown balance.
