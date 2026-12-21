# Actions on an existing item

`require('movian/itemhook').create(conf)` reads `itemtype`, `title`, `icon` and `handler`. The handler receives the item property and a navigation object. Its `openURL(url)` only sends an event when a navigator is available. It is not a global page method. The returned hook has `destroy()`. Test with and without the expected item context.

[Read `movian/itemhook`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/itemhook.js#L7)

[Worked example](../../guides/page.redirect_vs_openurl.md)
