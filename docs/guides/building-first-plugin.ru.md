# Первый плагин с ИИ: «Моя полка»

## 1. Поставьте маленькую задачу

Закончите [подготовку](devkit.md). В папке `movian-work` отправьте агенту:

> До написания кода прочитай пять файлов `movian-plugin-sdk/plugins/movian/skills/{shape,authoring,api,run,verify}/SKILL.md` в этой рабочей папке.
>

> Скопируй только plugin.json и main.js из movian-docs/docs/examples-templates/project-templates/basic-plugin в новую папку my-shelf. Сделай полку без сети с названием My shelf и идентификатором myshelf. Единственная строка Forest открывает myshelf:forest с заголовком Forest и ссылкой на myshelf:start. Название сервиса и главного экрана — My shelf. Используй ES5, API v2, require('movian/page'), new page.Route и movian/service. Не добавляй сеть, настройки и свой вид. Покажи оба файла и остановись до запуска.

Без копии справочника сохраните [plugin.json](../examples-templates/project-templates/basic-plugin/plugin.json) и [main.js](../examples-templates/project-templates/basic-plugin/main.js) в новой папке и попросите те же изменения на месте.

## 2. Сверьте надписи

`plugin.json` — паспорт плагина. Найдите `"id": "myshelf"`, `"file": "main.js"` и `"apiversion": 2`. В `main.js` найдите названия экранов. **Маршрут** — адрес, который открывает экран. Сервис ведёт на `myshelf:start`, а строка Forest — на второй адрес. Если появились другие файлы, попросите объяснить зачем.

## 3. Посмотрите результат

Попросите агента выполнять **каждую** следующую команду из папки `movian-work/my-shelf`. При ошибке остановитесь. После `mdev run` продолжайте, только если в ответе есть `"ready_verified":true`. При повторе выберите новые имена снимков.

```sh
mdev check js main.js
mdev run --name shelf --display :191 -p .
mdev open --name shelf myshelf:start
mdev props --name shelf global/navigators/current/currentpage/model/metadata
mdev shot --name shelf --out ../shelf.png
mdev key --name shelf Activate
mdev props --name shelf global/navigators/current/currentpage/url
mdev shot --name shelf --out ../forest.png
mdev log --name shelf --tail 40
```

Откройте оба снимка сами. Сначала нужен экран **My shelf** с одной строкой **Forest**, затем **Forest** со строкой возврата. Команда `Activate` выбирает строку. После смены экрана вторая команда `props` должна показать `myshelf:forest`. Прямой переход на этот адрес скрыл бы ошибку в ссылке. Если адрес или снимок неверны, [найдите причину](debugging-plugins.md) и остановите свою сессию.

## 4. Измените одну надпись

Оставив карточку открытой, попросите: **Переименуй только строку Forest в Pine forest. Адрес и заголовок карточки не меняй.** Затем:

```sh
mdev reload --name shelf --js
mdev open --name shelf myshelf:start
mdev shot --name shelf --out ../changed.png
mdev stop --name shelf
```

Сравните `shelf.png` и `changed.png`. Если перезагрузка не удалась, остановите плеер, запустите заново через `mdev` и повторите проверку. Передайте изменения и результаты [модели другого производителя](ai-assisted-development.md).

## По желанию: проверка на M7

Урок заканчивается тестовой сессией. Установка плагина в ваш личный плеер здесь пока не рассматривается. Если у вас уже есть совместимая Linux-сборка [M7](../reference/glossary.md) с её ресурсами, повторите проверку, добавив в `mdev run` параметр `--binary /full/path`. Вместо `/full/path` укажите полный путь к исполняемому файлу. Результаты двух сборок запишите отдельно.
