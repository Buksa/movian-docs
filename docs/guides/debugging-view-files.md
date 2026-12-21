# Check and preview a view

From the offline example's plugin root, run the C analyzer first. Then
start a named player and request a fixture render.

```sh
mdev check views --core /absolute/path/to/movian
mdev run --name view-demo --core /absolute/path/to/movian -p .
mdev preview --name view-demo --fixture views/fixture.json \
  --shot --out /tmp/movian-view-demo.png views/title.view
mdev stop --name view-demo
```

An existing output file may be refused; choose a new filename instead
of overwriting results. Keep the view and fixture within the session's
plugin roots and leave ACLs on. Use a built runtime, an existing display,
and an owned named session. The sample should show the fixture title.
A screenshot confirms pixels, not navigation. On the real route also
test focus, scaling, text direction, missing assets and closing the page.

Analyzer messages identify syntax/load/include failures; they cannot
establish whether a property has the expected value. Inspect session
properties and runtime logs for blank but syntactically valid views.
