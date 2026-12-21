# Разработка плагинов

!!! note "Границы применимости"
    Базовый источник API-примеров — публичная ветка C Movian 6.
    Для общего кода используйте API v2 и ES5. M7 и Movian Go нужно
    проверять по отдельности. Начните с [DevKit](../guides/devkit.md).

## С чего начать {#getting-started}

- [Первый плагин](../guides/building-first-plugin.md): один сервис и маршрут.
- [Архитектура](architecture.md): регистрация сервисов и построение страницы.
- [Манифест](manifest-reference.md): поля `plugin.json`.
- [Жизненный цикл](lifecycle.md): загрузка, выполнение, очистка.

## Справочник API {#api-documentation}

[Основные модули](api/core-api.md) · [HTTP](api/http-api.md) ·
[Данные](api/storage-api.md) · [Страницы](api/page-api.md) ·
[SQLite](api/sqlite-api.md).

## Примеры {#examples}

Начните с [офлайн-каталога](../guides/plugin-lab.md) или
[настроек](examples/settings-lab/README.md). У обоих есть локальные
скрипты проверки без плеера. Старые примеры в [каталоге](examples/README.md)
годятся как ориентир, но не доказывают текущую совместимость.

## Рекомендации {#best-practices}

[Практики разработки](best-practices.md) · [ошибки](api/error-handling.md) ·
[производительность](api/performance.md) · [безопасность](api/security.md).
