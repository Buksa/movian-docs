# Building your first plugin

Start with a manifest and one service/route, with no provider credentials,
network or custom skin. Set `"apiversion": 2`, choose a stable ID and point
`file` at a real JS file. Use ES5-compatible JavaScript and the current
`movian/*` API wrappers.

```js
var pages = require('movian/page');
var service = require('movian/service');
var start = Plugin.id + ':start';

service.create('First plugin', start, 'video', true);

new pages.Route(start + '$', function (page) {
    page.type = 'directory';
    page.metadata.title = 'My first plugin';
    page.loading = false;
});
```

An empty directory is intentional here: verify it loads and does not spin
forever. The complete [offline lab](plugin-lab.md) has a manifest, entry
file, data, detail/error routes and a view/fixture; copy that example for
your first runnable plugin. Use [DevKit](devkit.md) to launch it in a
fresh profile rather than copying it into your regular installation.

Next add a small saved response and test parsing without the network.
Check the UI only after the data path works with stock rows. When
distributing, put `plugin.json` at the archive root and exercise the
actual ZIP in another clean profile.
