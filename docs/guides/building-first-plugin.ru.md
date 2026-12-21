# Ваш первый плагин Movian

Начните с манифеста и одного сервиса с маршрутом. Пока не подключайте
провайдера, сеть или скин. Задайте `"apiversion": 2`, стабильный ID и
реальный JS-файл в `file`. Для C и Go используйте ES5 и модули `movian/*`.

```js
var pages = require('movian/page');
var service = require('movian/service');
var start = Plugin.id + ':start';

service.create('First plugin', start, 'video', true);

new pages.Route(start + '$', function (page) {
    page.type = 'directory';
    page.metadata.title = 'My first plugin';
    page.loading = false;
});
```

Пустой каталог тут намеренный: страница должна открыться и закончить
загрузку. Скачиваемый [офлайн-пример](plugin-lab.md) добавляет манифест,
данные, маршруты карточки и ошибки, .view и fixture. Запустите его с
[DevKit](devkit.md) в отдельном профиле, не меняя обычную установку.

Потом добавьте маленький сохранённый ответ и проверьте разбор данных
без сети. Начните со стандартных строк, а собственный UI добавляйте
после этого. Для релиза положите `plugin.json` в корень ZIP и
испытайте сам архив в новом профиле.
