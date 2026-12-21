# Four views, one set of data

Each view uses [fixture.json](fixture.json). It supplies a page title and three rows whose URLs belong to the [offline catalog](../../guides/plugin-lab.md). Keep the standard flat skin for this exercise.

| Download | What to look for |
| --- | --- |
| [basic-layout.view](basic-layout.view) | A fixed heading above the title **Weekend walks**. Change only the title in the JSON and preview again. |
| [lists-and-grids.view](lists-and-grids.view) | The same three names in a list and a two-column grid. The last grid row has one item. |
| [text-and-images.view](text-and-images.view) | A folder above the title. The icon comes from the flat skin, not the fixture. |
| [interactive-elements.view](interactive-elements.view) | Each row can take focus. Activate the selected one to open its detail route. |

## Preview a single file

After [DevKit setup](../../guides/devkit.md), use Bash in the handbook checkout. Copy the files into a new **plugin folder**: the preview helper needs the view and JSON inside the directory passed with `-p`. Stop at the first error.

```sh
mkdir view-lab
cp docs/plugins/examples/lab/{main.js,plugin.json} view-lab/
cp docs/ui/examples/{*.view,fixture.json} view-lab/
cd view-lab
mdev check views --core "$CORE" *.view
mdev run --name views --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" -p .
mdev preview --name views --fixture fixture.json --shot --out layout.png basic-layout.view
mdev stop --name views
```

Open `layout.png`. In `basic-layout.view`, `$self.model.metadata.title` reads the page title. In the list, `cloner` repeats its block for each node: inside it `$self.metadata.title` reads that row's title instead.

## Compare the others

Repeat the `run`, `preview` and `stop` lines, replacing `basic-layout.view` with the next filename and `layout.png` with a fresh picture name. Use one preview per launch: DevKit removes earlier preview files, so an older page can report a missing file.

For `interactive-elements.view`, use `rows.png` and run these commands **before stopping**. Allow the page to change before the shot.

```sh
mdev key --name views Activate
mdev shot --name views --out detail.png
mdev stop --name views
```

Compare `rows.png` and `detail.png`. Sending an action does not prove that the route opened. Look for a detail title and **Return to catalog**. The brightness cue uses `isNavFocused()`, which needs keyboard mode; sending `Activate` alone does not prove the cue is visible.

In a public C build on Xvfb, the previews showed both headings, three names in each layout and the folder icon. Activating the first row opened **Alpha** with **Return to catalog**. This is not a test of your M7 build. For a separate home screen try the [minimal skin](../theming/examples/minimal-skin/README.md).
