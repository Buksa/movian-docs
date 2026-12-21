# Первый плагин с ИИ: «Моя полка»

## 1. Поставьте маленькую задачу

Закончите [подготовку](devkit.md). В папке `movian-work` отправьте агенту:

> Скопируй только plugin.json и main.js из movian-docs/docs/examples-templates/project-templates/basic-plugin в новую папку my-shelf. Сделай полку без сети с названием My shelf и идентификатором myshelf. Единственная строка Forest открывает myshelf:forest с заголовком Forest и ссылкой на myshelf:start. Название сервиса и главного экрана — My shelf. Используй ES5, API v2, require('movian/page'), new page.Route и movian/service. Не добавляй сеть, настройки и свой вид. Покажи оба файла и остановись до запуска.

Без копии справочника сохраните [plugin.json](../examples-templates/project-templates/basic-plugin/plugin.json) и [main.js](../examples-templates/project-templates/basic-plugin/main.js) в новой папке и попросите те же изменения на месте.

## 2. Сверьте надписи

`plugin.json` — паспорт плагина. Найдите `"id": "myshelf"`, `"file": "main.js"` и `"apiversion": 2`. В `main.js` найдите названия экранов. **Маршрут** — адрес, который открывает экран. Сервис ведёт на `myshelf:start`, а строка Forest — на второй адрес. Если появились другие файлы, попросите объяснить зачем.

## 3. Посмотрите результат

Из `movian-work` попросите агента выполнять по одной строке. При ошибке или неготовой сессии остановитесь. При повторе выберите новые имена снимков.

```sh
cd my-shelf
mdev check js --core "$CORE" main.js
mdev run --name shelf --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" -p .
mdev open --name shelf myshelf:start
mdev props --name shelf global/navigators/current/currentpage/model/metadata
mdev shot --name shelf --out ../shelf.png
mdev open --name shelf myshelf:forest
mdev shot --name shelf --out ../forest.png
mdev log --name shelf --tail 40
```

Откройте оба снимка сами. Сначала нужен список `directory` с заголовком **My shelf** и строкой **Forest**, затем **Forest** со строкой возврата. Сравните заголовок из дерева свойств (данных плеера) со снимком. Прямой переход проверяет адрес, но не выбор строки пультом. При ошибке [найдите причину](debugging-plugins.md) и остановите свою сессию.

## 4. Измените одну надпись

Оставив карточку открытой, попросите: **Переименуй только строку Forest в Pine forest. Адрес и заголовок карточки не меняй.** Затем:

```sh
mdev reload --name shelf --js
mdev open --name shelf myshelf:start
mdev shot --name shelf --out ../changed.png
mdev stop --name shelf
```

Сравните `shelf.png` и `changed.png`. Если перезагрузка не удалась, остановите плеер, запустите заново через `mdev` и повторите проверку. Передайте изменения и результаты [модели другого производителя](ai-assisted-development.md).
