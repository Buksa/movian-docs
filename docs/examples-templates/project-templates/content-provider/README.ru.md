# Локальный поиск и отдельный HTTP-запрос

Сохраните рядом [plugin.json](plugin.json) + [main.js](main.js). После [настройки](../../../guides/devkit.md) из этой папки:

```sh
mdev check js --core "$CORE" main.js
mdev run --name trees --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" -p .
mdev open --name trees docsprovider:start
mdev shot --name trees --out ../trees.png
```

## Поиск без сети

Ожидаются Oak, Pine и строка сетевого запроса. Стартовый маршрут передаёт в `appendTrees` пустую строку для вывода обоих деревьев. `new page.Searcher` передаёт туда поисковый запрос. В поиске плеера проверьте раздел **Tree catalog**: `oak` находит только Oak, `zzz` — ничего. Строка Oak ведёт на `docsprovider:Oak`.

## По желанию: сеть

С параметром `{noFail: true}` обработчик может проверить статус ответа. Для 403 с телом ответа ожидается **Request failed**. При исключении во время запроса или некорректном JSON — **Cannot load sample**.

Только переход `mdev open --name trees docsprovider:remote` или выбор сетевой строки запрашивает публичную запись JSONPlaceholder. Нужен заголовок или ошибка, не вечная загрузка. Остановка: `mdev stop --name trees`. Команда `node scripts/test_templates.js` из корня справочника имитирует ответы и ошибки, не проверяет сайт и экран поиска.
