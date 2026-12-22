---
lang: ru
---

# Руководство разработчика по canonicalUrl для Movian плагинов

## 1. Быстрый старт

**Что такое canonicalUrl:** `canonicalUrl` — стабильный ключ истории воспроизведения. В проверенной C-реализации ключ используется для привязки строки к сохранённому состоянию, независимо от временного URL потока. Это не API для записи произвольной позиции. Данный справочник сверяется с C Movian 6 (`08cbfc5`); M7 и Movian Go требуют отдельной проверки.

**Минимальный пример:**
```javascript
// 1. Создайте функцию генерации стабильных ID
function getCanonicalUrl(content) {
    var parts = ['myplugin', content.type, content.id];
    if (content.type === 'serial') {
        parts.push(content.season || '0');
        parts.push(content.episode || '0');
    }
    return parts.join(':');
}

// 2. Передайте ключ в videoparams вместе с разрешённым URL потока
var item = page.appendItem('videoparams:' + JSON.stringify({
    canonicalUrl: getCanonicalUrl(content),
    sources: [{ url: content.streamUrl }]
}), 'video', { title: content.title });
// appendItem сам привязывает историю у video-строки.
```

---

## 2. Паттерны использования

### 2.1 API-based паттерн
```javascript
// Когда у вас есть стабильные ID из API
function getCanonicalUrl(content) {
    return 'api:' + content.service + ':' + content.type + ':' + content.id;
}

// Пример: 'api:netflix:movie:12345'
```

### 2.2 Web-scraping паттерн  
```javascript
// Когда парсите HTML и извлекаете ID из URL
function getCanonicalUrl(content) {
    var id = content.url.match(/\/video\/(\d+)/)[1];
    return 'scraped:' + content.domain + ':' + content.type + ':' + id;
}

// Пример: 'scraped:youtube:video:abc123'
```

### 2.3 Иерархический паттерн
```javascript
// Для сериалов с сезонами/эпизодами
function getCanonicalUrl(content) {
    var parts = ['plugin', content.type, content.id];
    if (content.type === 'serial') {
        parts.push(content.season || '0');
        parts.push(content.episode || '0');
    }
    return parts.join(':');
}

// Пример: 'plugin:serial:show123:2:5'
```

### 2.4 Videoparams паттерн
```javascript
// При передаче в движок воспроизведения
function playVideo(page, video) {
    var canonicalUrl = getCanonicalUrl(video);
    
    var vParams = {
        canonicalUrl: canonicalUrl,
        sources: [{ url: video.streamUrl }],
        title: video.title,
        year: video.year || 0
    };
    
    page.appendItem('videoparams:' + JSON.stringify(vParams), 'video', {
        title: video.title
    });
}
```

---

## 3. Movian API

