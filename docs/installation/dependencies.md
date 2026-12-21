# Dependencies by feature

Dependency names differ by OS and distribution. Read configure results
for C and the dependency definitions in the Go checkout for Go.
Do not install an unversioned bundle from another distro.

| Feature | Look for |
| --- | --- |
| C desktop rendering | Development libraries requested by the configured UI/frontend |
| Audio | ALSA/PulseAudio on relevant Linux targets, or platform audio subsystem |
| Discovery | Optional multicast/service discovery dependencies selected by the build |
| Video acceleration | The feature-specific headers/driver and an on-device decode check |
| Go media backend | The pinned FFmpeg build for the target architecture |
| Go desktop/window backend | Supported GLFW and platform graphics libraries |
| Plugin offline checks | C-provided `movian-analyze`, not Node modules |

Install or disable only the feature that configure identifies. A system
library mapping compiled for another architecture cannot be reused.
[Build selection](build-system.md) · [Troubleshooting](troubleshooting.md).
