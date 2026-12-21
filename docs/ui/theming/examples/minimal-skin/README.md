# A one-screen skin

This is a separate home screen, not a plugin or a replacement for all of flat. It has one action and no catalog navigation or playback controls. Keep the three files in this layout:

- [universe.view](universe.view) is the entry point. Its `container_z` layers the home screen over the background.
- [theme.view](theme.view) defines `Backdrop()`. The entry point imports the definition and calls it once.
- [pages/home.view](pages/home.view) is included inside the container. `activate` toggles a local property and `select` chooses the second caption.

## Try it separately

After [setup](../../../../guides/devkit.md), start from the handbook checkout. Use a new session on the private display. Run one line at a time and allow each screen to settle before taking its picture.

```sh
cd docs/ui/theming/examples/minimal-skin
mdev check views --core "$CORE" --skin "$PWD" universe.view theme.view pages/home.view
mdev run --name mini --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" --skin "$PWD"
mdev shot --name mini --out home.png
mdev key --name mini Activate
mdev shot --name mini --out forest.png
mdev stop --name mini
```

Compare the two images. On the public C build under Xvfb, **My shelf** stayed in place on a dark blue background; **Press OK for details** changed to **Forest**. Use the ordinary skin for [plugin previews](../../../examples/README.md). There is no need to overwrite player files.
