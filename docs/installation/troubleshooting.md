# Installation troubleshooting

| Symptom | Diagnose | Do not assume |
| --- | --- | --- |
| Configure cannot find a library | Read the first configure error, selected frontend, pkg-config module and correct architecture. | An optional dependency can never matter. |
| A binary launches but resources or modules are missing | Check working directory, bundle extraction, data root and asset files. | The network or plugin route is the first problem. |
| `mdev` is missing | Check which executable or SDK shim is on PATH and which DevKit the SDK pinned. | Installing the player installs DevKit. |
| Offline checks cannot find an analyzer | Build `movian-analyze` in the C checkout or give an explicit binary. | Go's binary can parse C GLW source. |
| Session starts without UI readiness | Check the reported log, display, port and startup route. | A live PID, HTTP listener or debugger trace is UI readiness. |
| No video or audio | Check one known local file, active decoder, output device and relevant runtime flags. | The codec follows from the filename. |

Capture the build identifier, host OS/ABI, command and first error.
Avoid posting a private profile path or unredacted logs. For reproducible
route or GLW diagnosis, see the [debugging guide](../guides/debugging-plugins.md).
