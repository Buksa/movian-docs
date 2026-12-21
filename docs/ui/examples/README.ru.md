# Четыре вида с одними данными

Для всех видов нужен [fixture.json](fixture.json). В нём заголовок страницы и три строки с адресами [офлайн-каталога](../../guides/plugin-lab.md). Для этого упражнения оставьте стандартный скин flat.

| Скачать | Что искать на экране |
| --- | --- |
| [basic-layout.view](basic-layout.view) | Постоянная надпись над заголовком **Weekend walks**. Измените только заголовок в JSON и повторите предпросмотр. |
| [lists-and-grids.view](lists-and-grids.view) | Три имени в списке и те же имена в сетке из двух столбцов. В последнем ряду одна карточка. |
| [text-and-images.view](text-and-images.view) | Папка над заголовком. Значок берётся из скина flat, а не из JSON. |
| [interactive-elements.view](interactive-elements.view) | Строки могут получать фокус. Нажатие на выбранную строку открывает её карточку. |

## Предпросмотр одного файла

После [настройки DevKit](../../guides/devkit.md) откройте Bash в корне справочника. Скопируйте файлы в новую **папку плагина**: для предпросмотра вид и JSON должны лежать внутри каталога, переданного через `-p`. При первой ошибке остановитесь.

```sh
mkdir view-lab
cp docs/plugins/examples/lab/{main.js,plugin.json} view-lab/
cp docs/ui/examples/{*.view,fixture.json} view-lab/
cd view-lab
mdev check views --core "$CORE" *.view
mdev run --name views --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" -p .
mdev preview --name views --fixture fixture.json --shot --out layout.png basic-layout.view
mdev stop --name views
```

Откройте `layout.png`. В `basic-layout.view` выражение `$self.model.metadata.title` читает заголовок страницы. В списке `cloner` повторяет блок для каждого элемента. Внутри него `$self.metadata.title` читает название этой строки.

## Сравните остальные виды

Повторите строки `run`, `preview` и `stop`, заменив `basic-layout.view` на имя следующего файла, а `layout.png` — на новое имя снимка. На каждый запуск делайте один предпросмотр: DevKit удаляет старые файлы предпросмотра, и предыдущая страница может сообщить об отсутствии файла.

Для `interactive-elements.view` назовите снимок `rows.png` и выполните эти команды **перед остановкой**. Дайте экрану обновиться перед снимком.

```sh
mdev key --name views Activate
mdev shot --name views --out detail.png
mdev stop --name views
```

Сравните `rows.png` и `detail.png`. Отправка команды не доказывает, что карточка открылась. Ищите её заголовок и строку **Return to catalog**. Яркость зависит от `isNavFocused()`, которому нужен клавиатурный режим. Одна команда `Activate` не проверяет подсветку.

На открытой сборке C в Xvfb были видны обе надписи, по три имени в списке и сетке, а также значок папки. Нажатие на первую строку открыло **Alpha** со ссылкой **Return to catalog**. Это не проверка вашей сборки M7. Для отдельного домашнего экрана попробуйте [минимальный скин](../theming/examples/minimal-skin/README.md).
