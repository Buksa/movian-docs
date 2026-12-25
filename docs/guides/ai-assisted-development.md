---
lang: ru
---

# Разработка плагинов Movian с помощью AI

!!! tip "Проверка результата"
    Здесь собраны промпты и разборы примеров для любого AI-ассистента. Подготовка плеера описана в [учебнике](../ai-handbook/README.md), создание первого плагина — в [первом уроке](../ai-handbook/first-plugin.md), независимая проверка работы агента — в [руководстве по работе с AI](../ai-handbook/working-with-ai.md).

Этот гайд помогает формулировать запросы для создания и исправления плагинов Movian API v2. Промпты не зависят от конкретного AI-ассистента; OpenCode приведён ниже только как необязательный пример CLI.

## 1. Введение

### Что может AI-ассистент?

AI-ассистент может помочь с:

- **Генерацией кода** — создание структуры плагина, обработчиков, функций
- **Исправлением ошибок** — отладка, поиск багов, рефакторинг
- **Обучением** — объяснение API, примеры использования модулей
- **Документированием** — генерация комментариев, описание функций

### Чем он полезен при разработке плагинов?

1. **Черновик** — быстро получить основу плагина для дальнейшей проверки
2. **Структура** — попросить описать маршруты, настройки и зависимости
3. **Обучение на практике** — сравнить предложенный код с API и исходниками
4. **Отладка** — сформулировать гипотезы и проверить их на тестовом плеере

### Когда AI особенно полезен:

- Создание плагина для нового сайта с нуля
- Добавление стандартных функций (поиск, настройки, пагинация)
- Миграция плагина с API v1 на API v2
- Исправление ошибок и оптимизация кода

### Когда AI может подвести:

- Сложная бизнес-логика с множеством условий
- Работа с недокументированными особенностями API
- Интеграция с внешними системами, требующими специфических знаний

---

## 2. Начало работы с AI-ассистентом

### OpenCode как один из вариантов