### 3.1 Videoparams обработка
**Источник:** [C Page wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js#L316-L341)
```javascript
var metabind_url = url;
if(url.indexOf('videoparams:') == 0) {
  try {
    var x = JSON.parse(url.substring(12));
    if(typeof(x.canonicalUrl) == 'string') {
      metabind_url = x.canonicalUrl;
    } else {
      // При отсутствии canonicalUrl wrapper ищет первый строковый sources[i].url.
      for(var i = 0; i < x.sources.length; i++) {
        if(typeof(x.sources[i].url) == 'string') {
          metabind_url = x.sources[i].url;
          break;
        }
      }
    }
  } catch(e) {
  }
}
require('native/metadata').bindPlayInfo(root, metabind_url);
```

**Как работает:** этот фрагмент находится внутри `appendItem` для типа `video`. Повторно привязывать его к той же строке не нужно.

### 3.2 bindPlayInfo API
```javascript
// JavaScript уровень
require('native/metadata').bindPlayInfo(item.root, canonicalUrl);

// C уровень (src/ecmascript/es_metadata.c:107-112)
static int
es_bind_play_info(duk_context *ctx)
{
  struct prop *p = es_stprop_get(ctx, 0);
  const char *url = duk_to_string(ctx, 1);
  playinfo_bind_url_to_prop(url, p);
  return 0;
}
```

**Что делает:** подписывает дерево свойств на сохранённую историю данного ключа. Это не запись произвольной позиции. Не вызывайте вручную для `video`-строки, уже привязанной `appendItem`: в C создаются новые подписки, а не заменяется предыдущая привязка.

---

## 4. DO/DON'T

### ✅ DO - Правила

**1. Используйте стабильные ID**
```javascript
// ✅ ПРАВИЛЬНО
function getCanonicalUrl(content) {
    return 'myplugin:' + content.type + ':' + content.id;
}
```

**2. Привязывайте ключ при создании строки**
```javascript
var item = page.appendItem('videoparams:' + JSON.stringify({
    canonicalUrl: canonicalUrl,
    sources: [{ url: streamUrl }]
}), 'video', meta);
```
Если поток разрешается позже, используйте стабильный маршрут элемента как ключ и передайте этот же ключ в итоговый `videoparams:`.

**3. Передавайте в videoparams для воспроизведения**
```javascript
// ✅ ПРАВИЛЬНО
var vParams = {
    canonicalUrl: canonicalUrl,
    sources: [{ url: streamUrl }]
};
```

### ❌ DON'T - Антипаттерны

**1. НЕ используйте динамические URL**
```javascript
// ❌ НЕПРАВИЛЬНО
var canonicalUrl = 'https://site.com/video?token=' + Date.now();
```

**2. НЕ используйте session данные**
```javascript
// ❌ НЕПРАВИЛЬНО  
var canonicalUrl = 'movie:' + userId + ':' + sessionId + ':' + movieId;
```

**3. НЕ скрывайте ошибки**
Не маскируйте ошибку загрузки модуля пустым `catch`. Для стандартных `video`-строк используйте автоматическую привязку, а для нестандартной схемы проверьте точный контракт выбранной сборки.

---

## 5. Troubleshooting

### 5.1 Проблема: История не сохраняется
**Возможная причина:** временный URL меняется, а стабильный ключ не задан.
**Что проверить:** если URL меняется, передавайте тот же `canonicalUrl` в `vParams`. Нативный код получает ключ из [video_playback.c](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/video/video_playback.c#L291). Даже с ключом нужна проверка фактического сохранения позиции.
```javascript
var vParams = {
    canonicalUrl: canonicalUrl,  // Обязательно!
    sources: [{ url: streamUrl }]
};
```

### 5.2 Проблема: Позиция воспроизведения не запоминается  
**Проверка:** совпадает ли ключ до и после смены URL потока, идёт ли таймер, не выключен ли resume в плеере и была ли записана позиция при выходе. Для HLS отдельно проверьте медиачасы. Ни `bindVideoMetadata`, ни `bindPlayInfo` не задают произвольную начальную позицию.

### 5.3 Проблема: Ошибка bindPlayInfo
**Проверка:** для `video`-строки ручной вызов избыточен. Уточните доступность API и точный ключ в выбранном runtime; не подавляйте ошибку. Прогоняйте отдельно C, M7 и Go.

---

## 6. Полные примеры

Это фрагменты схемы с отложенным разрешением потока, а не готовые плагины: зарегистрируйте маршруты и реализуйте функции провайдера. URL строки каталога и `canonicalUrl` в окончательном `videoparams:` должны совпадать.

### 6.1 Фильмовый плагин
```javascript
// movie-plugin.js
function getCanonicalUrl(movie) {
    return 'mymovies:movie:' + encodeURIComponent(movie.id);
}

function appendMovies(page, movies) {
    movies.forEach(function(movie) {
        var canonicalUrl = getCanonicalUrl(movie);
        
        var meta = {
            title: movie.title,
            icon: movie.poster
        };
        
        // Зарегистрируйте соответствующий маршрут в JS плагина.
        page.appendItem(canonicalUrl, 'video', meta);
    });
}

function playMovie(page, movieId) {
    var movie = getMovieData(movieId);
    var canonicalUrl = getCanonicalUrl(movie);
    
    getVideoUrl(movieId, function(streamUrl) {
        var vParams = {
            canonicalUrl: canonicalUrl,
            sources: [{ url: streamUrl }],
            title: movie.title,
            year: movie.year
        };
        
        page.appendItem('videoparams:' + JSON.stringify(vParams), 'video', {
            title: movie.title
        });
    });
}
```

### 6.2 Сериальный плагин
```javascript
// series-plugin.js  
function getCanonicalUrl(content) {
    var parts = ['myseries', content.type, content.id];
    if (content.type === 'episode') {
        parts.push(content.season || '0');
        parts.push(content.episode || '0');
    }
    return parts.join(':');
}

function appendEpisodes(page, series) {
    series.episodes.forEach(function(episode) {
        var canonicalUrl = getCanonicalUrl({
            type: 'episode',
            id: series.id,
            season: episode.season,
            episode: episode.number
        });
        
        var meta = {
            title: 'S' + episode.season + 'E' + episode.number + ': ' + episode.title,
            icon: episode.still,
            vtype: 'tvseries',
            episode: {
                title: episode.title,
                number: parseInt(episode.number)
            },
            season: {
                number: parseInt(episode.season)
            }
        };
        
        // Этот стабильный URL должен открываться зарегистрированным маршрутом.
        page.appendItem(canonicalUrl, 'video', meta);
    });
}

function playEpisode(page, seriesId, season, episode) {
    var content = {
        type: 'episode',
        id: seriesId,
        season: season,
        episode: episode
    };
    var canonicalUrl = getCanonicalUrl(content);
    
    getEpisodeStream(seriesId, season, episode, function(streamUrl) {
        var vParams = {
            canonicalUrl: canonicalUrl,
            sources: [{ url: streamUrl }],
            title: 'S' + season + 'E' + episode,
            season: parseInt(season),
            episode: parseInt(episode)
        };
        
        page.appendItem('videoparams:' + JSON.stringify(vParams), 'video', {
            title: 'S' + season + 'E' + episode
        });
    });
}
```

---

## 7. Взаимосвязь с KVStore

### 7.1 Что такое KVStore
**KVStore** — ключевое хранилище C Movian. Нативный код плеера использует URL и системный домен для сохранённого состояния. Доступ из JavaScript к системному домену отдельно ограничен.

### 7.2 Структура данных в KVStore
**Источник:** `src/metadata/playinfo.c:141-148`
```c
mii->mii_playcount  =
  kv_url_opt_get_int(url, KVSTORE_DOMAIN_SYS, "playcount", 0);

mii->mii_lastplayed =
  kv_url_opt_get_int(url, KVSTORE_DOMAIN_SYS, "lastplayed", 0);

mii->mii_restartpos =
  kv_url_opt_get_int64(url, KVSTORE_DOMAIN_SYS, "restartposition", 0);
```

**Ключи KVStore для canonicalUrl:**
- `playcount` - количество просмотров
- `lastplayed` - время последнего просмотра (timestamp)
- `restartposition` - позиция воспроизведения в миллисекундах

### 7.3 Автоматическое сохранение истории
**Источник:** `src/metadata/playinfo.c:50-54`
```c
kv_url_opt_set(url, KVSTORE_DOMAIN_SYS, "playcount",
               KVSTORE_SET_INT, cur + 1);

kv_url_opt_set(url, KVSTORE_DOMAIN_SYS, "lastplayed",
               KVSTORE_SET_INT, (int)(time(NULL)));
```

**Источник:** `src/metadata/playinfo.c:68-70`
```c
kv_url_opt_set(url, KVSTORE_DOMAIN_SYS, "restartposition",
               f | (pos_ms <= 0 ? KVSTORE_SET_VOID : KVSTORE_SET_INT64),
               pos_ms);
```

### 7.4 Домены KVStore
**Источник:** `src/db/kvstore.h:32-34`
```c
#define KVSTORE_DOMAIN_SYS     1  // Системные данные (playcount, restartposition)
#define KVSTORE_DOMAIN_PROP    2  // Свойства элементов
#define KVSTORE_DOMAIN_PLUGIN  3  // Данные плагинов
#define KVSTORE_DOMAIN_SETTING 4  // Настройки
```

### 7.5 Прямой доступ к KVStore из плагина
**Источник:** [C native kvstore](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ecmascript/es_kvstore.c)

**Доступные функции:**
```javascript
var kvstore = require('native/kvstore');

// Чтение данных
var stringValue = kvstore.getString(canonicalUrl, 'plugin', 'myKey'); // undefined если не найдено
var intValue = kvstore.getInteger(canonicalUrl, 'plugin', 'myKey', defaultValue);
var boolValue = kvstore.getBoolean(canonicalUrl, 'plugin', 'myKey', defaultValue);

// Запись данных
kvstore.set(canonicalUrl, 'plugin', 'myKey', 'stringValue');  // строка
kvstore.set(canonicalUrl, 'plugin', 'myKey', 123);          // число
kvstore.set(canonicalUrl, 'plugin', 'myKey', true);         // boolean
kvstore.set(canonicalUrl, 'plugin', 'myKey', null);         // удалить
```

**ВАЖНО:** Из плагинов доступен только домен `'plugin'`!
**Источник:** `src/ecmascript/es_kvstore.c:34-37`
```c
if(!strcmp(domain, "plugin"))
  return KVSTORE_DOMAIN_PLUGIN;

duk_error(ctx, DUK_ERR_ERROR, "Unknown domain %s", domain);
```

**Правильные примеры:**
```javascript
// ✅ ПРАВИЛЬНО - только домен 'plugin'
var myRating = kvstore.getInteger(canonicalUrl, 'plugin', 'rating', 0);
kvstore.set(canonicalUrl, 'plugin', 'lastWatched', '2026-01-10');

// ❌ НЕПРАВИЛЬНО - домен 'sys' недоступен из плагинов
var playcount = kvstore.getInteger(canonicalUrl, 'sys', 'playcount', 0); // ОШИБКА!
```

**Чтение системных данных через settings:**
```javascript
// Для чтения системных данных используйте metadata API
try {
    var metadata = require('native/metadata');
    // Но прямой доступ к sys домену из плагина заблокирован
} catch (e) {
    // Используйте каналы metadata API
}
```

### 7.6 Очистка истории

**ВАЖНО:** Прямая очистка системных данных (`sys` домен) из плагинов невозможна!

**Источник:** `src/ecmascript/es_kvstore.c:34-37`
```c
if(!strcmp(domain, "plugin"))
  return KVSTORE_DOMAIN_PLUGIN;

duk_error(ctx, DUK_ERR_ERROR, "Unknown domain %s", domain);
```

**Что можно очищать из плагина:**
```javascript
// ✅ ПРАВИЛЬНО - очистка только plugin домена
kvstore.set(canonicalUrl, 'plugin', 'myRating', null);
kvstore.set(canonicalUrl, 'plugin', 'watchDate', null);
```

Нативное управление историей принадлежит плееру. Не следует предполагать, что отметка о полном просмотре обнуляет счётчик просмотров. Пользовательское значение `ignoreHistory` в `plugin` не очищает и не отключает системную историю. Для проверки используйте отдельный профиль.

### 7.7 Проверка resume

1. Проиграйте разрешённый локальный эпизод до известных 25–30 секунд.
2. Выйдите из видео, получите другой URL того же эпизода.
3. Подтвердите неизменность ключа и фактическую позицию при возобновлении, а не только значение `restartpos` на строке.
4. Откройте соседний эпизод; он не должен наследовать позицию.
5. Повторите для HLS и на каждой нужной сборке отдельно.

См. [Core APIs: Item Methods](../plugins/api/core-api.md#item-methods) и [C playinfo](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/metadata/playinfo.c). Проверка источника не равна живому тесту.

---

## Ключевые моменты

- **Стабильность:** `canonicalUrl` должен быть постоянным для одного и того же контента
- **Уникальность:** Разный контент должен иметь разные `canonicalUrl`
- **Автоматическая обработка:** Movian автоматически извлекает `canonicalUrl` из `videoparams`
- **История:** `bindPlayInfo` связывает свойства элемента с сохранённой историей
- **Привязка:** не дублируйте автоматический вызов `bindPlayInfo` для video-строки.
- **KVStore интеграция:** `canonicalUrl` определяет ключ нативной истории; JS kvstore не открывает системный домен

**Границы:** описанное подтверждено по источникам C. Воспроизведение, сохранение и восстановление позиции на M7 и Go необходимо проверять отдельно.
