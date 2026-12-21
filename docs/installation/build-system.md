# Build the component you need

| Task | Component |
| --- | --- |
| Develop Linux C player or analyzer | Target the [C configure and Makefile](https://github.com/Buksa/movian/tree/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50). The configured C checkout exposes `make movian-analyze`. |
| Build the Go player | Follow [Movian Go BUILDING.md](https://github.com/czz/movian-go/blob/master/BUILDING.md) at your intended tag. |
| Build native mdev | [DevKit](https://github.com/Buksa/movian-devkit): use its Go version and `go build -o mdev ./cmd/mdev`. |
| Generate the documentation site | [Documentation gate](../tests/README.md); no Movian runtime required. |

Do not combine prerequisites from old C distro recipes with a Go or
console build. Identify the exact executable you tested and distinguish
a native run from cross-compilation.