OpenCode — отдельная программа, её нужно установить по [официальной инструкции](https://opencode.ai/docs/) и запустить в папке плагина. Промпты ниже можно использовать в OpenCode или любом другом AI-ассистенте.

```bash
# Открыть интерактивный интерфейс в папке проекта
opencode

# Отправить одноразовый запрос
opencode run "ваш запрос здесь"
```

### Подготовка к разработке

Перед началом работы с AI убедитесь, что:

1. **У вас есть структура проекта** — рабочая папка с Movian
2. **Вы понимаете задачу** — что должен делать плагин
3. **Есть доступ к целевому сайту/API** — для тестирования

### Базовый рабочий процесс

```
1. Описать задачу AI → Получить код → Тестировать → Итерации
```

---

## 3. Промпты для разработки плагинов

### Принципы хорошего промпта

Каждый промпт ниже предназначен для любого AI-ассистента и наследует этот контракт. При копировании отдельно включайте требования к API v2, ES5, реальную схему сайта, нужные импорты и существующие команды проверки; если схемы нет, попросите уточнить её, а не придумывать endpoint и поля.

**Хороший промпт:**

- Называет Movian plugin API v2 и требуемые модули.
- Требует ES5 для Duktape: `var`, функции, без `let`/`const`, стрелок, шаблонных строк, Promise, `async`/`await` и `class`.
- Описывает ожидаемые маршруты, данные, ошибки и результат для пользователя.
- Просит полный `plugin.json` и `main.js`, либо явно помеченный фрагмент с нужными `require()`.
- Требует `page.type` и завершение загрузки там, где этого требует маршрут.
- Уточняет, что `http.request()` без callback блокирует вызов, а `cacheTime` задаётся в секундах.
- Просит перечислить неизвестные входные данные вместо выдумывания API, URL или методов.
- Называет существующие команды SDK: `mdev check js main.js` проверяет синтаксис, а `mdev run --name dev -p .` запускает плагин из его каталога.
- Отделяет проверку синтаксиса от проверки на запущенном плеере.

**Плохой промпт:**

- Не сообщает, что плагин должен использовать API v2 и ES5.
- Не задаёт схему ответа внешнего сайта.
- Просит «рабочий код» для неизвестного сервиса и не позволяет задать уточняющий вопрос.

---

### 3.1 Создание плагина с нуля

#### Сценарий: Простой видео-плагин

**❌ Плохой запрос:**
```
Создай плагин для ютуба
```

**✅ Хороший запрос:**
```
Создай плагин Movian API v2 для видеохостинга example.com.

Требования:
1. Сервис "Example Videos" с иконкой `icon.png`.
2. Главная страница со списком категорий: «Популярное», «Новинки», «Топ».
3. Маршрут категории со списком видео и превью.
4. Видео открывается по URL источника из реального API; если нужен `videoparams:`, сериализовать JSON с массивом `sources`.
5. Использовать `movian/page`, `movian/service` и `movian/http` только там, где они нужны.
6. Для Duktape писать ES5: без `let`/`const`, стрелок, шаблонных строк, Promise, `async`/`await` и `class`.
7. Если API example.com не предоставлен, не придумывать его URL и поля: сначала запросить спецификацию; заглушки явно подписать.

Структура ответа:
1. Полный `plugin.json`, валидный JSON без комментариев.
2. Полный `main.js` с необходимыми `require()`.
3. Краткое объяснение и список данных, которые нужно заменить или получить.
4. Команды проверки: `mdev check js main.js`, затем запуск на изолированном плеере, если его среда подготовлена.
```

**Пример корректного `plugin.json`:**

Файл `icon.png` должен находиться рядом с `main.js`.

```json
{
  "type": "ecmascript",
  "id": "com.example.videos",
  "file": "main.js",
  "title": "Example Videos",
  "version": "1.0.0",
  "apiversion": 2,
  "category": "video",
  "description": "Video content from example.com",
  "icon": "icon.png"
}
```

```javascript
// Файл main.js.
var page = require('movian/page');
var service = require('movian/service');

// Создать сервис.
service.create("Example Videos", "example:start", "video", true,
               Plugin.path + "icon.png");

// Главная страница с категориями.
new page.Route("example:start", function(page) {
  page.type = "directory";
  page.metadata.title = "Example Videos";
  
  page.appendItem("example:category:popular", "directory", {
    title: "Популярное"
  });
  
  page.appendItem("example:category:new", "directory", {
    title: "Новинки"
  });
  
  page.appendItem("example:category:top", "directory", {
    title: "Топ"
  });
  
  page.loading = false;
});

// Страница категории; замените адрес на URL из реального API.
new page.Route("example:category:(.*)", function(page, category) {
  page.type = "directory";
  page.metadata.title = category;
  
  // Здесь должен быть запрос к реальному API сайта.
  // Заглушка: используйте URL, полученный из ответа API.
  page.appendItem("http://example.com/video1.mp4", "video", {
    title: "Sample Video",
    icon: "http://example.com/thumb1.jpg"
  });
  
  page.loading = false;
});
```

Адреса `example.com` в этом примере — заглушки, а не рабочий источник видео. Подставьте реальные URL и поля из документации сайта; без них этот код показывает только структуру маршрутов.

---

#### Сценарий: Плагин с авторизацией

**Запрос:**
```
Создай плагин Movian API v2 для Duktape с авторизацией через API-ключ.

Требования:
1. Писать ES5; включить полный `plugin.json` и `main.js` с необходимыми импортами.
2. Добавить поле настроек для API-ключа и проверять его наличие до запроса.
3. Использовать `settings.globalSettings` с постоянным сохранением; применять `movian/store` только для отдельного хранилища.
4. Передавать ключ в заголовке, если это требует документация реального API.
5. Для проверки HTTP-статуса использовать `noFail: true` и проверить `response.statuscode`; обработать 401.
6. Если базовый URL или схема не заданы, сначала запросить их.
7. Не выводить ключ в журнал и не помещать его в URL.
8. Добавлять действие очистки только при наличии реального кэша и описать, какие данные оно удаляет.
9. Назвать существующие команды проверки: `mdev check js main.js` и, при наличии подготовленного плеера, `mdev run --name dev -p .`.
```

---

### 3.2 Добавление функциональности

#### Добавление поиска в существующий плагин

**Контекст:** У вас есть рабочий плагин, нужно добавить поиск

**Запрос:**
```
Добавь функцию глобального поиска в плагин.

Существующий код:
[new page.Route("example:start", ...)]

Требования:
1. Плагин использует Movian API v2 и ES5 для Duktape.
2. Использовать `page.Searcher`; если модуль ещё не подключён, включить `var page = require('movian/page');`.
3. Передавать поисковый запрос в `example:search:{query}`.
4. Уточнить формат ответа API; не придумывать endpoint или поля.
5. Установить `page.type = "directory"` и завершить загрузку страницы.
6. Вернуть фрагмент с импортами или указать, какие уже существующие импорты он использует.

Дай код и кратко объясни, какие значения должны прийти от реального API. Укажи `mdev check js main.js` для синтаксиса и запуск в изолированном плеере.
```

**Фрагмент с локальными демонстрационными результатами; это не сетевой поиск:**

```javascript
// Добавить в main.js после импорта movian/page.
var page = require('movian/page');

new page.Searcher("Example Videos", Plugin.path + "icon.png",
  function(page, query) {
    page.type = "directory";
    page.metadata.title = "Search: " + query;
    
    // Демонстрационные данные; для поиска используйте ответ реального API.
    var results = [
      { title: "Result for: " + query, url: "http://example.com/video.mp4" }
    ];
    
    results.forEach(function(video) {
      page.appendItem(video.url, "video", {
        title: video.title
      });
    });
    
    page.loading = false;
  }
);
```

---

#### Добавление пагинации

**Запрос:**
```
Добавь пагинацию в плагин Movian API v2.

Условия:
1. Загружать первую страницу и следующие записи при прокрутке списка до конца, используя `page.paginator`.
2. Число записей на страницу и поля ответа брать из реальной схемы API; если данных нет, сначала спросить меня.
3. Использовать ES5 без Promise.
4. Помечать код как фрагмент и перечислить необходимые импорты.

Дай ES5-код с комментариями, объясни, как определяется наличие следующей страницы, и укажи `mdev check js main.js` для синтаксиса.
```

**Пример ответа (фрагмент `main.js`; необходимые импорты показаны):**

```javascript
var page = require('movian/page');
var http = require('movian/http');

new page.Route("example:category:(.*)", function(page, category) {
  page.type = "directory";
  page.metadata.title = category;
  
  var currentPage = 1;
  var hasMore = true;
  
  // Функция пагинации.
  page.paginator = function() {
    if (!hasMore) return false;
    
    try {
      // Здесь можно добавить запрос к реальному API.
      // var response = http.request("http://api.example.com/videos?page=" + currentPage);
      // var data = JSON.parse(response.toString());
      
      // Демонстрационные данные.
      var data = {
        videos: [
          { title: "Video " + currentPage + "-1", url: "http://example.com/video" + currentPage + "-1.mp4" },
          { title: "Video " + currentPage + "-2", url: "http://example.com/video" + currentPage + "-2.mp4" }
        ],
        hasMore: currentPage < 5
      };
      
      data.videos.forEach(function(video) {
        page.appendItem(video.url, "video", {
          title: video.title
        });
      });
      
      hasMore = data.hasMore;
      currentPage++;
      
      return hasMore;
    } catch (e) {
      page.error("Failed to load: " + e.message);
      return false;
    }
  };
  
  // Загрузить первую страницу.
  page.paginator();
  page.loading = false;
});
```

В этом mock-примере видеоссылки — заменяемые заглушки. Для рабочего плагина нужны URL и формат ответа из документации реального API.

---

#### Добавление настроек

**Запрос:**
```
Добавь в плагин Movian API v2 настройки качества, субтитров и API-ключа.

Пиши ES5 для Duktape и используй API `movian/settings`. Настройки должны сохраняться между запусками. Не выдумывай API внешнего сайта; ключ не логируй и не передавай в URL. Не добавляй кнопку очистки, пока у меня нет реального кэша с известным местом хранения.

Дай фрагмент с импортами и объясни сохранение настроек. Укажи реальные команды проверки: `mdev check js main.js`, затем `mdev run --name dev -p .`, если плеер подготовлен.
```

**Пример ответа:**

```javascript
var settings = require('movian/settings');

var quality;
var subtitlesEnabled;
var apiKey;

// Глобальные настройки плагина.
var pluginSettings = new settings.globalSettings(
  "example-settings",
  "Example Plugin Settings",
  Plugin.path + "icon.png",
  "Configure video quality and other options"
);

// Выбор качества.
pluginSettings.createMultiOpt(
  "quality",
  "Video Quality",
  [
    ["720", "720p", false],
    [  "1080", "1080p", true],  // Значение по умолчанию.
    ["4k", "4K", false]
  ],
  function(selected) {
    quality = selected;
    console.log("Quality set to: " + selected);
  },
  true  // Сохранять значение.
);

// Включатель субтитров.
pluginSettings.createBool(
  "subtitles",
  "Enable Subtitles",
  true,  // По умолчанию.
  function(enabled) {
    subtitlesEnabled = enabled;
  },
  true  // Сохранять значение.
);

// API-ключ.
pluginSettings.createString(
  "apikey",
  "API Key",
  "",  // По умолчанию пустая строка.
  function(value) {
    apiKey = value;
  },
  true  // Сохранять значение.
);


```

---

### 3.3 Исправление ошибок

#### Отладка неработающего HTTP запроса

**Контекст:** Плагин не загружает данные

**Запрос (для Movian API v2; используйте любой AI-ассистент):**
````text
Видео не загружаются в плагине. Помоги найти ошибку.

Код (в `main.js` импортирован `movian/page`, но не импортирован `movian/http`):
```javascript
var page = require('movian/page');

new page.Route("example:videos", function(page) {
  var response = http.request("http://api.example.com/videos");
  var data = JSON.parse(response);
  
  data.videos.forEach(function(v) {
    page.appendItem(v.url, "video", { title: v.title });
  });
});
```

Ошибка: `ReferenceError: identifier 'http' undefined`
````

**Разбор ошибки:**

1. В показанном фрагменте не импортирован `movian/http`, поэтому `http` не определён.
2. Маршруту не назначен `page.type = "directory"`.
3. Нет обработки ошибки запроса и проверки формы ответа.
4. `JSON.parse(response)` сам преобразует объект ответа в строку; `response.toString()` можно написать явно для читаемости, но это не исправляет неопределённый `http`.

**Исправленный код (фрагмент; синхронный запрос без callback блокирует выполнение маршрута; замените URL и поля по реальной схеме API):**

```javascript
var page = require('movian/page');
var http = require('movian/http');

new page.Route("example:videos", function(page) {
  page.type = "directory";
  page.metadata.title = "Example videos";

  try {
    var response = http.request("http://api.example.com/videos");
    var data = JSON.parse(response.toString());

    if (data && data.videos && data.videos.length) {
      data.videos.forEach(function(video) {
        page.appendItem(video.url, "video", { title: video.title });
      });
    } else {
      page.appendPassiveItem("label", null, { title: "No videos returned" });
    }
  } catch (e) {
    page.error("Failed to load videos: " + e.message);
    console.error("HTTP error: " + e.message);
  }

  page.loading = false;
});
```

---

#### Исправление ошибки маршрутизации

**Проблема:** Страница не открывается

**Запрос для любого AI-ассистента:**
````text
В плагине Movian API v2 маршрут `example:video:(.*)` не открывает страницу для `example:video:123`. Проверь ES5-код, точное имя маршрута, `page.type` и `page.loading`; если требуется URL или API сайта, не выдумывай его. Укажи `mdev check js main.js` и команду запуска в подготовленном тестовом плеере.

Код:
```javascript
var page = require('movian/page');

new page.Route("example:video:(.*)", function(page, id) {
  page.metadata.title = "Video " + id;
  page.appendPassiveItem("label", null, { title: "Matched route " + id });
});
```
````

**Решение (фрагмент `main.js` с импортом `movian/page`):**

```javascript
var page = require('movian/page');

new page.Route("example:video:(.*)", function(page, id) {
  page.type = "directory";
  page.metadata.title = "Video " + id;
  page.appendPassiveItem("label", null, { title: "Matched route " + id });
  page.loading = false;
});
```

---

### 3.4 Рефакторинг и миграция

#### Миграция с API v1 на API v2

**Запрос для любого AI-ассистента:**
````text
Перепиши этот плагин на Movian API v2. Сначала проверь структуру API по документации; если данных или адресов для реального сайта не хватает, задай вопрос, а не выдумывай. Выведи полный ES5-код с нужными `require()`, валидным `plugin.json` и объясни изменения.

API v1 код:
```javascript
(function(plugin) {
  plugin.createService("My Service", "myplugin:start", "video", true);
  
  plugin.addURI("myplugin:start", function(page) {
    page.type = "directory";
    page.appendItem("myplugin:video:1", "video", { title: "Video 1" });
    page.appendItem("myplugin:video:2", "video", { title: "Video 2" });
    page.loading = false;
  });
  
  plugin.addURI("myplugin:video:(.*)", function(page, id) {
    page.type = "video";
    showtime.print("Loading video " + id);
    page.source = "videoparams:" + JSON.stringify({
      title: "Video " + id,
      sources: [{ url: "http://example.com/video.mp4" }]
    });
    page.loading = false;
  });
})(this);
```

Дай полный код для API v2 с объяснением изменений.
````

**Результат:**

`icon.png` должен находиться рядом с `main.js`.

```json
{
  "type": "ecmascript",
  "id": "com.example.myplugin",
  "file": "main.js",
  "title": "My Service",
  "version": "1.0.0",
  "apiversion": 2,
  "category": "video",
  "icon": "icon.png"
}
```

Фрагмент ниже — содержимое `main.js`; URL видео должен прийти из реальной схемы API.

```javascript
// API v2: новый вариант.

// Импортировать модули вместо обёртки плагина.
var service = require('movian/service');
var page = require('movian/page');

// Создать сервис.
service.create(
  "My Service",           // Название.
  "myplugin:start",       // URL маршрута.
  "video",                // Тип сервиса.
  true,                   // Включён.
  Plugin.path + "icon.png" // Значок.
);

// Использовать page.Route вместо plugin.addURI.
new page.Route("myplugin:start", function(page) {
  page.type = "directory";
  page.metadata.title = "My Service";
  
  page.appendItem("myplugin:video:1", "video", { title: "Video 1" });
  page.appendItem("myplugin:video:2", "video", { title: "Video 2" });
  
  page.loading = false;
});

new page.Route("myplugin:video:(.*)", function(page, id) {
  console.log("Loading video " + id);  // console.log вместо showtime.print.
  
  page.type = "video";
  page.source = "videoparams:" + JSON.stringify({
    title: "Video " + id,
    sources: [{ url: "http://example.com/video.mp4" }]
  });
  page.loading = false;
});
```

**Изменения:**

1. ❌ `plugin.createService()` → ✅ `service.create()`
2. ❌ `plugin.addURI()` → ✅ `new page.Route()`
3. ❌ `(function(plugin){...})(this)` → ✅ Прямые `require()`
4. ❌ `showtime.print()` → ✅ `console.log()`
5. ✅ Добавлен `page.type = "directory"` для каталога и `"video"` для маршрута видео.
6. ✅ `page.loading = false` сбрасывает индикатор и в API v1, и в API v2.

---

## 4. Лучшие практики работы с AI

### 4.1 Как формулировать задачи

**Структура хорошего запроса:**

```
[Контекст] + [Задача] + [Требования] + [Ограничения] + [Формат ответа]
```

**Пример:**

```
Контекст: Я разрабатываю плагин Movian API v2 для Duktape
Задача: Добавить глобальный поиск через `page.Searcher`
Требования:
  - Искать по названию видео и показывать не больше 20 результатов
  - Использовать поля ответа только из приложенной схемы API
Ограничения:
  - ES5: без `let`/`const`, стрелочных функций, Promise и `async`
  - Импортировать `movian/page` и `movian/http`, обработать ошибку
  - Если endpoint или схема не приложены, сначала запросить их
Формат: Дай фрагмент с необходимыми импортами и комментариями. Укажи `mdev check js main.js` и, если среда подготовлена, `mdev run --name dev -p .`.
```

### 4.2 Предоставление контекста

**Всегда указывайте:**

1. **Версия API:** API v2 для нового кода; API v1 — только как исходный материал при миграции.
2. **Целевая платформа:** Movian media player и Duktape
3. **Ограничения:** ES5, без Promise и `async`/`await`
4. **Существующий код:** если есть

**Пример контекста:**

```
Контекст проекта:
- Movian plugin API v2, Duktape, ES5 JavaScript
- Используются только необходимые модули: movian/page, movian/service, movian/http
- Целевой сайт: example.com
- Схема REST API приложена ниже; если её нет, сначала попроси её у меня.
```

### 4.3 Итеративная разработка

**Не пытайтесь получить идеальный код с первого раза.**

**Цикл разработки:**

```
1. Запросить базовую структуру
2. Добавить одну функцию (например, отображение списка)
3. Тестировать
4. Добавить следующую функцию (поиск)
5. Тестировать
6. Добавить настройки
7. Рефакторинг и оптимизация
```

**Пример итераций:**

**Итерация 1 — База:**
```
Создай базовый плагин Movian API v2 для example.com на ES5.
Нужны полный манифест, сервис и главная страница с категориями. Если схема API не приложена, не выдумывай её: сначала сделай локальную страницу категорий без сетевых запросов или задай уточняющий вопрос.
```

**Итерация 2 — Контент:**
```
Добавь загрузку видео для API Movian v2 на ES5, используя приложенную схему сайта и `http.request`. Если базовый URL или поля ответа отсутствуют, запроси их; не подставляй вымышленный endpoint.
```

**Итерация 3 — Поиск:**
```
Добавь глобальный поиск через `page.Searcher` к этому плагину API v2. Используй ES5, импортируй `movian/page` и `movian/http`, и опирайся на схему API из контекста.
```

**Итерация 4 — Улучшения:**
```
Добавь обработку ошибок и кэширование только при наличии реального API и определённого срока/условия инвалидирования кэша. Сохрани ES5 и не меняй контракты маршрутов.
```

### 4.4 Проверка сгенерированного кода

Сценарии запуска, наблюдения и независимой проверки есть в [учебнике AI](../ai-handbook/working-with-ai.md).

**Всегда проверяйте:**

1. ✅ **Синтаксис ES5** — нет `let`, `const`, стрелочных функций, `Promise`
2. ✅ **Обязательные поля** — `page.type`, `page.loading = false`
3. ✅ **Обработка ошибок** — try-catch для HTTP
4. ✅ **Правильные модули** — `movian/page`, не `showtime/page`
5. ✅ **API v2 синтаксис** — `new page.Route`, не `plugin.addURI`

**Чек-лист проверки:**

```text
Проверьте, что код содержит:
- page.type = "directory" или "video"
- page.loading = false
- var (не let/const)
- function() {} (не стрелочную функцию)
- require('movian/...')
- try-catch для http.request
```

---

## 5. Примеры сценариев (Case Studies)

### Сценарий 1: Плагин видеохостинга с нуля

**Задача:** Создать плагин для сайта video.example.com

**Шаги с AI:**

1. **Передать схему API:**
    ```
    Предположим, что документация сайта предоставила такую схему:
    - GET /api/categories — список категорий
    - GET /api/videos?category=X — видео в категории
    - GET /api/search?q=X — поиск

    Сначала проверь, достаточно ли схемы для кода. Если не хватает базового URL,
    полей ответа или требований авторизации, задай уточняющий вопрос. Не выдавай
    эти условные пути за работающий API сайта.
    ```

2. **Базовый код:**
    ```
    Для Movian API v2 и Duktape создай ES5 main.js с:
    - сервисом "Video Example" и маршрутом категорий;
    - запросами только по предоставленной схеме;
    - проверкой JSON и ошибками для пользователя;
    - всеми нужными require() и корректным page.type/page.loading.
    Если данные пока не предоставлены, оставь сетевую часть не реализованной и попроси спецификацию.
    ```

3. **Добавление поиска:**
    ```
    Добавь `page.Searcher` для Movian API v2 на ES5, используя
    `/api/search?q={query}` из предоставленной схемы. Импортируй нужные модули,
    обработай HTTP-ошибку и не придумывай базовый URL или поля ответа.
    ```

4. **Обработка ошибок:**
    ```
    Проверь каждый HTTP-запрос в ES5-коде API v2. Обработай ошибку запроса и
    некорректный JSON; не логируй секреты. Сохрани текущие маршруты и скажи,
    какие случаи ты не можешь проверить без запуска в Movian.
    ```

**Результат:** Черновик, который нужно проверить по документации API, синтаксису и запуску на тестовом плеере.

---

### Сценарий 2: Добавление поиска в существующий плагин

**Задача:** У вас есть плагин с категориями, нужен поиск

**Исходный код:**
```javascript
// Только отображение категорий
new page.Route("example:start", function(page) {
  page.type = "directory";
  page.appendItem("example:cat:movies", "directory", { title: "Movies" });
  page.loading = false;
});
```

**Запрос к AI:**
```
У меня есть плагин Movian API v2 с категориями. Добавь глобальный поиск для `page.Searcher`.

Текущий код:
[new page.Route("example:start", ...)]

API: GET `[предоставленный мной базовый URL]/api/search?q={query}`.
Ответ: `{ results: [{ title, url, thumb }] }`.

Используй ES5 для Duktape, импортируй `movian/page` и `movian/http`, задай `page.type = "directory"` и обработай ошибку запроса. Не придумывай базовый URL и не используй Promise. Дай код с импортами и поясни, что нужно заменить.
```

**Результат:**
```javascript
// Фрагмент с импортами; замените example.com на реальный API-хост.
var page = require('movian/page');
var http = require('movian/http');

new page.Searcher("Example Videos", Plugin.path + "icon.png",
  function(page, query) {
    page.type = "directory";
    page.metadata.title = "Search: " + query;
    
    try {
      var response = http.request("http://api.example.com/search?q=" +
                                  encodeURIComponent(query));
      var data = JSON.parse(response.toString());
      
      if (data.results && data.results.length > 0) {
        data.results.forEach(function(video) {
          page.appendItem(video.url, "video", {
            title: video.title,
            icon: video.thumb
          });
        });
      } else {
        page.appendPassiveItem("label", null, {
          title: "No results found"
        });
      }
    } catch (e) {
      page.error("Search failed: " + e.message);
    }
    
    page.loading = false;
  }
);
```

---

### Сценарий 3: Исправление ошибки пагинации

**Проблема:** при прокрутке до конца списка новые элементы не загружаются

**Исходный код с ошибкой (фрагмент, импорты опущены намеренно):**
```javascript
new page.Route("example:videos", function(page) {
  var pageNum = 1;
  
  page.paginator = function() {
    var response = http.request("/api/videos?page=" + pageNum);
    var data = JSON.parse(response.toString());
    
    data.videos.forEach(function(v) {
      page.appendItem(v.url, "video", { title: v.title });
    });
    
    pageNum++;
    return data.hasMore;
  };
});
```

**Запрос к AI (для Movian API v2):**
```
Пагинация не работает: при прокрутке до конца списка новые элементы не добавляются. Проверь `page.paginator` для Movian API v2, ES5 для Duktape и используй только поля из указанной схемы ответа.

Код:
[показываем код]

API возвращает:
{
  videos: [...],
  totalPages: 10,
  currentPage: 1
}

Найди и исправь ошибку.
```

**Разбор ошибки:**

1. API возвращает `totalPages`, но код читает `data.hasMore`; такого поля нет, поэтому результат `undefined` выключает пагинацию.
2. Нужно вычислять наличие следующей страницы сравнением текущего номера с `totalPages`.
3. Маршруту нужно задать `page.type = "directory"` и завершить начальную загрузку.
4. Для первой страницы нужно вызвать `page.paginator()`; HTTP-ошибки следует обработать.

**Исправленный код (фрагмент; URL и поля должны совпадать с реальной схемой API):**

```javascript
var page = require('movian/page');
var http = require('movian/http');

new page.Route("example:videos", function(page) {
  page.type = "directory";
  page.metadata.title = "Videos";
  
  var pageNum = 1;
  var totalPages = 1;
  
  page.paginator = function() {
    if (pageNum > totalPages) return false;
    try {
      // Замените пример на URL и поля из документации API.
      var response = http.request("http://api.example.com/videos?page=" + pageNum);
      var data = JSON.parse(response.toString());
      
      if (data.videos) {
        data.videos.forEach(function(v) {
          page.appendItem(v.url, "video", { title: v.title });
        });
      }
      
      totalPages = data.totalPages || 1;
      pageNum++;
      
      return pageNum <= totalPages;
    } catch (e) {
      console.error("Pagination error: " + e.message);
      return false;
    }
  };
  
  // Загрузить первую страницу.
  page.paginator();
  page.loading = false;
});
```

---

### Сценарий 4: Миграция API v1 → v2

**Исходный код (API v1; endpoint example.com — демонстрационная заглушка):**
```javascript
(function(plugin) {
  var logo = plugin.path + "logo.png";
  
  plugin.createService("Old Plugin", "old:start", "video", true, logo);
  
  plugin.addURI("old:start", function(page) {
    page.type = "directory";
    page.appendItem("old:cat:1", "directory", { title: "Category 1" });
    page.loading = false;
  });
  
  plugin.addURI("old:cat:(.*)", function(page, id) {
    page.type = "directory";
    page.metadata.title = "Category " + id;
    showtime.print("Loading " + id);
    var url = "http://api.example.com/cat/" + id;
    var response = showtime.httpReq(url);
    var data = JSON.parse(response);
    
    data.items.forEach(function(item) {
      page.appendItem(item.url, "video", { title: item.title });
    });
    page.loading = false;
  });
})(this);
```

**Запрос к AI:**
```
Перепиши этот плагин на Movian API v2 для Duktape. Дай полный ES5-код с нужными импортами и поясни изменения. Не выдумывай endpoint или поля ответа; при нехватке схемы сначала спроси. Укажи `mdev check js main.js` и `mdev run --name dev -p .` для проверок.

[вставляем код выше]
```

**Результат (фрагмент `main.js`; адрес `api.example.com` замените на реальный API-хост):**

```javascript
// Миграция на API v2.

var service = require('movian/service');
var page = require('movian/page');
var http = require('movian/http');

// Создать сервис; Plugin.path — глобальный объект.
service.create(
  "Old Plugin",
  "old:start",
  "video",
  true,
  Plugin.path + "logo.png"
);

// Главная страница.
new page.Route("old:start", function(page) {
  page.type = "directory";  // Тип каталога.
  page.metadata.title = "Old Plugin";
  
  page.appendItem("old:cat:1", "directory", { title: "Category 1" });
  
  page.loading = false;
});

// Страница категории.
new page.Route("old:cat:(.*)", function(page, id) {
  page.type = "directory";
  page.metadata.title = "Category " + id;
  console.log("Loading " + id);  // Вместо showtime.print.
  
  try {  // Обработать ошибки запроса и разбора.
    var url = "http://api.example.com/cat/" + id;
    var response = http.request(url);  // Адрес замените на endpoint реального API.
    var data = JSON.parse(response.toString());  // Явное преобразование HttpResponse в текст.
    
    if (data.items && Array.isArray(data.items)) {
      data.items.forEach(function(item) {
        page.appendItem(item.url, "video", { title: item.title });
      });
    }
  } catch (e) {
    page.error("Failed to load: " + e.message);
    console.error("Error: " + e.message);
  }
  
  page.loading = false;
});
```

**Изменения объяснены:**

1. ❌ `(function(plugin){...})(this)` → ✅ Удалено, используются `require()`
2. ❌ `plugin.createService()` → ✅ `service.create()`
3. ❌ `plugin.addURI()` → ✅ `new page.Route()`
4. ❌ `showtime.httpReq()` → ✅ `http.request()`
5. ❌ `showtime.print()` → ✅ `console.log()`
6. `JSON.parse(response)` и `JSON.parse(response.toString())` работают одинаково; явное преобразование может сделать код понятнее.
7. ✅ Добавлен `page.type = "directory"`
8. ✅ Добавлен `page.loading = false`
9. ✅ Добавлен try-catch для обработки ошибок

---

## 6. Ограничения AI и типичные проблемы

### 6.1 Галлюцинации API

**Проблема:** AI может придумать несуществующие функции

**Пример:**
```javascript
// AI может сгенерировать:
page.showNotification("Loading...");  // ❌ Не существует!
showtime.alert("Error");              // ❌ Не существует!
```

**Решение:**

- Всегда проверяйте сгенерированный код по документации
- Используйте только документированные функции из:
    - `movian/page`
    - `movian/service`
    - `movian/http`
    - `movian/settings`
    - `movian/store`
    - и т.д.

### 6.2 ES6 синтаксис

**Проблема:** AI любит использовать современный JavaScript

**Примеры ошибок:**
<!-- not-es5: shows syntax that fails -->
```javascript
// ❌ Не работает в Movian
const title = "Video";           // const принимается, но это не ES5: пишите var
let count = 0;                   // let не поддерживается
items.forEach(v => { ... });     // стрелочные функции не работают
fetch(url).then(r => r.json());  // Promise и fetch не поддерживаются
```

```javascript
// ✅ Работает в Movian
var title = "Video";
var count = 0;
items.forEach(function(v) { /* ... */ });
http.request(url);  // встроенный модуль
```

**Решение:**

- Всегда указывайте в запросе: "ES5 синтаксис, без let/const/стрелочных функций/Promise"
- Проверяйте код перед тестированием

### 6.3 Отсутствие контекста

**Проблема:** AI не знает специфики вашего проекта

**Пример:**
```
Пользователь: Добавь авторизацию
AI: [генерирует код с OAuth2]
Проблема: На самом деле нужен простой API key
```

**Решение:**

- Предоставляйте максимум контекста
- Показывайте существующий код
- Описывайте требования детально

### 6.4 Когда обращаться к документации

**Используйте документацию вместо AI:**

1. **Сложная бизнес-логика** — AI не понимает специфику вашего проекта
2. **Нестандартные API** — если API сайта имеет необычную структуру
3. **Отладка** — без доступа к тестовому плееру AI не может проверить поведение кода в Movian
4. **Оптимизация** — AI генерирует рабочий, но не всегда оптимальный код
5. **Безопасность** — AI может предложить небезопасные решения

**Золотое правило:**
```
AI = быстрый прототип + шаблоны
Документация = точная информация + лучшие практики
Тестирование = проверка работоспособности
```

---

## 7. Заключение

### Ключевые принципы работы с AI:

1. **Конкретика** — чем точнее запрос, тем лучше результат
2. **Контекст** — всегда предоставляйте информацию о проекте
3. **Итерации** — разбивайте задачи на маленькие шаги
4. **Проверка** — всегда проверяйте сгенерированный код
5. **Документация** — используйте как источник правды

### Ресурсы для обучения:

**Документация:**

- [Core API Reference](../plugins/api/core-api.md) — основные функции
- [HTTP API](../plugins/api/http-api.md) — сетевые запросы
- [Page API](../plugins/api/page-api.md) — работа со страницами
- [Settings API](../plugins/api/settings-api.md) — настройки
- [API Migration Guide](api-v1-to-v2-migration.md) — миграция с v1

**Примеры:**

- [Hello World](../plugins/examples/hello-world/README.md) — минимальный пример
- [Content Provider](../plugins/examples/content-provider/README.md) — полноценный плагин
- [Search Plugin](../plugins/examples/search-plugin/README.md) — поиск

### Финальные рекомендации:

1. **Начинайте с простого** — создайте базовый плагин, потом добавляйте функции
2. **Тестируйте часто** — проверяйте каждую итерацию
3. **Учитесь на примерах** — изучайте сгенерированный код
4. **Не бойтесь ошибок** — AI поможет их исправить
5. **Используйте сообщество** — делитесь опытом и задавайте вопросы

**Успешной разработки плагинов!** 🚀

---

## Приложение: Шаблоны промптов

### Быстрый старт
```
Создай плагин Movian API v2 для [сайт] на ES5 для Duktape.
Нужны: сервис, категории, видео, полный валидный `plugin.json` и `main.js` с импортами.
Используй только документированный API сайта; если его схема или базовый URL не приложены, сначала спроси меня.
```

### Добавление функции
```
Добавь [функция] в плагин Movian API v2 на ES5.
Текущий код: [вставить код]
Использовать только подтверждённые методы модуля [модуль].
Дай фрагмент с нужными `require()` и состоянием страницы; если не хватает API-схемы, задай вопрос.
```

### Исправление ошибки
```
Найди причину ошибки в плагине Movian API v2 для Duktape.
Код: [вставить код]
Ошибка: [текст ошибки]
Сохрани ES5, назови проверяемую причину, предложи исправленный фрагмент с imports и `page.type`/`page.loading`, когда это относится к маршруту.
```

### Рефакторинг
```
Отрефактори плагин Movian API v2, сохранив его наблюдаемое поведение.
[вставить код]

Требования: [что улучшить]
Оставь ES5 для Duktape, не меняй маршрут и формат данных без причины; покажи нужные imports и поясни риск.
```

### Объяснение
```
Объясни, как работает этот код:
[вставить код]
```

### Миграция
```
Перепиши исходный плагин с API v1 на Movian API v2.
[вставить код v1]

Дай полный валидный `plugin.json` и полный ES5 `main.js` с нужными `require()`.
Используй корректный `videoparams:` JSON с `sources`; не выдумывай URL и API сайта.
Поясни, что изменилось и что нужно проверить на плеере.
```
