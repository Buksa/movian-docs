# Subtitles API

Complete reference for the Subtitles API, enabling plugins to provide subtitle search and download capabilities for video playback.

## Table of Contents

- [Overview](#overview)
- [Module Import](#module-import)
- [Core Functions](#core-functions)
- [Provider Implementation](#provider-implementation)
- [Request Object](#request-object)
- [Subtitle Object](#subtitle-object)
- [Language Support](#language-support)
- [Practical Use Cases](#practical-use-cases)
- [Best Practices](#best-practices)
- [Common Pitfalls](#common-pitfalls)
- [API Quick Reference](#api-quick-reference)
- [See Also](#see-also)

---

## Overview

The Subtitles API allows plugins to register as subtitle providers, enabling Movian to search and download subtitles from external sources. This system integrates seamlessly with Movian's video player, allowing users to select subtitles during playback.

### How It Works

1. Plugin registers a subtitle provider using `subtitles.addProvider()`
2. When subtitle search is eligible, Movian calls enabled providers one after another
3. Each provider receives a request object with video metadata
4. Provider searches its subtitle database/API
5. Provider calls `req.addSubtitle()` for each found subtitle
6. Movian displays available subtitles to the user
7. User selects subtitle, Movian downloads and displays it

### Use Cases

**🌍 OpenSubtitles Integration:**

- Search OpenSubtitles.org database
- Download subtitles by file hash
- Multiple language support

**📁 Local Subtitles:**

- Movian scans the folder of a directly opened video itself, but not for a `videoparams:` video; plugins can search configured locations
- Support for .srt, .ass, .vtt files
- Named matching (movie.srt → movie.mp4)

**🔍 Custom Providers:**

- Private subtitle APIs
- Premium subtitle services
- Community subtitle databases

**🌐 Multi-Language Support:**

- Automatic language detection
- Priority language selection
- Fallback languages

---

## Module Import

```javascript
var subtitles = require('movian/subtitles');
```

**Source:** `res/ecmascript/modules/movian/subtitles.js`

---

## Core Functions

### subtitles.addProvider(callback)

Registers a subtitle provider function that will be called when Movian needs subtitles for a video.

**Function Signature:**
```javascript
subtitles.addProvider(function(request) {
    // Search for subtitles
    // Call request.addSubtitle() for each result
});
```

**Parameters:**

- `callback` (Function): Provider function that receives request object

**Returns:** None

**Example:**
```javascript
subtitles.addProvider(function(req) {
    console.log("Searching subtitles for: " + (req.title || ""));
    
    // Search logic here
    // ...
    
    // Add found subtitle
    req.addSubtitle(
        "http://example.com/subtitle.srt",
        "English subtitle",
        "eng",
        "srt",
        "MyProvider",
        100
    );
});
```

**Important Notes:**

- Provider is registered for the entire plugin lifetime
- Callback is called only when the video has a title, IMDb ID, or file hash, and the provider is enabled
- Multiple providers can be registered; enabled providers are called sequentially
- Provider should be registered once during plugin initialization

### subtitles.getLanguages()

Returns the user's preferred subtitle language codes, with zero to three entries.

**Function Signature:**
```javascript
var languages = subtitles.getLanguages();
```

**Returns:** Array of strings (language codes like "eng", "rus", "spa")

**Example:**
```javascript
var langs = subtitles.getLanguages();
console.log("Preferred languages: " + langs.join(", "));
// Output example: eng, rus
```

**Use Cases:**

- Display preferred languages in settings
- Validate language codes
- Build language selection UI

---

## Provider Implementation

### Request Object

The request object is passed to your provider callback and contains information about the video being played.

#### Properties

| Property | Type | Description |
|----------|------|-------------|
| `title` | string | Video title, when available |
| `imdb` | string | IMDb ID, when available |
| `season` | number | Season number, when available |
| `episode` | number | Episode number, when available |
| `year` | number | Release year, when available |
| `duration` | number | Duration in seconds, when available |
| `filesize` | number | File size in bytes, when available |
| `opensubhash` | string | OpenSubtitles hash, when available |
| `subdbhash` | string | SubDB hash, when available |

#### Methods

##### request.addSubtitle(url, title, language, format, source, score)

Adds a subtitle to the search results.

**Parameters:**

- `url` (string): Direct download URL for the subtitle file
- `title` (string): Display name for the subtitle
- `language` (string): Language code (3-letter ISO 639-2)
- `format` (string): File format ("srt", "ass", "ssa", "vtt", "sub")
- `source` (string): Provider name (shown to user)
- `score` (number): Added to the provider's base score; keep it in 0-100 so it cannot outrank provider priority

**Returns:** None

**Example:**
```javascript
req.addSubtitle(
    "https://example.com/subtitles/movie_eng.srt",
    "English (HI)",
    "eng",
    "srt",
    "OpenSubtitles",
    95
);
```

**Best Practices:**

- Always provide direct download URLs (no redirects)
- Use descriptive titles (include quality, source, HI if hearing impaired)
- Score 90-100 for exact matches (same release group)
- Score 70-89 for good matches (same video, different source)
- Score 50-69 for approximate matches (same movie/show)
- Include language in title if not obvious (e.g., "English - BluRay")

### Complete Provider Example

```javascript
var subtitles = require('movian/subtitles');
var http = require('movian/http');

subtitles.addProvider(function(req) {
    // The request has title and media metadata, but no file, URL, or requested-language field.
    console.log("Subtitle search: " + (req.title || ""));
    console.log("IMDB: " + (req.imdb || "unknown"));
    
    // Build search query from the title and optional episode metadata.
    var query = req.imdb || req.title || "";
    var searchUrl = "https://api.example.com/subtitles/search" +
        "?q=" + encodeURIComponent(query) +
        "&season=" + (req.season || "") +
        "&episode=" + (req.episode || "");
    
    // Perform search
    try {
        http.request(searchUrl, {
            method: 'GET',
            // `movian/http` does not read a per-request `timeout` option.
        }, function(err, response) {
            if (err) {
                console.error("Subtitle search failed: " + err);
                return;
            }
            
            try {
                var results = JSON.parse(response.toString());
                
                if (!Array.isArray(results)) {
                    console.error("Invalid response format");
                    return;
                }
                
                // Add each subtitle
                results.forEach(function(sub) {
                    req.addSubtitle(
                        sub.download_url,
                        sub.title + " (" + sub.uploader + ")",
                        sub.language,
                        sub.format,
                        "MyProvider",
                        calculateScore(sub, req)
                    );
                });
                
                console.log("Found " + results.length + " subtitles");
                
            } catch (e) {
                console.error("Failed to parse response: " + String(e));
            }
        });
        
    } catch (e) {
        console.error("Request failed: " + String(e));
    }
});

function calculateScore(subtitle, request) {
    var score = 50; // Base score
    
    // Boost for a title match against the subtitle filename
    if (request.title && subtitle.filename &&
        subtitle.filename.indexOf(request.title.replace(/\.[^/.]+$/, "")) !== -1) {
        score += 30;
    }
    
    // Boost for verified/uploaded by trusted user
    if (subtitle.verified) {
        score += 10;
    }
    
    // Boost for downloads count (popularity)
    if (subtitle.downloads > 1000) {
        score += 5;
    }
    
    // Penalize for machine translation
    if (subtitle.machine_translated) {
        score -= 20;
    }
    
    return Math.min(100, Math.max(0, score));
}
```

---

## Subtitle Object

When adding a subtitle via `request.addSubtitle()`, you provide these fields:

### url (required)

**Type:** string

**Description:** Direct download URL for the subtitle file.

**Requirements:**

- Must be a direct link (no redirects)
- Must return the subtitle file content
- Should be accessible without authentication (or use token in URL)

**Examples:**
```javascript
// Good: Direct link
"https://subtitles.example.com/download/12345.srt?token=abc"

// Bad: Redirects or requires authentication
"https://subtitles.example.com/download?id=12345"  // May redirect
```

### title (required)

**Type:** string

**Description:** Display name shown to the user.

**Best Practices:**

- Include language if not obvious
- Add quality info (BluRay, WEB-DL, etc.)
- Add "HI" for hearing impaired
- Keep under 50 characters

**Examples:**
```javascript
"English"                                    // Basic
"English (BluRay)"                           // With quality
"English HI (Hearing Impaired)"             // Hearing impaired
"Русский (Russian)"                          // Non-English language
"English - Synced for release"              // Sync info
```

### language (required)

**Type:** string

**Description:** ISO 639-2 language code (3 letters).

**Common Codes:**

- "eng" - English
- "rus" - Russian
- "spa" - Spanish
- "fra" - French
- "deu" - German
- "jpn" - Japanese
- "chi" - Chinese
- "ita" - Italian
- "por" - Portuguese
- "pol" - Polish

**Full List:** See [ISO 639-2](https://www.loc.gov/standards/iso639-2/php/code_list.php)

**Example:**
```javascript
req.addSubtitle(url, "English", "eng", "srt", source, score);
```

### format (required)

**Type:** string

**Description:** Subtitle file format.

**Supported Formats:**

- "srt" - SubRip (most common)
- "ass" - Advanced SubStation Alpha
- "ssa" - SubStation Alpha
- "vtt" - WebVTT
- "sub" - MicroDVD or VobSub

**Example:**
```javascript
req.addSubtitle(url, "English", "eng", "srt", source, score);
```

### source (required)

**Type:** string

**Description:** Provider name shown to user.

**Best Practices:**

- Use consistent name across all your subtitles
- Keep it short (under 20 characters)
- Don't include version numbers

**Examples:**
```javascript
"OpenSubtitles"
"LocalFiles"
"MySubtitleAPI"
```

### score (required)

**Type:** number

**Description:** Added to the provider's base score; use 0-100 to rank results within your provider without overriding provider priority.

**Scoring Guidelines:**

- **100:** Exact match (same release group, same file)
- **90-99:** Perfect sync (same video version)
- **80-89:** Good sync (slightly different source)
- **60-79:** Acceptable (same movie/show, timing may vary)
- **40-59:** Approximate (same content, may need adjustment)
- **0-39:** Poor match (may not sync well)

**Example:**
```javascript
req.addSubtitle(url, title, lang, format, source, 95);  // Excellent match
req.addSubtitle(url, title, lang, format, source, 75);  // Good match
```

---

## Language Support

### Getting Preferred Languages

```javascript
var subtitles = require('movian/subtitles');
var languages = subtitles.getLanguages();

console.log("Preferred languages: " + languages.length);
// Example output: ["eng", "rus"] (zero to three preferred languages)
```

### Language Code Reference

**Most Common:**

| Code | Language | Native Name |
|------|----------|-------------|
| eng | English | English |
| rus | Russian | Русский |
| spa | Spanish | Español |
| fra | French | Français |
| deu | German | Deutsch |
| jpn | Japanese | 日本語 |
| chi | Chinese | 中文 |
| ita | Italian | Italiano |
| por | Portuguese | Português |
| pol | Polish | Polski |
| ara | Arabic | العربية |
| kor | Korean | 한국어 |
| tur | Turkish | Türkçe |
| dut | Dutch | Nederlands |
| swe | Swedish | Svenska |

### Language Selection

The provider request has no requested-language field. A provider may use its own preferred-language setting to rank returned subtitles or pass each result's language to `addSubtitle()`.


```javascript
var subtitles = require('movian/subtitles');
var config = require('movian/store').create('subtitle_provider_settings');
var preferredLanguage = config.preferredLanguage || "eng";
subtitles.addProvider(function(req) {
    // searchSubtitles is a plugin-defined provider helper.
    searchSubtitles(req, preferredLanguage);
});
```

---

## Practical Use Cases

### Use Case 1: OpenSubtitles Provider
The OpenSubtitles URLs and response fields below are illustrative third-party API examples, not verified against the service.


Integrate with OpenSubtitles API.

```javascript
var subtitles = require('movian/subtitles');
var http = require('movian/http');
var config = require('movian/store').create('subtitle_provider_settings');

// OpenSubtitles API configuration
var OS_API_URL = "https://rest.opensubtitles.org/search";
var OS_USER_AGENT = "MovianPlugin v1.0";

subtitles.addProvider(function(req) {
    if (!req.title && !req.imdb && !req.opensubhash) {
        return;
    }
    
    // The core supplies hashes only when it has them; no file path is supplied.
    var searchUrl = OS_API_URL;
    var params = [];
    
    if (req.opensubhash) {
        params.push("hash=" + req.opensubhash);
    }
    
    if (req.imdb) {
        params.push("imdbid=" + req.imdb.replace("tt", ""));
    }
    
    if (req.title) {
        params.push("query=" + encodeURIComponent(req.title));
    }
    if (config.preferredLanguage) {
        params.push("sublanguageid=" + getOSLanguageCode(config.preferredLanguage));
    }
    
    searchUrl += "?" + params.join("&");
    
    console.log("OpenSubtitles search: " + searchUrl);
    
    // Search
    http.request(searchUrl, {
        headers: {
            "User-Agent": OS_USER_AGENT,
            "X-User-Agent": OS_USER_AGENT
        },
        // `movian/http` does not read a per-request `timeout` option.
    }, function(err, response) {
        if (err) {
            console.error("OpenSubtitles error: " + err);
            return;
        }
        
        try {
            var data = JSON.parse(response.toString());
            
            if (!data || !Array.isArray(data)) {
                return;
            }
            
            data.forEach(function(sub) {
                var score = calculateOpenSubtitlesScore(sub, req);
                
                req.addSubtitle(
                    sub.SubDownloadLink,
                    sub.SubFileName + " (" + sub.SubLanguageID + ")",
                    getStandardLangCode(sub.SubLanguageID),
                    sub.SubFormat.toLowerCase(),
                    "OpenSubtitles",
                    score
                );
            });
            
        } catch (e) {
            console.error("Parse error: " + String(e));
        }
    });
});

function calculateOpenSubtitlesScore(sub, req) {
    var score = 50;
    
    // Boost for hash match (exact file)
    if (sub.MovieHashMatch) {
        score += 40;
    }
    
    // Boost for IMDB match
    if (req.imdb && sub.IDMovieImdb === req.imdb) {
        score += 30;
    }
    
    // Boost for high rating
    score += Math.min(10, sub.SubRating || 0);
    
    // Boost for downloads (popularity)
    score += Math.min(10, (sub.SubDownloadsCnt || 0) / 1000);
    
    return Math.min(100, score);
}

function getOSLanguageCode(lang) {
    // Convert ISO 639-2 to OpenSubtitles format
    var mapping = {
        "eng": "eng",
        "rus": "rus",
        "spa": "spa",
        // ... more mappings
    };
    return mapping[lang] || lang;
}

function getStandardLangCode(osLang) {
    // Convert back to ISO 639-2
    return osLang.toLowerCase();
}
```

### Use Case 2: Configured Local Subtitle Directory
Movian already scans the video's own folder; this example searches an additional plugin-configured directory.


Search a plugin-configured local directory by the request title. The provider request carries no video URL or filesystem path. `native/fs` reads are limited to the plugin's own directory and storage unless the manifest grants `bypassFileACLRead`; failed reads are logged and stop this provider example.

```javascript
var subtitles = require('movian/subtitles');
var fs = require('native/fs');
var config = require('movian/store').create('subtitle_provider_settings');

subtitles.addProvider(function(req) {
    // config.subtitleDirectory is a plugin setting containing a local directory URL.
    var directory = config.subtitleDirectory;
    if (!directory || !req.title) {
        return;
    }

    var videoName = req.title.replace(/\.[^/.]+$/, "");
    var directoryUrl = directory.replace(/\/?$/, "/");
    var files;
    try {
        files = fs.readdir(directory);
    } catch (e) {
        console.error("Cannot read " + directory + ": " + e);
        return;
    }

    for (var i = 0; i < files.length; i++) {
        var filename = files[i];
        if (filename.indexOf(videoName + ".") !== 0) {
            continue;
        }

        var formatMatch = /\.(srt|ass|ssa|vtt|sub)$/i.exec(filename);
        if (!formatMatch) {
            continue;
        }
        var languageMatch = /\.([a-z]{3})\.(srt|ass|ssa|vtt|sub)$/i.exec(filename);
        var language = languageMatch
            ? languageMatch[1].toLowerCase()
            : (config.preferredLanguage || "eng");
        req.addSubtitle(directoryUrl + filename, filename, language,
                        formatMatch[1].toLowerCase(), "Local", 80);
    }
});
```

### Use Case 3: Multi-Provider with Caching

Combine multiple providers with local caching.

```javascript
var subtitles = require('movian/subtitles');
var store = require('movian/store');
var http = require('movian/http');

// Cache storage
var cache = store.create("subtitle_cache");

// Cache duration: 24 hours
var CACHE_DURATION = 24 * 60 * 60 * 1000;  // Example plugin policy, not a Movian cache default.

function getCachedSubtitles(key) {
    var entries = cache.entries || {};
    var cached = entries[key];
    if (!cached) return null;
    
    if (Date.now() - cached.timestamp > CACHE_DURATION) {
        var next = JSON.parse(JSON.stringify(entries));
        next[key] = undefined;
        cache.entries = next;
        return null;
    }
    
    return cached.results;
}

function setCachedSubtitles(key, results) {
    if (!results.length) return;
    var entries = JSON.parse(JSON.stringify(cache.entries || {}));
    entries[key] = {
        timestamp: Date.now(),
        results: results
    };
    cache.entries = entries;
}

// Provider 1: OpenSubtitles
function openSubtitlesProvider(req) {
    var cacheKey = JSON.stringify([
        req.imdb || "", req.title || "", req.season || 0, req.episode || 0
    ]);
    var cached = getCachedSubtitles(cacheKey);
    
    if (cached) {
        console.log("Using cached OpenSubtitles results");
        cached.forEach(function(sub) {
            req.addSubtitle(sub.url, sub.title, sub.lang, sub.format, sub.source, sub.score);
        });
        return;
    }
    
    var results = [];
    
    // Search OpenSubtitles...
    // (implementation similar to Use Case 1)
    
    // Cache only nonempty results; empty results would suppress future searches.
    setCachedSubtitles(cacheKey, results);
}

// Provider 2: Local Files
function localProvider(req) {
    // Implementation from Use Case 2
}

// Register both providers
subtitles.addProvider(openSubtitlesProvider);
subtitles.addProvider(localProvider);
```

### Use Case 4: Custom Premium Provider

Implement a custom provider with authentication.

```javascript
var subtitles = require('movian/subtitles');
var store = require('movian/store');
var http = require('movian/http');

var config = store.create("premium_provider_config");
var settings = require('movian/settings');
var pluginSettings = new settings.globalSettings(
    'premium_provider', 'Premium Subtitles', Plugin.path + 'logo.png', 'Provider settings'
);

// Settings for API key
pluginSettings.createString("subtitle_api_key", "Subtitle API Key", "", function(value) {
    config.api_key = value;
});

subtitles.addProvider(function(req) {
    if (!config.api_key) {
        console.log("No API key configured");
        return;
    }
    
    var apiUrl = "https://api.premium-subtitles.com/v1/search" +
        "?token=" + encodeURIComponent(config.api_key) +
        "&q=" + encodeURIComponent(req.title || "");
    
    if (req.imdb) {
        apiUrl += "&imdb=" + req.imdb;
    }
    
    http.request(apiUrl, {
        verifySSL: true,  // The request carries a key; verification is off by default.
        headers: {
            "Authorization": "Bearer " + config.api_key
        },
        // `movian/http` does not read a per-request `timeout` option.
    }, function(err, response) {
        if (err) {
            console.error("Premium API error: " + err);
            return;
        }
        
        try {
            var data = JSON.parse(response.toString());
            
            if (data.subtitles) {
                data.subtitles.forEach(function(sub) {
                    req.addSubtitle(
                        sub.download_url + "?token=" + config.api_key,
                        sub.name + " [Premium]",
                        sub.language,
                        sub.format,
                        "PremiumSubs",
                        sub.quality_score
                    );
                });
            }
        } catch (e) {
            console.error("Parse error: " + e);
        }
    });
});
```

---

## Best Practices

### 1. Always Handle Errors

```javascript
subtitles.addProvider(function(req) {
    try {
        // Synchronous provider setup and search logic.
    } catch (e) {
        console.error("Provider error: " + String(e));
    }
});

// A try/catch around registration does not catch errors raised later inside
// asynchronous HTTP callbacks; wrap each callback body separately.
```

### 2. No Per-Request Timeout

```javascript
http.request(url, {
    // `movian/http` does not read a per-request `timeout` option.
}, function(err, response) {
    // Handle response
});
```

### 3. Validate Responses

```javascript
try {
    var data = JSON.parse(response.toString());
    
    if (!data || !Array.isArray(data.subtitles)) {
        console.error("Invalid response format");
        return;
    }
    
    // Process results
} catch (e) {
    console.error("Parse error: " + String(e));
}
```

### 4. Score Appropriately

```javascript
// Good: Meaningful scores
req.addSubtitle(url, title, lang, format, source, 95);  // Exact match
req.addSubtitle(url, title, lang, format, source, 75);  // Good match
req.addSubtitle(url, title, lang, format, source, 50);  // Approximate

// Bad: All same score
req.addSubtitle(url, title, lang, format, source, 100); // All "perfect"
```

### 5. Support Multiple Languages

```javascript
var subtitles = require('movian/subtitles');
var config = require('movian/store').create('subtitle_provider_settings');
subtitles.addProvider(function(req) {
    // The request does not carry a requested language; use plugin configuration.
    var primaryLanguage = config.primaryLanguage || "eng";
    var fallbacks = config.fallbackLanguages || [];
    searchSubtitles(req, primaryLanguage); // searchSubtitles is a plugin-defined helper
    fallbacks.forEach(function(lang) {
        if (lang !== primaryLanguage) {
            searchSubtitles(req, lang); // searchSubtitles is a plugin-defined helper
        }
    });
});
```

### 6. Cache Results

```javascript
var cache = {};
var CACHE_TIME = 60 * 60 * 1000; // 1 hour

subtitles.addProvider(function(req) {
    var key = JSON.stringify([req.imdb || "", req.title || "", req.season || 0, req.episode || 0]);
    var cached = cache[key];
    
    if (cached && (Date.now() - cached.time < CACHE_TIME)) {
        // Use cached results
        cached.results.forEach(function(sub) {
            req.addSubtitle(sub.url, sub.title, sub.lang, sub.format, sub.source, sub.score);
        });
        return;
    }
    
    // Search and cache results
    // ...
});
```

---

## Common Pitfalls

### Pitfall 1: Not Checking Request Data

```javascript
// ❌ Wrong: Assumes all fields exist
var imdb = req.imdb;  // May be undefined

// ✅ Correct: Check fields
var imdb = req.imdb || null;
if (imdb) {
    // Use IMDB
}
```

### Pitfall 2: Synchronous Network Requests

```javascript
// ❌ Wrong: Blocks UI
var response = http.request(url);  // SYNC

// ✅ Correct: Use async
http.request(url, {}, function(err, response) {
    // Handle response
});
```

### Pitfall 3: Not Encoding URLs

```javascript
// ❌ Wrong: Special characters break URL
var url = "https://api.example.com/search?q=" + req.title;

// ✅ Correct: Encode components
var url = "https://api.example.com/search?q=" + encodeURIComponent(req.title);
```

### Pitfall 4: Ignoring Language Code

```javascript
// ❌ Wrong: Always returns same language
req.addSubtitle(url, "Subtitle", "eng", "srt", source, score);

// ✅ Correct: pass the language of this file, as reported by the provider.
req.addSubtitle(url, title, result.language, "srt", source, score);
```

### Pitfall 5: Memory Leaks

```javascript
// ❌ Wrong: Caches grow indefinitely
var cache = {};
cache[key] = results;  // Never cleaned

// ✅ Correct: Limit cache size or use TTL
function cleanupCache() {
    var now = Date.now();
    for (var key in cache) {
        if (now - cache[key].time > MAX_AGE) {
            delete cache[key];
        }
    }
}
```

---

## API Quick Reference

### Functions

```javascript
// Register provider
subtitles.addProvider(function(request) {
    // Search logic
});

// Get preferred languages
var languages = subtitles.getLanguages();
// Example: zero to three preferred languages, e.g. ["eng", "rus"]
```

### Request Object

```javascript
// Identity (any of these may be missing)
request.title      // Video title (string, when available)
request.imdb       // IMDb ID (string, when available)

// Optional metadata
request.season     // Season number
request.episode    // Episode number
request.year       // Release year
request.duration   // Duration in seconds
request.filesize   // File size in bytes
request.opensubhash // OpenSubtitles hash, when available
request.subdbhash  // SubDB hash, when available

// Methods
request.addSubtitle(url, title, language, format, source, score);
```

### Subtitle Fields

```javascript
var subtitleData = {
    url: "https://example.com/sub.srt",        // Download URL
    title: "English (BluRay)",                 // Display name
    language: "eng",                           // ISO 639-2 code
    format: "srt",                             // srt, ass, vtt, sub
    source: "OpenSubtitles",                   // Provider name
    score: 95                                  // 0-100 relevance
};
```

### Language Codes (ISO 639-2)
The exact output values depend on the user's settings; `getLanguages()` returns at most three preferred languages.

```javascript
"eng" // English
"rus" // Russian
"spa" // Spanish
"fra" // French
"deu" // German
"jpn" // Japanese
"chi" // Chinese
"ita" // Italian
"por" // Portuguese
"pol" // Polish
"ara" // Arabic
"kor" // Korean
```

---

## See Also

- [HTTP API](http-api.md) - Making API requests
- [Store API](storage-api.md) - Caching subtitle results
- [Video Scrobbler API](videoscrobbler-api.md) - Track video playback
- [Plugin Examples](../examples/03-advanced/03-subtitle-provider/README.md) - Working example

**Source Files:**

- API Implementation: `res/ecmascript/modules/movian/subtitles.js`
- Example: `docs/plugins/examples/03-advanced/03-subtitle-provider/main.js`
- Native provider scanner: `src/subtitles/subtitles.c`; JS bridge: `src/ecmascript/es_subtitles.c`

---

*Source checked against movian6; runtime compatibility was not tested.*
