# A view parses but shows nothing

Use [the catalog preview](plugin-lab.md). Check the exact file with `mdev check views --core "$CORE" views/title.view`. First give the label a literal `caption: "Test";`. Preview it. Then restore `$self.model.metadata.title` and change only the fixture title. Preview again with a new output file. If only the first worked, inspect the fixture and property scope before changing layout.

A screenshot is not proof of focus. Test the actual route and Back separately.
