# Open a page and add rows

`new page.Route(pattern, handler)` takes a regular expression string, not a wildcard. [Native routing](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ecmascript/es_route.c#L109) adds a leading anchor if absent. End exact matches with `$`. The first callback argument is a page, followed by captures.

```js
var page = require('movian/page');
new page.Route('shelf:item:(oak|pine)$', function (p, name) {
    p.type = 'directory';
    p.metadata.title = name;
    p.appendItem('shelf:start', 'directory', {title: 'Return'});
    p.loading = false;
});
```

Register `shelf:start` separately. `appendItem(url, type, metadata)` attaches a node and returns an item. To report failure call `p.error(message)` and return: it clears loading and sets `openerror`.

## More results

Append the first batch yourself. Assign `p.paginator` only if more remain. On demand the synchronous callback returns whether **another** batch remains, not whether this batch added rows. `asyncPaginator` takes precedence and needs an explicit `p.haveMore(boolean)`. See [demand handling](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js#L222-L278).

## Search

`new page.Searcher(title, icon, function (p, query) { ... })` supplies a result page and the search text. Append matches to that page. Test no matches as well as one match in the [provider](../../examples-templates/project-templates/content-provider/README.md).

[Read `movian/page`](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js#L453)

[Worked example](../../guides/plugin-lab.md)
