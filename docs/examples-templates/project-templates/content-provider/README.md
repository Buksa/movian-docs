# Search locally, fetch on demand

Save [plugin.json](plugin.json) + [main.js](main.js) together. After [setup](../../../guides/devkit.md), from that folder:

```sh
mdev check js --core "$CORE" main.js
mdev run --name trees --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" -p .
mdev open --name trees docsprovider:start
mdev shot --name trees --out ../trees.png
```

## Search without HTTP

Expect Oak, Pine and an online row. The start route passes an empty string to `appendTrees` to show both trees. `new page.Searcher` passes the actual query to the same function. In player search, look under **Tree catalog**: `oak` should yield Oak only, `zzz` neither. The matching row opens `docsprovider:Oak`.

## Optional online check

`{noFail: true}` lets the route inspect a returned HTTP error. A 403 with a body should show **Request failed**. A thrown request or invalid JSON shows **Cannot load sample**.

Only `mdev open --name trees docsprovider:remote` or selecting the online row requests a public JSONPlaceholder post. Expect its title or an error, never an endless spinner. Stop with `mdev stop --name trees`. `node scripts/test_templates.js` from the docs checkout simulates success and failure; it does not contact the site or test the search UI.
