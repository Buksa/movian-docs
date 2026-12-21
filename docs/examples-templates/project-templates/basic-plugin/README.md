# Two screens without a network

Save [plugin.json](plugin.json) + [main.js](main.js) together. From that folder after [setup](../../../guides/devkit.md):

```sh
mdev check js --core "$CORE" main.js
mdev run --name basic --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" -p .
mdev open --name basic docsbasic:start
mdev shot --name basic --out ../basic.png
```

Expect **My shelf** with one **Forest** row. Open `mdev open --name basic docsbasic:forest` and check the return link. Stop with `mdev stop --name basic`. For your own copy [change the ID](../../../guides/building-first-plugin.md).
