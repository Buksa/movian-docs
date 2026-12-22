# Package only what you tested

From the two-file `my-shelf` folder, use a **new** archive: `zip ../my-shelf.zip plugin.json main.js`. Inspect it with `unzip -l ../my-shelf.zip`. Expect exactly two files at the root, not a folder containing them. For other projects include all referenced views, modules and artwork. Never include profiles, logs or credentials.

Extract to an empty directory and repeat [the route checks](building-first-plugin.md) with that directory as `-p .` and a fresh name. This tests extracted files, **not** installation through a store. Keep the last working archive until you verify the update.
