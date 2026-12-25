---
lang: ru
---

# Руководство разработчика по canonicalUrl для Movian плагинов

## 1. Быстрый старт

**Что такое canonicalUrl:** `canonicalUrl` — стабильный идентификатор контента, который Movian использует для истории воспроизведения (позиция, счётчик просмотров, статус просмотра). Он связывает контент с записями KVStore по URL.

**Минимальный пример (фрагмент внутри Route; `page` и `content` заданы плагином):**
```javascript
page.type = 'directory';

// 1. Создайте функцию генерации стабильных ID
function getCanonicalUrl(content) {
    var parts = ['myplugin', content.type, content.id];
    if (content.type === 'serial') {
        parts.push(content.season || '0');
        parts.push(content.episode || '0');
    }
    return parts.join(':');
}

// 2. Передайте ключ истории плееру внутри videoparams
var url = 'videoparams:' + JSON.stringify({
    canonicalUrl: getCanonicalUrl(content),
    title: content.title,
    sources: [{ url: content.streamUrl }]
});

// 3. appendItem типа video сам привязывает историю к canonicalUrl
page.appendItem(url, 'video', { title: content.title });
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

// Пример: 'scraped:example.com:video:12345'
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
**Источник:** `res/ecmascript/modules/movian/page.js:321-340`
```javascript
var metabind_url = url;
if(url.indexOf('videoparams:') == 0) {
  try {
    var x = JSON.parse(url.substring(12));
    if(typeof(x.canonicalUrl) == 'string') {
      metabind_url = x.canonicalUrl;
    } else {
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

**Как работает:** Movian автоматически извлекает `canonicalUrl` из `videoparams` и вызывает `bindPlayInfo`.

### 3.2 bindPlayInfo API
```javascript
// JavaScript уровень
require('native/metadata').bindPlayInfo(item.root, canonicalUrl);
```

```c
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

**Что делает:** Привязывает свойства пункта к истории в KVStore по URL.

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

**2. Делайте URL пункта равным ключу истории**

Пусть `canonicalUrl` будет адресом маршрута вашего плагина. Тогда `appendItem` сам привяжет пункт к нужной истории, и вызывать `bindPlayInfo` не нужно:
```javascript
// Маршрут '^myplugin:movie:(.+)$' открывает этот адрес и передаёт
// тот же canonicalUrl в videoparams.
page.appendItem(canonicalUrl, 'video', meta);
```

Если URL пункта другой (например, `play:123`), ручной вызов `bindPlayInfo(item.root, canonicalUrl)` покажет верную историю, но привязка к `play:123` тоже останется. Присваивание `item.root.playcount` тогда запишет счётчик под обоими ключами.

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

**3. НЕ передавайте в `bindPlayInfo` сам `item`** — нужен `item.root`, иначе будет исключение.
```javascript
// ❌ bindPlayInfo(item, canonicalUrl);
// ✅ bindPlayInfo(item.root, canonicalUrl);
```

---

## 5. Troubleshooting

### 5.1 Проблема: История не сохраняется
**Причина:** Отсутствует `canonicalUrl` в videoparams
**Решение:** Убедитесь, что `canonicalUrl` передается в `vParams`
```javascript
var vParams = {
    canonicalUrl: canonicalUrl,  // Обязательно!
    sources: [{ url: streamUrl }]
};
```

### 5.2 Проблема: Позиция воспроизведения не запоминается
**Причина:** Плеер пишет историю под другим ключом: URL менялся между запусками или в `videoparams` нет `canonicalUrl`.
**Решение:** Передавайте постоянный `canonicalUrl` в `videoparams`; после достижения порога просмотра (по умолчанию 90%, настройка «Count video as played when reaching») позиция очищается. Проверьте и настройку «Resume video playback»: «Ask» спрашивает, продолжать ли, «Always» продолжает сразу, «Never» всегда начинает сначала.
```javascript
// Фрагмент внутри Route; значения заданы плагином.
var vParams = {
    canonicalUrl: canonicalUrl,
    sources: [{ url: streamUrl }]
};
```

### 5.3 Проблема: Ошибка bindPlayInfo
**Причина:** В `bindPlayInfo` передан `item`, а не `item.root`.
**Решение:** Передайте корневой узел пункта:
```javascript
require('native/metadata').bindPlayInfo(item.root, canonicalUrl);
```

---

## 6. Полные примеры

### 6.1 Фильмовый плагин
```javascript
// movie-plugin.js
var page = require('movian/page');

function getCanonicalUrl(movie) {
    return 'mymovies:movie:' + movie.id;
}

function appendMovies(page, movies) {
    movies.forEach(function(movie) {
        var canonicalUrl = getCanonicalUrl(movie);
        
        var meta = {
            title: movie.title,
            icon: movie.poster
        };
        
        // URL пункта совпадает с ключом истории: appendItem привяжет её сам.
        page.appendItem(canonicalUrl, 'video', meta);
    });
}

new page.Route('^mymovies:movie:(.+)$', playMovie);

// getMovieData() и getVideoUrl() — функции плагина.
function playMovie(page, movieId) {
    page.type = 'directory';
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
var page = require('movian/page');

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
        
        // URL пункта совпадает с ключом истории: appendItem привяжет её сам.
        page.appendItem(canonicalUrl, 'video', meta);
    });
}

new page.Route('^myseries:episode:([^:]+):([^:]+):([^:]+)$', playEpisode);

// getEpisodeStream() — функция плагина.
function playEpisode(page, seriesId, season, episode) {
    page.type = 'directory';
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
**KVStore** - это ключевое хранилище Movian, которое используется для сохранения метаданных воспроизведения. `canonicalUrl` является ключом для доступа к данным в KVStore.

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
               KVSTORE_SET_INT, cur + inc);

kv_url_opt_set(url, KVSTORE_DOMAIN_SYS, "lastplayed",
               KVSTORE_SET_INT, (int)(time(NULL)));
```

**Источник:** `src/metadata/playinfo.c:68-70`
```c
kv_url_opt_set(url, KVSTORE_DOMAIN_SYS, "restartposition",
               f | (pos_ms <= 0 ? KVSTORE_SET_VOID : KVSTORE_SET_INT64),
               pos_ms);
```

**Когда плеер пишет историю, зависит от типа потока:**

| | Обычный файл (MP4, MKV) | HLS (`.m3u8`) |
|---|---|---|
| `restartposition` | примерно каждые 5 секунд и при выходе | только при выходе из видео |
| `lastplayed` | при запуске и после достижения порога просмотра | только после достижения порога просмотра |
| `playcount` | +1 после достижения порога просмотра или конца видео | так же |

Поэтому, если плеер аварийно завершился во время HLS, позиция этого просмотра не сохранится. **Источник:** `src/fileaccess/fa_video.c:343-389, 868`, `src/backend/hls/hls.c:1159-1165, 1826-1843`.

### 7.4 Домены KVStore
**Источник:** `src/db/kvstore.h:32-34`
```c
#define KVSTORE_DOMAIN_SYS     1  // Системные данные (playcount, restartposition)
#define KVSTORE_DOMAIN_PROP    2  // Свойства элементов
#define KVSTORE_DOMAIN_PLUGIN  3  // Данные плагинов
#define KVSTORE_DOMAIN_SETTING 4  // Настройки
```

### 7.5 Прямой доступ к KVStore из плагина
**Источник:** `src/ecmascript/es_kvstore.c:120-126`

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

**Чтение истории привязанного пункта через свойства:**
```javascript
var prop = require('movian/prop');

// item — пункт типа 'video' или пункт, привязанный через bindPlayInfo
prop.subscribeValue(item.root.playcount, function(v) {
    console.log('playcount:', v);
}, { autoDestroy: true });
```

У привязанного пункта есть три свойства: `playcount`, `lastplayed` (время Unix в секундах) и `restartpos` (позиция в **секундах**; в KVStore она хранится в миллисекундах под именем `restartposition`).

**Чтение истории по ключу, без пункта на странице:**
```javascript
var prop = require('movian/prop');

function readHistory(canonicalUrl) {
    var root = prop.createRoot();
    require('native/metadata').bindPlayInfo(root, canonicalUrl);
    var info = {
        playcount: Number(root.playcount),
        lastplayed: Number(root.lastplayed),
        restartpos: Number(root.restartpos)
    };
    prop.destroy(root);  // иначе привязка останется в памяти
    return info;
}
```

### 7.6 Очистка истории

**ВАЖНО:** Через `native/kvstore` домен `'sys'` недоступен. У привязанного пункта можно сбросить счётчик присваиванием `item.root.playcount = 0;`. `restartposition` и `lastplayed` из плагина не меняются.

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

**Системные данные очищаются только Movian:**

- `playcount` - увеличивается на 1 при достижении порога просмотра (по умолчанию 90%) или конца видео
- `lastplayed` и `restartposition` - когда они обновляются, показано в таблице раздела 7.3; `restartposition` очищается после достижения порога просмотра или конца видео

Системные записи `sys` нельзя очищать из плагина. Если нужно игнорировать историю в логике самого плагина, храните отдельный флаг в доступном домене `plugin`:
```javascript
var ignoreHistory = kvstore.getBoolean(canonicalUrl, 'plugin', 'ignoreHistory', false);
kvstore.set(canonicalUrl, 'plugin', 'ignoreHistory', true);
```

### 7.7 Как проверить, что просмотр продолжается

1. Включите видео, подождите 10 секунд и выйдите кнопкой «Назад».
2. Откройте то же видео ещё раз. Если сайт каждый раз выдаёт новую ссылку на поток, пусть она будет новой.
3. Movian должен спросить «Resume from 0:10» (при настройке «Ask»). Ответьте «Yes» и убедитесь, что видео идёт с этого места.
4. Откройте соседнюю серию: она должна начаться сначала.
5. Повторите для HLS, если плагин его использует.

Если вопрос не появился, сравните `canonicalUrl` первого и второго запуска: они должны совпадать буква в букву. Поведение описано для Movian на C; Movian Go проверяйте отдельно.

---

## Ключевые моменты

- **Стабильность:** `canonicalUrl` должен быть постоянным для одного и того же контента
- **Уникальность:** Разный контент должен иметь разные `canonicalUrl`
- **Автоматическая обработка:** Movian автоматически извлекает `canonicalUrl` из `videoparams`
- **История:** `bindPlayInfo` связывает элемент с историей в KVStore
- **Привязка истории:** Делайте URL пункта равным `canonicalUrl`, тогда `bindPlayInfo` вызывать не нужно
- **KVStore интеграция:** `canonicalUrl` используется как ключ для доступа к истории воспроизведения в KVStore
