# Contributing to Movian documentation

Start from master. Put practical explanations and complete examples in
the site rather than delegating the next step to external Markdown.
Source links are valuable when they identify the runtime and concrete
signature or implementation. Keep history/benchmarks scoped.

Run `make test` before review. For a runtime-specific claim, include the
exact revision/platform and expected and actual results. A C parser and a
Node fake host are not evidence of a live render, install or decoder.

- [Documentation standards](docs/meta/documentation-standards.md)
- [Reviewed source versions](docs/meta/source-references.md)
- [Verification](docs/tests/README.md)
