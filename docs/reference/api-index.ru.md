# Указатель API Movian

Эта таблица сверена с публичными обёртками C Movian для API v2.
Реализация Go другая, а бинарник M7 не равен этой ревизии. Перед
использованием в общем коде проверьте вызов на целевой сборке.

| Модуль | Вызов или назначение | Где смотреть |
| --- | --- | --- |
| `movian/page` | `new Route(pattern, handler)`, `new Searcher(title, icon, handler)`; методы страницы и строки у переданного объекта. | [Страницы](../plugins/api/page-api.md) |
| `movian/service` | `create(title, url, type, enabled, icon)` создаёт сервис, а не маршрут. | [Основные модули](../plugins/api/core-api.md), [практикум](../guides/plugin-lab.md) |
| `movian/http` | `request(url, options[, callback])`; позиция `options` важна. | [HTTP](../plugins/api/http-api.md) |
| `movian/html` | `parse(html)`; не DOM браузера. | [Модули HTML](../plugins/api/html-modules-comparison.md) |
| `movian/xml` | `parse(str)`, `htsmsg(x)`; проверьте форму обхода. | [XML](../plugins/api/xml-api.md) |
| `movian/prop` | `global`, `createRoot`, `makeProp`, `subscribeValue`. | [Свойства](../plugins/api/prop-api.md) |
| `movian/settings` | `new globalSettings(id, title, icon, description)`; методы группы. | [Настройки](../plugins/api/settings-api.md) |
| `movian/store` | `create(name)`; отложенная запись в проверенном C. | [Хранение](../plugins/api/storage-api.md) |
| `movian/sqlite` | `new DB(name)`, `query`, `step`, `upgradeSchema`; освобождайте ресурсы. | [SQLite](../plugins/api/sqlite-api.md) |
| `movian/itemhook` | `create(config)`; callback получает выбранный элемент и контекст навигации. | [Item hooks](../plugins/api/itemhook-api.md) |
| `movian/subtitles` | `addProvider(fn)`, `getLanguages()` в проверенной обёртке. | [Субтитры](../plugins/api/subtitles-api.md) |
| `movian/videoscrobbler` | `new VideoScrobbler()`, обработчики событий, `destroy()`. | [История просмотра](../plugins/api/videoscrobbler-api.md) |

## Как проверить незнакомый метод {#how-to-check-a-method-before-using-it}

1. Сверьте версию API в манифесте и ревизию плеера.
2. Найдите обёртку `movian/*` или нативную регистрацию, не полагайтесь
   на придуманное имя из AI-ответа. Типы для редактора не доказывают полное покрытие.
3. Проверьте синтаксис, затем выполните вызов на цели. Для async
   подтвердите callback и поведение при Back и перезагрузке.
4. Не смешивайте глобальные объекты JS, модули, нативные функции и
   диагностические команды DevKit.

[Версии API](../plugins/api-versions.md) · [Миграция](../guides/api-v1-to-v2-migration.md) ·
[Проверенные ревизии](../meta/source-references.md).
