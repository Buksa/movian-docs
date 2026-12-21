# Read HTML without a browser DOM

```js
var html = require('movian/html');
var doc = html.parse('<a href="/film">Film</a>');
var links = doc.root.getElementsByTagName('a');
var attr = links.length && links[0].attributes.getNamedItem('href');
var href = attr ? attr.value : '';
```

The wrapper exposes `document` and `root`. Both `getElementByTagName` and `getElementsByTagName` refer to the same list method. Test an empty page and a missing attribute. Do not assume third-party selector helpers are installed.

[Read `movian/html`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/html.js#L35)

[Worked example](../../guides/http-networking.md)
