# Threading Model

For the high-level concurrency overview, see [Threading Model and
Concurrency](threading.md). This page is for diagnosing one failure
without guessing what thread owns it.

## Thread Communication Patterns

| Symptom | Compare these two observations |
| --- | --- |
| HTTP request is finished, UI still waits | Page loading state and final UI property update |
| Back is responsive but old cards appear later | Request generation at dispatch and page ownership at callback |
| Playback seek is accepted but picture stalls | Media queue/decoder progress and position on screen |
| File or network listener accepts connections but no menu appears | I/O availability and readiness of frame/navigation |
| Repeated opens leave more work running | Resource counts after the same close/reopen cycle at a reproducible settle point |

## Debugging

Capture the original action sequence and a matching no-change control.
For C, correlate phase, queue state and actual thread stacks;
for Go, look at its own event dispatch and goroutine evidence.
Use [DevKit](../guides/devkit.md) with an owned runtime where appropriate.
No fixed worker count, recommended priority value or globally portable
lock order is specified here.
