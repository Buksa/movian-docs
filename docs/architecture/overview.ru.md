# Архитектура Movian

В C есть нативные свойства и ECMAScript-хост Duktape. В Movian Go
похожие роли реализованы отдельно. Публичное дерево Movian 6 нельзя
считать точной копией кода каждой сборки M7.

## Общая схема {#high-level-architecture}

```mermaid
flowchart LR
    UI[GLW и ввод] <--> P[Свойства и события]
    N[Навигатор и бэкенды] <--> P
    X[Маршруты и сервисы плагина] --> P
    N --> F[Доступ к файлам и медиабэкенды]
    F --> M[Очереди и декодеры]
    M --> O[Вывод видео и аудио]
```

Схема показывает ответственность компонентов, а не точный граф вызовов.
Публикация маршрута, вывод строки и воспроизведение URI — разные этапы.

## Компоненты {#core-components}

| Назначение | C | Go |
| --- | --- | --- |
| Запуск процесса | `src/main.c` | `internal/app` и точка входа целевой платформы |
| Навигация | `src/navigator.c`, `src/backend/` | `internal/navigator/`, `internal/backend/` |
| Загрузка плагинов и JS | `src/plugins.c`, `src/ecmascript/` | `internal/plugins/`, `internal/ecmascript/` |
| Дерево свойств | `src/prop/` | `internal/prop/` |
| Отрисовка | `src/ui/glw/`, вью `glwskins/flat/` | `internal/ui/` и скин цели |
| Видео и аудио | `src/fileaccess/`, `src/media/`, `src/video/`, `src/audio2/` | `internal/fileaccess/`, `internal/media/`, `internal/video/`, `internal/audio/` |

## Поток данных {#data-flow}

Сервис делает плагин видимым. Маршрут выполняется, когда навигатор
открывает URI. Каталог публикует тип страницы, заголовок, состояние
загрузки и строки. Интерфейс подписывается на свойства и рисует их.
Выбор видеостроки открывает URI для воспроизведения; бэкенд, декодер и
вывод находятся за этой границей, а не внутри видимой строки.

Ищите первый сбой по порядку: сервис → маршрут → модель → вид и фокус →
воспроизведение. Помогут [DevKit](../guides/devkit.md) и
[проверки видео](../media/streaming.md).

## Потоки {#threading-model}

C использует нативную синхронизацию и отдельные жизненные циклы ресурсов.
Горутины и владение объектами Go не переносят автоматически порядок
блокировок или ограничения C. См. [потоки](threading.md) и
[жизненный цикл](lifecycle.md).

Исходники: [запуск C](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/main.c) ·
[навигация C](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/navigator.c) ·
[приложение Go](https://github.com/czz/movian-go/tree/fac8b24fb552a6fa25ffa090c0ac9548d40229bb/internal/app).
