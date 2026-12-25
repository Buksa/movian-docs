---
lang: ru
---

# Руководство разработчика: Пагинация и Кэширование в Movian

## Введение

Это руководство описывает реализацию асинхронной пагинации и кэширования в плагинах Movian.

**Два подхода к кэшированию:**

1. **Встроенный HTTP кэш Movian** (рекомендуется) - простой и эффективный
2. **Custom кэш** (продвинутый) - для специальных случаев и передачи данных между слоями

## Содержание

1. [Быстрый старт](#быстрый-старт)
2. [Готовая сетка каталога: mdev pagination](#готовая-сетка-каталога-mdev-pagination)
3. [Встроенный HTTP кэш Movian (Рекомендуется)](#встроенный-http-кэш-movian-рекомендуется)
4. [Custom кэш (Продвинутый)](#custom-кэш-продвинутый)
5. [Сравнение подходов](#сравнение-подходов)
6. [Асинхронная пагинация](#асинхронная-пагинация)
7. [Интеграция кэша и пагинации](#интеграция-кэша-и-пагинации)
8. [Лучшие практики](#лучшие-практики)
9. [Типичные ошибки](#типичные-ошибки)
10. [Примеры кода](#примеры-кода)

---

## Быстрый старт

Выберите по виду каталога:

| Что нужно | Что взять |
|-----------|-----------|
| Обычный список (`page.type = 'directory'`) | Функцию `openList()` ниже |
| Сетка с обложками и своим видом | [Готовую сетку из SDK](#готовая-сетка-каталога-mdev-pagination) |

### Минимальная реализация пагинации

Скопируйте `openList()` в `main.js` плагина с `"apiversion": 2`. Менять её не нужно: свой источник данных вы передаёте функцией `loadPage`.

```javascript
var pages = require('movian/page');
var prop = require('movian/prop');

function openList(page, loadPage) {
  var nextPage = 1;
  var busy = false;
  var ended = false;
  var emptyPages = 0;
  var seen = Object.create(null);

  function stop(message) {
    ended = true;
    if (message) page.appendItem('', 'separator', { title: message });
    page.haveMore(false);
  }

  function loader() {
    if (busy || ended || prop.isZombie(page.root)) return;
    busy = true;

    var waiting = true;
    var timer = setTimeout(function() {
      finish(new Error('источник не ответил за 15 секунд'));
    }, 15000);

    function finish(error, items, hasMore) {
      if (!waiting) return;                    // поздний или повторный ответ
      waiting = false;
      busy = false;
      clearTimeout(timer);
      if (prop.isZombie(page.root)) return;    // страницу уже закрыли
      page.loading = false;
      if (error) return stop('Ошибка загрузки: ' + (error.message || error));

      var added = 0;
      items.forEach(function(item) {
        if (seen[item.url]) return;            // такой элемент уже в списке
        seen[item.url] = true;
        page.appendItem(item.url, 'video', { title: item.title, icon: item.icon });
        added++;
      });

      nextPage++;
      emptyPages = added ? 0 : emptyPages + 1;
      if (!hasMore || emptyPages === 3) {
        var nothing = emptyPages === nextPage - 1;  // все порции были пустыми
        return stop(nothing ? 'Ничего не найдено' : '');
      }
      // Экран не изменился, сам он новую порцию не попросит.
      if (!added) return loader();

      // Быстрый ответ приходит раньше, чем список появится на экране.
      // Сигнал, отправленный сразу, потеряется, поэтому ждём 50 мс.
      setTimeout(function() {
        if (!prop.isZombie(page.root)) page.haveMore(true);
      }, 50);
    }

    loadPage(nextPage, finish);
  }

  page.type = 'directory';
  page.loading = true;
  page.asyncPaginator = loader;
  loader();
}
```

Источник для проверки работает без сети: четыре порции по 25 записей.

```javascript
new pages.Route('mylist:start$', function(page) {
  page.metadata.title = 'Каталог';
  openList(page, function(number, done) {
    var items = [];
    for (var i = 1; i <= 25; i++) {
      var id = (number - 1) * 25 + i;
      items.push({ url: 'mylist:item:' + id, title: 'Запись ' + id });
    }
    done(null, items, number < 4);
  });
});
```

`mylist` замените на `id` своего плагина. Строки ведут на `mylist:item:…`: маршрут карточки добавьте сами.

**Договор с `loadPage(number, done)`:**

- `number` начинается с 1.
- При успехе вызовите `done(null, items, hasMore)`. У каждого элемента есть `url` и `title`, `icon` необязателен.
- При ошибке вызовите `done(error)`.
- `hasMore` берите из ответа сайта, до отбора элементов.

**От чего защищает `openList()`:**

| Случай | Что произойдёт |
|--------|----------------|
| Список просит порцию, пока идёт запрос | Второй запрос не отправится |
| Ответ пришёл мгновенно | Сигнал о продолжении ждёт 50 мс и не теряется |
| Сайт повторил элемент | Дубль не попадёт в список |
| Сайт ничего не нашёл | Появится строка «Ничего не найдено» |
| Три порции подряд без новых элементов | Загрузка остановится |
| Сайт не ответил за 15 секунд | Появится строка с ошибкой. Поздний ответ отбросится |
| Страницу закрыли до ответа | Ответ ничего не изменит |

---

## Готовая сетка каталога: mdev pagination

В [movian-plugin-sdk](https://github.com/Buksa/movian-plugin-sdk) есть готовый модуль для каталога-сетки: загрузчик и четыре вида карточек. Он нужен странице `raw` со своим `.view`. Для обычного списка и общего поиска он не подходит: у них нет сигнала о том, какая карточка выбрана.

Модуль сделан для C-версии Movian (M7). На Movian Go он не проверен.

### Посмотреть на примере

Сначала настройте SDK и DevKit по [инструкции](../ai-handbook/devkit.md). Если команды `mdev pagination` нет, обновите копию SDK и снова запустите её `install.sh`.

```sh
mdev pagination --demo ./pagerdemo
mdev run --name pagerdemo --display :191 -p ./pagerdemo
mdev open --name pagerdemo pagerdemo:start
mdev key --name pagerdemo Down Down Down Down Down
mdev stop --name pagerdemo
```

Пример работает без сети. Сначала в нём 25 карточек, после пяти нажатий «вниз» 50, в конце 63. Счётчик внизу справа показывает номер карточки и сколько уже загружено. После «назад» и повторного открытия снова 25. За один вызов `mdev key` принимает не больше 32 нажатий.

### Добавить в свой плагин

| Команда | Что появится в папке плагина |
|---------|------------------------------|
| `mdev pagination ./my-plugin` | `lib/pagination.js` и файлы видов в `views/` |
| `mdev pagination --custom-view ./my-plugin` | Только `lib/pagination.js` и `views/catalog_demand.view` для вашей собственной сетки |

Команда не меняет `main.js`. Подключите модуль сами:

```javascript
var pages = require('movian/page');
var pagination = require('./lib/pagination');

new pages.Route('myplugin:catalog$', function(page) {
  page.loading = true;
  page.type = 'raw';
  page.model.contents = 'grid';
  page.metadata.title = 'Каталог';
  page.metadata.glwview = Plugin.path + 'views/grid_video_switcher.view';
  pagination.attach(page, { loadPage: loadPage });
});
```

`attach()` сам загружает первую порцию и управляет `page.asyncPaginator`, `page.haveMore()`, `page.loading` и `page.entries`. Не вызывайте загрузку второй раз.

Договор почти такой же, как у `openList()`, но ответ передаётся одним объектом:

```javascript
function loadPage(number, done) {
  // fetchCatalog — ваша функция запроса к сайту.
  fetchCatalog(number, function(error, data) {
    if (error) return done(error);
    done(null, {
      items: data.items.map(function(item) {
        return {
          url: 'myplugin:item:' + item.id,
          type: 'video',
          metadata: { title: item.title, icon: item.poster }
        };
      }),
      hasMore: data.page < data.totalPages
    });
  });
}
```

### Как сетка узнаёт, что пора загружать

Раньше в плагинах ставили задержку «на глаз», например 1,2 секунды перед `haveMore(true)`. Модуль вместо этого смотрит, где находится зритель:

- до конца загруженного 15 карточек и больше: ничего не делает;
- от 8 до 14: заранее загружает одну порцию и держит её наготове;
- меньше 8: показывает её, а если её ещё нет, загружает.

Эти числа рассчитаны на порции по 25. Если сайт отдаёт меньше, уменьшите оба порога в `views/catalog_demand.view`, чтобы они были меньше размера порции.

Когда сетка появилась на экране, вид отправляет плагину событие `GridReady`, и модуль повторяет сигнал о продолжении. Поэтому подгрузка не останавливается, когда каталог открыт из кэша.

### Своя сетка

Включение должно стоять **внутри** `array`, а `GridReady` нужно отправить один раз, после `cloner`:

```text
widget(array, {
  #include "catalog_demand.view"
  cloner($self.model.nodes, container_z, {
    delta($parent.model.hoveredCard, select(isHovered(), cloneIndex() + 1, 0));
    focusable: 1;
    onEvent(activate, navOpen($self.url));
    widget(label, { caption: $self.metadata.title; });
  });
  fireEvent(deliverEvent($self.eventSink, "GridReady"));
});
```

### Что модуль не делает

- Не хранит кэш и не входит в аккаунт: это задача вашего `loadPage`.
- Не обновляет каталог на месте. После смены фильтра или аккаунта откройте новую страницу.
- Не повторяет запрос после обычной ошибки. После таймаута в 15 секунд порцию можно запросить снова прокруткой.
- Не переводит тексты: его сообщения на русском.
- Не обновляется сам: файлы скопированы в ваш плагин.

---

## Встроенный HTTP кэш Movian (Рекомендуется)

### Обзор

Movian имеет встроенный HTTP-кэш для GET-запросов без тела. Кэширование можно запросить через `cacheTime` (в секундах) или `caching: true`; для последнего должны соблюдаться ограничения заголовков и ответа сервера. Это **рекомендуемый подход** для большинства плагинов.

**Преимущества:**

- ✅ Простая реализация (минимум кода)
- ✅ Автоматическое управление
- ✅ Встроено в Movian
- ✅ Надёжное определение источника данных
- ✅ Не требует дополнительных модулей

**Когда использовать:**

- Кэширование HTTP запросов к API
- Стандартная пагинация
- Большинство случаев использования

### Как работает встроенный кэш

```javascript
var http = require('movian/http');

http.request(url, {
  method: 'GET',
  headers: config.HEADERS, // с cacheTime ответ кэшируется при любых заголовках: не задавайте cacheTime для запросов с Authorization
  caching: true,           // ✅ Запросить встроенный кэш для GET без тела
  cacheTime: 300            // секунды (5 минут)
}, function(error, response) {
  // ✅ КЛЮЧЕВОЙ МОМЕНТ: Определение источника данных
  // statuscode 0 или 304 означает, что тело ответа взято из кэша
  // statuscode 200 означает, что тело пришло в ответе HTTP
  
  if (response.statuscode === 0 || response.statuscode === 304) {
    console.log('Response from Movian cache');
  }
});
```

### Определение источника данных

**Ключевой момент:** Movian возвращает тело из кэша со статусом `0`, а после ответа сервера `304` возвращает тело сохранённой записи:

```javascript
var isFromCache = (response.statuscode === 0 || response.statuscode === 304);

// Проверка статуса
if (response.statuscode !== 200 && response.statuscode !== 0 && response.statuscode !== 304) {
  // Ошибка HTTP
  callback(new Error('HTTP ' + response.statuscode), null);
  return;
}

// Передача флага fromCache
callback(null, data, isFromCache);
```

**Значения statuscode:**

- `200` - свежий ответ от сервера
- `0` - ответ из встроенного кэша Movian
- `304` - сервер подтвердил запись кэша; тело ответа полное
- Другие - ошибка HTTP

### Реализация с встроенным кэшем

**Файл: `lib/loaders/catalog.js`**

```javascript
var http = require('movian/http');
var catalogDomain = require('../domain/catalog');

function createCatalogLoader(config) {
  return {
    load: function(pageNum, callback) {
      // Валидация
      if (!pageNum || typeof pageNum !== 'number' || pageNum < 1) {
        callback(new Error('Invalid page number'), null);
        return;
      }
      
      // Построение URL
      var apiUrl = config.API.API_URL + '/anime/catalog/releases';
      var queryParams = {
        limit: config.UI.PAGE_SIZE,
        'f[sorting]': 'FRESH_AT_DESC',
        page: pageNum
      };
      
      var queryParts = [];
      for (var key in queryParams) {
        if (queryParams.hasOwnProperty(key)) {
          queryParts.push(
            encodeURIComponent(key) + '=' + 
            encodeURIComponent(queryParams[key])
          );
        }
      }
      var requestUrl = apiUrl + '?' + queryParts.join('&');
      
      console.log('[CATALOG] Request URL:', requestUrl);
      
      // ✅ HTTP запрос с встроенным кэшем Movian
      http.request(requestUrl, {
        method: 'GET',
        headers: config.HEADERS, // с cacheTime ответ кэшируется при любых заголовках: не задавайте cacheTime для запросов с Authorization
        caching: true,
        cacheTime: config.CACHE.DURATION // секунды
      }, function(error, response) {
        if (error) {
          console.log('[CATALOG] HTTP error:', error);
          callback(error, null);
          return;
        }
        
        console.log('[CATALOG] HTTP status:', response.statuscode);
        
        // ✅ КЛЮЧЕВОЙ МОМЕНТ: Определение источника данных
        var isFromCache = (response.statuscode === 0 || response.statuscode === 304);
        
        // Проверка статуса
        if (response.statuscode !== 200 && response.statuscode !== 0 && response.statuscode !== 304) {
          callback(new Error('HTTP ' + response.statuscode), null);
          return;
        }
        
        if (isFromCache) {
          console.log('[CATALOG] Response from Movian cache');
        }
        
        // Парсинг ответа
        try {
          var data = JSON.parse(response.toString());
          
          // Обработка через domain layer
          var result = catalogDomain.processCatalogData(data, {
            prefix: config.PREFIX,
            coverBaseUrl: config.API.COVER_URL,
            pageSize: config.UI.PAGE_SIZE
          });
          
          // ✅ Возврат с флагом fromCache
          var responseObj = {
            items: result,
            fromCache: isFromCache  // Определено из statuscode
          };
          
          console.log('[CATALOG] Loaded', result.length, 'items, fromCache:', isFromCache);
          callback(null, responseObj);
        } catch (parseError) {
          console.log('[CATALOG] Parse error:', parseError);
          callback(parseError, null);
        }
      });
    }
  };
}

module.exports = { createCatalogLoader: createCatalogLoader };
```

### Конфигурация встроенного кэша

**Файл: `lib/config.js`**

```javascript
module.exports = {
  CACHE: {
    ENABLED: true,
    DURATION: 300,         // секунды (5 минут, встроенный кэш Movian)
  }
};
```

### Использование в routes.js

**Файл: `lib/routes.js`**

`openList()` возьмите из [быстрого старта](#быстрый-старт).

```javascript
// createApiClient, setupPageMetadata, ui и log — вспомогательные функции плагина, здесь не показаны.
var globalApiClient = createApiClient();

function handleStartPage(page) {
  setupPageMetadata(page, {
    title: 'Anilibria.tv',
    type: 'directory',
    loading: true,
    model: 'movies'
  });

  openList(page, function(number, done) {
    log.d('[ROUTES] Loading catalog page: ' + number);

    globalApiClient.getCatalog(number, function(error, result) {
      if (error) {
        log.e('[ROUTES] Failed to load catalog page ' + number);
        return done(error);
      }

      log.d('[ROUTES] Loaded ' + result.items.length + ' items, fromCache: ' + result.fromCache);
      done(null, result.items, !result.items.endOfData);
    });
  });
}
```

### Почему это работает

**Первое открытие (без кэша):**
```
Страница 1 → HTTP 200 → список на экране → haveMore(true)
Пользователь скроллит → загружается страница 2 (HTTP 200)
```

**Повторное открытие (с кэшем):**
```
Страница 1 → HTTP 0/304 (кэш) → пауза 50 мс → haveMore(true)
Пользователь скроллит → страница 2 → HTTP 0/304 (кэш)
```

В проверке на сборке `08cbfc5fd` самый первый кэшируемый запрос после запуска плеера в кэш не попал: страница 1 загрузилась с сервера ещё раз при втором открытии, а с третьего бралась из кэша. Остальные страницы брались из кэша сразу. Причина не выяснена.

Плагину не нужно знать, откуда пришёл ответ: загрузка идёт одинаково. Флаг `fromCache` полезен для журнала.

---

## Custom кэш (Продвинутый)

### Обзор

Custom кэш - это собственная реализация кэширования с полным контролем над хранением и управлением данными.

**Преимущества:**

- ✅ Полный контроль над кэшем
- ✅ Можно кэшировать любые данные (не только HTTP)
- ✅ Передача данных между слоями приложения
- ✅ Кастомная логика вытеснения (LRU, LFU, TTL)
- ✅ Статистика и мониторинг

**Недостатки:**

- ❌ Больше кода для поддержки
- ❌ Ручное управление памятью
- ❌ Нужно самостоятельно реализовывать очистку

**Когда использовать:**

- Кэширование обработанных данных
- Передача данных между разными частями плагина
- Кэширование не-HTTP данных (вычисления, состояние)
- Специальная логика вытеснения
- Нужна детальная статистика

### 💡 Использование Custom Cache для передачи данных между слоями

Custom кэш можно использовать не только для HTTP кэширования, но и как **механизм передачи данных** между различными слоями приложения:

**Примеры использования:**

1. **Передача метаданных между страницами:**
```javascript
// На странице списка - сохраняем данные
cache.set('anime:' + animeId + ':metadata', {
  title: anime.title,
  poster: anime.poster,
  description: anime.description,
  episodes: anime.episodes
});

// На странице плеера - получаем данные
var metadata = cache.get('anime:' + animeId + ':metadata');
if (metadata) {
  page.metadata.title = metadata.title;
  page.metadata.icon = metadata.poster;
}
```

2. **Сохранение состояния между сессиями:**
```javascript
// Позицию и признак просмотра видео Movian хранит сам.
// Своё состояние, которое должно пережить перезапуск, пишите в movian/store:
var store = require('movian/store').create('state');
store.lastAnimeId = animeId;  // animeId — ID выбранного тайтла; запись на диск через 5 секунд
var lastId = store.lastAnimeId;
```

3. **Кэширование вычислений:**
```javascript
// Кэширование обработанных данных
function getProcessedAnimeList(rawData) {
  var cacheKey = 'processed:anime:' + rawData.page;
  var cached = cache.get(cacheKey);
  
  if (cached) {
    return cached;
  }
  
  // Тяжёлая обработка данных
  var processed = rawData.items.map(function(item) {
    return {
      // ... сложная обработка ...
    };
  });
  
  cache.set(cacheKey, processed, 600000); // 10 минут
  return processed;
}
```

4. **Передача данных между route handlers:**
```javascript
// В route handler списка
new page.Route('plugin:anime:list', function(page) {
  // Сохраняем выбранные фильтры
  cache.set('filters:current', {
    genre: selectedGenre,
    year: selectedYear,
    sorting: selectedSorting
  });
});

// В route handler деталей
new page.Route('plugin:anime:details:(.*)', function(page, id) {
  // Список читает сохранённые фильтры из cache.get('filters:current') при открытии.
  var filters = cache.get('filters:current');
  if (filters) {
    page.appendItem('plugin:anime:list', 'directory', {
      title: 'Назад к списку'
    });
  }
});
```

5. **Кэширование API токенов и сессий:**
```javascript
// Сохранение токена авторизации
function login(username, password, callback) {
  api.authenticate(username, password, function(error, token) {
    if (!error && token) {
      cache.set('auth:token', token, 3600000); // 1 час
      cache.set('auth:username', username);
    }
    callback(error, token);
  });
}

// Использование токена в запросах
function makeAuthenticatedRequest(url, callback) {
  var token = cache.get('auth:token');
  if (!token) {
    callback(new Error('Not authenticated'), null);
    return;
  }
  
  http.request(url, {
    headers: { 'Authorization': 'Bearer ' + token }
  }, callback);
}
```

Свой кэш живёт до закрытия плеера и общий для всех страниц. При выходе и смене аккаунта вызовите `cache.clear()`, иначе новый пользователь увидит данные прежнего.

**Ключевые преимущества для передачи данных:**

- Не нужно передавать данные через URL параметры
- Избегаем повторных API запросов
- Сохраняем состояние между навигацией
- Улучшаем производительность

### Создание модуля Custom Cache

**Файл: `lib/cache.js`**

```javascript
var config = require('./config');

var cacheStorage = {
  entries: {},
  stats: { hits: 0, misses: 0, size: 0 }
};
var generation = 0;  // растёт при каждой очистке

/**
 * Получить данные из кэша
 */
function get(key, maxAge) {
  if (!config.CACHE.ENABLED || !key) {
    return null;
  }
  
  var entry = cacheStorage.entries[key];
  
  if (!entry) {
    cacheStorage.stats.misses++;
    return null;
  }
  
  var age = Date.now() - entry.timestamp;
  var maxAgeToUse = maxAge !== undefined ? maxAge : entry.maxAge;
  
  if (age > maxAgeToUse) {
    remove(key);
    cacheStorage.stats.misses++;
    return null;
  }
  
  entry.lastAccess = Date.now();
  cacheStorage.stats.hits++;
  return entry.data;
}

/**
 * Сохранить данные в кэш
 */
function set(key, data, maxAge) {
  if (!config.CACHE.ENABLED || !key) {
    return;
  }
  
  var now = Date.now();
  var isNew = !cacheStorage.entries[key];
  
  cacheStorage.entries[key] = {
    data: data,
    timestamp: now,
    lastAccess: now,
    maxAge: maxAge || config.CACHE.DURATION
  };
  
  if (isNew) {
    cacheStorage.stats.size++;
  }
  
  // Очистка при достижении лимита
  if (cacheStorage.stats.size >= config.CACHE.MAX_ENTRIES) {
    removeLeastRecentlyUsed();
  }
}

/**
 * Удалить запись
 */
function remove(key) {
  if (cacheStorage.entries[key]) {
    delete cacheStorage.entries[key];
    cacheStorage.stats.size--;
  }
}

/**
 * Очистить весь кэш
 */
function clear() {
  generation++;
  cacheStorage.entries = {};
  cacheStorage.stats.size = 0;
}

/**
 * Получить статистику
 */
function getStats() {
  var total = cacheStorage.stats.hits + cacheStorage.stats.misses;
  var hitRate = total > 0 ? (cacheStorage.stats.hits / total * 100).toFixed(2) : 0;
  
  return {
    size: cacheStorage.stats.size,
    maxSize: config.CACHE.MAX_ENTRIES,
    hits: cacheStorage.stats.hits,
    misses: cacheStorage.stats.misses,
    hitRate: hitRate + '%',
    enabled: config.CACHE.ENABLED
  };
}

/**
 * LRU вытеснение
 */
function removeLeastRecentlyUsed() {
  var oldestKey = null;
  var oldestAccess = Date.now();
  
  for (var key in cacheStorage.entries) {
    var entry = cacheStorage.entries[key];
    if (entry.lastAccess < oldestAccess) {
      oldestAccess = entry.lastAccess;
      oldestKey = key;
    }
  }
  
  if (oldestKey) {
    remove(oldestKey);
  }
}

module.exports = {
  get: get,
  set: set,
  remove: remove,
  clear: clear,
  generation: function() { return generation; },
  getStats: getStats
};
```

### Конфигурация Custom Cache

**Файл: `lib/config.js`**

```javascript
module.exports = {
  CACHE: {
    ENABLED: true,
    DURATION: 300000,      // миллисекунды (5 минут для Date.now())
    MAX_ENTRIES: 100       // Максимум записей
  }
};
```

### Интеграция Custom Cache в API

**Файл: `lib/api.js`**

```javascript
var http = require('movian/http');
var cache = require('./cache');
var config = require('./config');

var apiClient = {
  /**
   * HTTP запрос с кэшированием
   */
  request: function(url, options, callback) {
    var useCache = options.useCache !== false;
    var cacheMaxAge = options.cacheMaxAge || config.CACHE.DURATION;
    
    // Генерация ключа кэша
    var cacheKey = url + (options.postdata ? ':' + JSON.stringify(options.postdata) : '');
    
    // Проверка кэша
    if (useCache && config.CACHE.ENABLED) {
      var cachedData = cache.get(cacheKey, cacheMaxAge);
      if (cachedData !== null) {
        // Возврат из кэша с флагом
        setTimeout(function() {
          callback(null, cachedData, true);  // fromCache = true
        }, 0);
        return;
      }
    }
    
    // HTTP запрос
    var generation = cache.generation();
    http.request(url, options, function(error, response) {
      if (error) {
        callback(error, null, false);
        return;
      }
      
      if (response.statuscode >= 400) { // 0 и 304 означают ответ из кэша
        callback(new Error('HTTP ' + response.statuscode), null, false);
        return;
      }
      
      try {
        var data = JSON.parse(response.toString());
        
        // Сохранение в кэш. Если кэш очистили, пока шёл запрос (сменился аккаунт),
        // ответ уже чужой: не сохраняем.
        if (useCache && config.CACHE.ENABLED && generation === cache.generation()) {
          cache.set(cacheKey, data);
        }
        
        callback(null, data, false);  // fromCache = false
      } catch (parseError) {
        callback(parseError, null, false);
      }
    });
  },
  
  /**
   * Получить каталог с пагинацией
   */
  getCatalog: function(pageNum, callback) {
    var url = 'https://api.example.com/catalog?page=' + pageNum;
    
    this.request(url, {
      useCache: true,
      cacheMaxAge: 300000  // миллисекунды для Date.now()
    }, function(error, data, fromCache) {
      if (error) {
        callback(error, null, false);
        return;
      }
      
      // Обработка данных
      var items = processData(data);
      callback(null, items, fromCache);
    });
  }
};

module.exports = apiClient;
```

---

## Сравнение подходов

### Таблица сравнения

| Критерий | Встроенный HTTP кэш | Custom кэш |
|----------|---------------------|------------|
| **Сложность реализации** | ⭐ Простой | ⭐⭐⭐ Сложный |
| **Количество кода** | Минимальный | Много кода |
| **Управление** | Автоматическое | Ручное |
| **Определение источника** | `statuscode === 0` или `304` | Флаг `fromCache` |
| **Типы данных** | Только HTTP ответы | Любые данные |
| **Передача между слоями** | ❌ Нет | ✅ Да |
| **Статистика** | ❌ Нет | ✅ Да (hits, misses, size) |
| **LRU вытеснение** | ✅ Автоматическое | ✅ Ручная реализация |
| **Что возвращает** | Байты ответа (нужен повторный разбор) | Готовый объект из памяти |
| **Гибкость** | ⭐⭐ Ограниченная | ⭐⭐⭐ Полная |
| **Когда использовать** | По умолчанию | Специальные случаи |

### Рекомендации по выбору

**Используйте встроенный HTTP кэш когда:**

- ✅ Кэшируете HTTP запросы к API
- ✅ Нужна простая реализация
- ✅ Стандартная пагинация
- ✅ Не нужна статистика
- ✅ Не нужна передача данных между слоями

**Используйте Custom кэш когда:**

- ✅ Нужно кэшировать обработанные данные
- ✅ Передача данных между route handlers
- ✅ Кэширование вычислений
- ✅ Нужна детальная статистика
- ✅ Специальная логика вытеснения
- ✅ Кэширование не-HTTP данных

### Можно ли комбинировать?

**Да!** Можно использовать оба подхода одновременно:

```javascript
// Встроенный HTTP кэш для API запросов
http.request(url, {
  caching: true,
  cacheTime: 300 // секунды (5 минут)
}, function(error, response) {
  var data = JSON.parse(response.toString());
  
  // Custom кэш для обработанных данных
  var processed = processData(data);
  customCache.set('processed:' + key, processed);
});
```



---

## Асинхронная пагинация

### Правильный порядок операций

```javascript
function loader() {
  console.log('Loading page:', currentPage);
  
  apiClient.getCatalog(currentPage, function(error, items, fromCache) {
    // 1. Сбросить loading
    page.loading = false;
    
    // 2. Обработать ошибку
    if (error) {
      console.error('Error:', error);
      page.haveMore(false);
      return;  // ⚠️ ВАЖНО: выход из функции
    }
    
    // 3. Добавить элементы
    items.forEach(function(item) {
      page.appendItem(item.url, 'video', {
        title: item.title,
        icon: item.icon
      });
    });
    
    // 4. Увеличить счётчик
    currentPage++;
    
    // 5. Проверить пагинацию
    if (items.endOfData) {
      page.haveMore(false);
    } else {
      // Мгновенный ответ приходит раньше, чем список появится на экране
      setTimeout(function() {
        page.haveMore(true);
      }, 50);
    }
  });
}
```

### ❌ Типичные ошибки

**Ошибка 1: Отсутствие return после ошибки**
```javascript
// ❌ НЕПРАВИЛЬНО
if (error) {
  page.haveMore(false);
  // Код продолжает выполняться!
}
items.forEach(addItem);  // Выполнится даже при ошибке
```

```javascript
// ✅ ПРАВИЛЬНО
if (error) {
  page.haveMore(false);
  return;  // Выход из функции
}
items.forEach(addItem);  // Не выполнится при ошибке
```

**Ошибка 2: Неправильный порядок операций**
```javascript
// ❌ НЕПРАВИЛЬНО
page.haveMore(true);      // Сначала
items.forEach(addItem);       // Потом
currentPage++;
```

```javascript
// ✅ ПРАВИЛЬНО
items.forEach(addItem);       // Сначала добавляем
currentPage++;            // Потом увеличиваем
page.haveMore(true);      // Потом проверяем
```

**Ошибка 3: исключение до сброса `page.loading`**
```javascript
// Сброс в конце callback
apiClient.getCatalog(currentPage, function(error, items) {
  // ... обработка, которая может выбросить исключение ...
  page.loading = false;  // В конце: при исключении выше спиннер останется
});
```

```javascript
// ✅ ПРАВИЛЬНО
apiClient.getCatalog(currentPage, function(error, items) {
  page.loading = false;  // В начале callback
  // ... код ...
});
```

---

## Интеграция кэша и пагинации

### Проблема: после повторного открытия список не растёт

При повторном открытии обработчик запускается на новой пустой странице. Первая порция берётся из кэша почти мгновенно, и плагин сразу вызывает `page.haveMore(true)`. Если список ещё не появился на экране, сигнал никто не получит. Другого не будет: прокрутка до конца ничего не загрузит.

Проверка на C-версии Movian (сборка `08cbfc5fd`, стандартный скин, Linux), порции по 20 строк:

| Ответ источника | Когда вызван `haveMore(true)` | Что загрузилось при прокрутке |
|-----------------|-------------------------------|--------------------------------|
| Мгновенный | Сразу | Только первая порция |
| Мгновенный | Через 50 мс | Все порции |
| Через 5 мс | Сразу | Следующие порции загружались |
| Через 400 мс | Сразу | Следующие порции загружались |

На медленном устройстве список появляется позже, поэтому и ответ через несколько миллисекунд может прийти слишком рано.

### Решение

- **Обычный список:** вызывайте `page.haveMore(true)` через `setTimeout()`, как в [`openList()`](#быстрый-старт). 50 мс проверены на компьютере. Если на вашем устройстве подгрузка остановилась после первой порции, увеличьте паузу.
- **Своя сетка:** не подбирайте паузу. Пусть вид сам сообщит, что готов, через событие `GridReady`. Так работает [готовая сетка из SDK](#готовая-сетка-каталога-mdev-pagination).

### Старый приём: автозагрузка из кэша

В прежней версии этого руководства плагин сам загружал из кэша первые три страницы подряд. Приём работает: пока загружаются страницы, список успевает появиться, и последний сигнал доходит. Но он добавляет десятки строк, которые зритель, возможно, не увидит, и требует передавать `fromCache` через весь код. Для нового плагина достаточно отложенного сигнала.

---

## Лучшие практики

### 1. Выбор правильного подхода

**Встроенный HTTP кэш (рекомендуется):**
```javascript
// ✅ Для большинства случаев
http.request(url, {
  caching: true,
  cacheTime: 300 // секунды (5 минут)
}, callback);
```

**Custom кэш (специальные случаи):**
```javascript
// ✅ Для передачи данных между слоями
cache.set('anime:' + id + ':metadata', metadata);
```

### 2. Уникальные ключи кэша

```javascript
// ✅ ПРАВИЛЬНО: Включает все параметры
var cacheKey = url + ':' + JSON.stringify(params);

// Примеры:
// "https://api.com/catalog?page=1"
// "https://api.com/catalog?page=2"
// "https://api.com/search:{"query":"anime"}"
```

```javascript
// ❌ НЕПРАВИЛЬНО: Один ключ для всех страниц
var cacheKey = 'catalog';  // Все страницы перезаписывают друг друга
```

### 3. Кэшировать RAW данные

```javascript
// ✅ ПРАВИЛЬНО: Кэшируем RAW данные от API
cache.set(cacheKey, rawData);

// Обработка происходит каждый раз
var processedItems = processData(rawData);
callback(null, processedItems);
```

```javascript
// ❌ НЕПРАВИЛЬНО: Кэшируем обработанные данные
var processedItems = processData(rawData);
cache.set(cacheKey, processedItems);  // Нельзя изменить обработку
```

**Почему RAW данные:**

- Обработка может меняться (новые поля, форматирование)
- RAW данные универсальны
- Можно переиспользовать для разных целей

### 4. Асинхронный возврат из кэша

```javascript
// ✅ ПРАВИЛЬНО: Асинхронный возврат
if (cachedData !== null) {
  setTimeout(function() {
    callback(null, cachedData, true);
  }, 0);
  return;
}
```

```javascript
// ❌ НЕПРАВИЛЬНО: Синхронный возврат
if (cachedData !== null) {
  callback(null, cachedData, true);  // Синхронный вызов в текущем стеке
  return;
}
```

**Почему setTimeout(0):**

- Колбэк выполняется после выхода из `request()`, поэтому код, вызывающий `request()`, не вызывает обработчик повторно в том же стеке
- При попадании в кэш и при HTTP-ответе обработчик вызывается асинхронно
- Таймер не превращает тяжёлую синхронную работу в неблокирующую

### 5. Передача флага fromCache

```javascript
// ✅ ПРАВИЛЬНО: Передаём флаг fromCache
callback(null, data, true);   // Из кэша
callback(null, data, false);  // Из HTTP
```

**Использование:**

- Отладка (логирование источника данных)
- Аналитика (скорость загрузки)

### 6. Одна порция заранее, не больше

```javascript
// ❌ НЕПРАВИЛЬНО: загружает весь каталог, даже если зритель не листает
function loader() {
  loadPage(currentPage++, function(error, items, hasMore) {
    addItems(items);
    if (hasMore) loader();
  });
}
```

Следующую порцию загружайте, когда её просит список. Чтобы зритель не ждал, держите наготове **одну** порцию: так делает [готовая сетка](#как-сетка-узнаёт-что-пора-загружать).

### 7. Один запрос на один адрес

Одну и ту же порцию могут попросить дважды: прокруткой и второй открытой страницей. Пусть второй вызов дождётся первого:

```javascript
var pending = {};

function fetchOnce(url, done) {
  var queue = pending;
  if (queue[url]) {
    queue[url].push(done);
    return;
  }
  var waiting = queue[url] = [done];
  apiClient.request(url, {}, function(error, data) {
    delete queue[url];
    if (queue !== pending) error = new Error('аккаунт сменился');
    waiting.forEach(function(callback) {
      callback(error, data);
    });
  });
}

// Вызывайте при выходе и смене аккаунта вместе с cache.clear().
function resetRequests() {
  pending = {};
}
```

После `resetRequests()` ответ прежнего аккаунта не попадёт в новый список, а после `cache.clear()` не попадёт и в кэш: `lib/api.js` сравнивает `cache.generation()` до и после запроса.

### 8. Логирование для отладки

```javascript
function loader() {
  console.log('[PAGINATION] Loading page:', currentPage);
  
  apiClient.getCatalog(currentPage, function(error, items, fromCache) {
    console.log('[PAGINATION] Loaded', items.length, 'items');
    console.log('[PAGINATION] fromCache:', fromCache);
    console.log('[PAGINATION] endOfData:', items.endOfData);
    
    // ... код ...
  });
}
```

### 9. Определение endOfData

```javascript
// ✅ ПРАВИЛЬНО: Используем metadata от API
if (data.meta && data.meta.pagination) {
  items.endOfData = data.meta.pagination.current_page >= data.meta.pagination.total_pages;
} else {
  // Fallback
  items.endOfData = data.items.length < PAGE_SIZE;
}
```

```javascript
// ❌ НЕПРАВИЛЬНО: Только по количеству элементов
items.endOfData = data.items.length < PAGE_SIZE;
// Проблема: Если API вернул меньше элементов, endOfData будет true
```

---

## Типичные ошибки

### Ошибка 1: Глобальный счётчик страниц

```javascript
// ❌ НЕПРАВИЛЬНО: Глобальная переменная
var currentPage = 1;

new page.Route('plugin:catalog', function(page) {
  // currentPage НЕ сбрасывается при повторном входе
  function loader() {
    // ...
  }
});
```

```javascript
// ✅ ПРАВИЛЬНО: Локальная переменная
new page.Route('plugin:catalog', function(page) {
  var currentPage = 1;  // Сбрасывается при каждом входе
  
  function loader() {
    // ...
  }
});
```

### Ошибка 2: перезагрузка списка без `page.flush()`

При смене фильтра или сортировки на той же странице очистите старые элементы и сбросьте `currentPage`. При новом входе в маршрут Movian создаёт новую пустую страницу, поэтому `page.flush()` там не нужен.

```javascript
// ❌ Список старого фильтра остаётся в той же Page
function reloadCatalog() {
  currentPage = 1;
  loader();
}
```

```javascript
// ✅ Перезагрузка списка на той же Page
function reloadCatalog() {
  page.flush();
  currentPage = 1;
  loader();
}
```

### Ошибка 3: Не вызвали loader() первый раз

```javascript
// ❌ НЕПРАВИЛЬНО: Только asyncPaginator
new page.Route('plugin:catalog', function(page) {
  function loader() {
    // ...
  }
  
  page.asyncPaginator = loader;  // Не вызовется автоматически
});
```

```javascript
// ✅ ПРАВИЛЬНО: Первый вызов + asyncPaginator
new page.Route('plugin:catalog', function(page) {
  function loader() {
    // ...
  }
  
  page.asyncPaginator = loader;  // Для следующих страниц
  loader();  // Первый вызов
});
```

### Ошибка 4: Сигнал о продолжении отправлен слишком рано

```javascript
// ❌ НЕПРАВИЛЬНО: данные готовы сразу, списка на экране ещё нет
addItems(cachedItems);
page.haveMore(true);  // Сигнал теряется, прокрутка ничего не загрузит
```

```javascript
// ✅ ПРАВИЛЬНО: дать списку появиться
addItems(cachedItems);
setTimeout(function() {
  page.haveMore(true);
}, 50);
```

### Ошибка 5: Поздний ответ после закрытия страницы

Зритель может нажать «назад», пока идёт запрос. Перед изменением страницы проверьте, что она ещё существует:

```javascript
var prop = require('movian/prop');

http.request(url, {}, function(error, response) {
  if (prop.isZombie(page.root)) return;  // страницы уже нет
  // ... добавить элементы ...
});
```

### Ошибка 6: Кэш без уникальных ключей

```javascript
// ❌ НЕПРАВИЛЬНО: Один ключ для всех
var cacheKey = 'catalog';
cache.set(cacheKey, data);  // Страница 2 перезапишет страницу 1
```

```javascript
// ✅ ПРАВИЛЬНО: Уникальный ключ для каждой страницы
var cacheKey = 'catalog:page:' + pageNum;
cache.set(cacheKey, data);
```

---

## Примеры кода

Во всех примерах `openList()` взята из [быстрого старта](#быстрый-старт).

### Пример 1: Простая пагинация без кэша

```javascript
var http = require('movian/http');

new pages.Route('plugin:catalog$', function(page) {
  page.metadata.title = 'Catalog';

  openList(page, function(number, done) {
    http.request('https://api.example.com/items', { args: { page: number } }, function(error, response) {
      if (error) return done(error);

      var data;
      try {
        data = JSON.parse(response.toString());
      } catch (e) {
        return done(new Error('сайт прислал не JSON'));
      }

      done(null, data.items.map(function(item) {
        return { url: 'plugin:item:' + item.id, title: item.title, icon: item.poster };
      }), number < data.totalPages);
    });
  });
});
```

### Пример 2: Пагинация с кэшем

Меняется только запрос: `cacheTime` включает встроенный кэш. Не задавайте его для запросов с `Authorization`.

```javascript
http.request('https://api.example.com/items', {
  args: { page: number },
  caching: true,
  cacheTime: 300 // секунды (5 минут)
}, function(error, response) {
  // ... тот же код, что в примере 1 ...
});
```

Со своим кэшем из раздела [Custom кэш](#custom-кэш-продвинутый):

```javascript
var apiClient = require('./lib/api');  // С кэшированием

new pages.Route('plugin:catalog$', function(page) {
  page.metadata.title = 'Catalog';

  openList(page, function(number, done) {
    apiClient.getCatalog(number, function(error, items) {
      if (error) return done(error);
      done(null, items, !items.endOfData);
    });
  });
});
```

### Пример 3: Пагинация с обработкой данных

```javascript
var apiClient = require('./lib/api');

// truncate и getOptimizedImage — ваши функции.
function processItems(rawData) {
  return rawData.items.map(function(item) {
    return {
      url: 'plugin:item:' + item.id,
      title: truncate(item.name, 80),
      icon: getOptimizedImage(item.poster)
    };
  });
}

new pages.Route('plugin:catalog$', function(page) {
  page.metadata.title = 'Catalog';

  openList(page, function(number, done) {
    apiClient.request('https://api.example.com/catalog?page=' + number, {}, function(error, rawData) {
      if (error) return done(error);
      done(null, processItems(rawData), rawData.pagination.current < rawData.pagination.total);
    });
  });
});
```

Чтобы показать год, описание или рейтинг, верните их из `processItems()` и добавьте в вызов `page.appendItem()` внутри `openList()`.

---

## Чеклист для разработчиков

### Перед релизом проверьте:

- [ ] Кэш имеет уникальные ключи для каждой страницы
- [ ] RAW данные кэшируются, обработка происходит каждый раз
- [ ] Кэш и незавершённые запросы сбрасываются при выходе и смене аккаунта
- [ ] Каталог, открытый второй раз из кэша, прокручивается до самого конца
- [ ] Повторы не добавляются, а порции без новых элементов не загружаются бесконечно
- [ ] Ответ после закрытия страницы и после таймаута отбрасывается
- [ ] `page.loading = false` в начале callback
- [ ] `return` после обработки ошибки
- [ ] Элементы добавляются ПЕРЕД `page.haveMore()`
- [ ] `currentPage++` после добавления элементов
- [ ] `page.flush()` вызывается перед перезагрузкой списка на той же странице
- [ ] `loader()` вызывается первый раз вручную
- [ ] `page.asyncPaginator = loader` установлен
- [ ] Логирование для отладки добавлено
- [ ] `endOfData` определяется правильно
- [ ] `page.haveMore(true)` не вызывается раньше, чем список появился на экране
- [ ] Кэш можно отключить через конфиг

---

## Заключение

Правильная реализация пагинации и кэширования:

- Улучшает пользовательский опыт
- Снижает нагрузку на API
- Ускоряет загрузку контента
- Экономит трафик

Следуйте этому руководству, и ваш плагин будет работать быстро и надёжно!

---

## Дополнительные ресурсы

- [Официальный пример Movian: async_page_load](https://github.com/Buksa/movian/tree/movian6/plugin_examples/async_page_load)
- [Готовая сетка каталога в movian-plugin-sdk](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/authoring/references/catalog-pagination.md) (на английском)
- [Page API](../plugins/api/page-api.md)
- [Исходный код плагина Anilibria.tv](https://github.com/Buksa/movian-plugin-anilibria.tv)

---

**Версия:** 1.1  
**Дата:** 2026-12-24  
