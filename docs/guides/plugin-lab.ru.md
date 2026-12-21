# Практикум: офлайн-плагин каталога

Этот пример помогает проверить JavaScript, плеер и GLW по отдельности.
Аккаунт, веб-сервис и видеопоток не нужны. Каталог воспроизводит повтор
элемента, конец списка и ошибку маршрута.

## Скачать пример {#get-the-example}

Откройте `docs/plugins/examples/lab` в репозитории либо сохраните рядом
[plugin.json](../plugins/examples/lab/plugin.json) и
[main.js](../plugins/examples/lab/main.js). Для упражнения с видом
скачайте [title.view](../plugins/examples/lab/views/title.view) и
[fixture.json](../plugins/examples/lab/views/fixture.json) в `views/`.

В манифесте указаны `main.js`, API v2 и стабильный ID `docslab`.
Используется ES5, чтобы не зависеть от новых возможностей JS. На Go
написан DevKit, а не демонстрационный плагин.

## 1. Проверка и открытие {#exercise-1-build-and-open}

Для упражнения нужен собранный C-плеер, анализатор и
[DevKit](devkit.md).

```sh
cd docs/plugins/examples/lab
mdev check js --core "$CORE"
mdev check views --core "$CORE"
mdev run --name catalog-lab --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" -p .
mdev open --name catalog-lab docslab:start
```

Выберите свободное имя сессии. Если получили `ready_verified:false`,
проверьте лог и дисплей. Изначально должны быть тестовая строка ошибки,
Alpha и Bravo. Если скин уже запросил ещё строки, увидите Charlie
сразу. Иначе переведите фокус к концу списка.

### Как работает плагин {#what-the-host-code-does}

```js
var pages = require('movian/page');
var service = require('movian/service');
var prefix = JSON.parse(Plugin.manifest).id + ':';

service.create('Offline Catalog Lab', prefix + 'start', 'video', true);
```

Сервис ведёт на маршрут. Страницу создаёт соответствующий обработчик
`pages.Route`: он задаёт тип, заголовок, состояние загрузки и строки.
Заканчивайте точный маршрут на `$`, чтобы он не перехватывал лишние
суффиксы. Маршрут карточки допускает только известные значения и
добавляет ссылку назад в каталог.

Курсор и список выданных ID живут внутри обработчика каталога: повторное
открытие начинает с нуля. Синхронный `page.paginator` в проверенной
C-реализации возвращает признак «есть ещё». Bravo есть в обеих порциях,
но вторая добавляет только Charlie. После конца повторный спрос ничего
не добавляет. В реальном каталоге не продвигайте курсор до успешного
ответа и проверяйте поздние ответы после Back. Подробнее:
[пагинация и кэширование](pagination-and-caching.md).

### Негативные сценарии {#try-negative-cases}

1. Откройте `docslab:failure`: должны увидеть ошибку, а не вечную
   загрузку. Этот маршрут вызывает `page.error`, не HTTP.
2. Откройте `docslab:item:Charlie`: ожидаются заголовок Charlie и ссылка назад.
3. Откройте `docslab:start` заново. Charlie не должен дублироваться,
   даже если скин попросит ещё одну порцию. На другом плеере проверьте
   отдельно: момент запроса и смены фокуса может отличаться.

## 2. Предпросмотр .view с локальными данными {#exercise-2-preview-a-view-with-fake-data}

```sh
mdev preview --name catalog-lab --fixture views/fixture.json \
  --shot --out catalog-lab-preview.png views/title.view
mdev stop --name catalog-lab
```

Выберите новый путь к PNG, если файл существует. .view и JSON должны
оставаться в дереве загруженного плагина. Вью читает заголовок через
`$self.model.metadata.title`. Предпросмотр проверяет передачу данных
конкретному вью, но не доказывает, что каталог использует это вью или
что работает фокус.

## Что уже проверено {#what-is-verified-here}

Из корня репозитория запустите `node scripts/test_plugin_lab.js`.
Тест проверяет обе порции, дубли, конец, повторное открытие, карточку
и ошибку на имитации хоста. JS и .view также прошли отдельную проверку
C-анализатором. Это не подтверждение рендера, видео или совместимости
с Go. Для живого отчёта укажите сборку и приложите очищенный лог
или проверенный снимок.

## Следующее упражнение: настройки {#next-lab-a-settings-driven-catalog}

[Плагин с настройкой](../plugins/examples/settings-lab/README.md) показывает,
как переключатель меняет список при открытии маршрута. В нём есть
отдельная проверка конструктора и обработчика.


Команда `mdev open --name catalog-lab docslab:failure` должна завершиться ошибкой: это ожидаемая реакция на `openerror`. Снимите экран до перехода дальше.
