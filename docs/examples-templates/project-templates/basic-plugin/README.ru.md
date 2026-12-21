# Два экрана без сети

Сохраните рядом [plugin.json](plugin.json) + [main.js](main.js). После [настройки](../../../guides/devkit.md) из этой папки:

```sh
mdev check js --core "$CORE" main.js
mdev run --name basic --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" -p .
mdev open --name basic docsbasic:start
mdev shot --name basic --out ../basic.png
```

Нужна одна строка **Forest** на экране **My shelf**. Выполните `mdev open --name basic docsbasic:forest` и проверьте ссылку возврата. Остановка: `mdev stop --name basic`. Для своей копии [смените ID](../../../guides/building-first-plugin.md).
