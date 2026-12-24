# Video Scrobbler API

Complete reference for the Video Scrobbler API, which enables plugins to track video playback events and build features like watch history, progress tracking, and external service integration (e.g., Trakt.tv).

## Table of Contents

- [Overview](#overview)
- [Module Import](#module-import)
- [VideoScrobbler Class](#videoscrobbler-class)
- [Event Handlers](#event-handlers)
- [Data Object Structure](#data-object-structure)
- [Property Object](#property-object)
- [Origin Object](#origin-object)
- [Practical Use Cases](#practical-use-cases)
- [Best Practices](#best-practices)
- [Common Pitfalls](#common-pitfalls)
- [API Quick Reference](#api-quick-reference)
- [See Also](#see-also)

---

## Overview
Thresholds and intervals in the examples (including 90%, 5%, and 10 seconds) are plugin policies, not Movian constants, unless explicitly tied to a source-backed event field.


The Video Scrobbler API provides a mechanism for plugins to receive notifications about video playback events in Movian. This enables developers to:

- Track watch history and viewing statistics
- Implement automatic "watched" status marking
- Synchronize playback progress with external services (Trakt.tv, etc.)
- Build recommendation systems based on viewing habits
- Create parental control features
- Generate viewing analytics

### How It Works

When a user plays a video in Movian, the system creates a video scrobble event. The VideoScrobbler class registers a hook that receives these events and dispatches them to your plugin's event handlers.

**Event Flow:**

1. User starts playing a video
2. Movian emits "start" event with video metadata
3. VideoScrobbler calls `onstart` handler
4. Movian subscribes to playstatus changes (pause/resume)
5. User pauses video → `onpause` called
6. User resumes video → `onresume` called  
7. User stops/closes video → `onstop` called

### Use Cases

**🎬 Watch History:**

- Track what users watched and when
- Store last watched position for resume playback
- Build "Continue Watching" features

**📊 Statistics:**

- Calculate total watch time
- Track viewing habits (genres, time of day)
- Generate viewing reports

**🔄 External Sync:**

- Scrobble to Trakt.tv
- Sync with Plex servers
- Update IMDB watchlists

**✅ Progress Tracking:**

- Mark episodes as watched at 90% completion
- Track series progress (X of Y episodes watched)
- Show completion badges

---

## Module Import

```javascript
var videoscrobbler = require('movian/videoscrobbler');
```

**Source:** `res/ecmascript/modules/movian/videoscrobbler.js`

---

## VideoScrobbler Class

### Constructor

#### new videoscrobbler.VideoScrobbler()

Creates a new VideoScrobbler instance that will receive video playback events.

**Parameters:** None

**Returns:** VideoScrobbler instance

**Example:**
```javascript
var videoscrobbler = require('movian/videoscrobbler');

// Create scrobbler instance
var scrobbler = new videoscrobbler.VideoScrobbler();

// Set up event handlers
scrobbler.onstart = function(data, prop, origin) {
    console.log("Started watching: " + data.title);
}
```

### Properties

#### scrobbler.paused

**Type:** boolean; the module updates it, so treat it as read-only.

**Description:** Indicates whether the current video is paused.

**Access:**
```javascript
if (scrobbler.paused) {
    console.log("Video is paused");
} else {
    console.log("Video is playing");
}
```

**Note:** This property is automatically updated by the scrobbler when pause/resume events occur. It should not be set manually.

### Methods

#### scrobbler.destroy()

Destroys the scrobbler instance and unregisters the event hook.

**Parameters:** None

**Returns:** None

**Example:**
```javascript
// When plugin is being unloaded
scrobbler.destroy();
```

The hook is tied to the plugin context and is destroyed on unload. Call destroy() only when stopping the scrobbler before unload; no plugin-unload callback is provided.

---

## Event Handlers

The VideoScrobbler uses callback functions (event handlers) to notify your plugin of playback events. All handlers are optional - define only the ones you need.

### scrobbler.onstart

Called when a video starts playing.

**Function Signature:**
```javascript
scrobbler.onstart = function(data, prop, origin) {
    // Handle video start
}
```

**Parameters:**

- `data` (Object): Video metadata (see [Data Object Structure](#data-object-structure))
- `prop` (Property): Video property object with playstatus, current time, etc.
- `origin` (Property): Origin property object (navigation context)

**Example:**
```javascript
var history = require('movian/store').create('history');

scrobbler.onstart = function(data, prop, origin) {
    console.log("Started: " + data.title);
    console.log("Duration: " + data.duration + " seconds");
    
    // Save to watch history
    history.lastStarted = {
        title: data.title,
        url: data.canonical_url,
        timestamp: Date.now()
    }
}
```

**When Called:**

- User starts playing a video
- Video auto-plays after loading
- Resume transitions are reported through `onresume`, not `onstart`.

### scrobbler.onstop

Called when a video stops playing (user closes video, stops playback, or video ends).

**Function Signature:**
```javascript
scrobbler.onstop = function(data, prop, origin) {
    // Handle video stop
}
```

**Parameters:**

- `data` (Object): Video metadata with position information (see [Data Object Structure](#data-object-structure))
- `prop` (Property): Video property object
- `origin` (Property): Origin property object

**Optional playback fields:** `duration` and `stopposition`. With a known duration, absent `stopposition` means playback was counted as watched at the threshold or end, or no stop position was reported. The core does not add `startposition`; these fields are not guaranteed for every playback backend.

**Example:**
```javascript
scrobbler.onstop = function(data, prop, origin) {
    var duration = data.duration || 0;
    // Missing stopposition means the video was counted as watched, or no position was reported.
    var percentWatched = duration > 0
        ? (typeof data.stopposition === "number" ? data.stopposition / duration * 100 : 100)
        : 0;
    
    // stopposition is absolute; no startposition field is supplied.
    
    console.log("Stopped: " + data.title);
    console.log("Watched: " + percentWatched.toFixed(1) + "%");
    
    // Mark as watched at the core's threshold.
    if (percentWatched >= 90) {
        markAsWatched(data);
    }
    
    // Save resume position if a reported position is not finished.
    if (percentWatched < 90 && percentWatched > 5) {
        saveResumePosition(data.canonical_url, data.stopposition);
    }
}
```

**When Called:**

- User closes the video player
- User stops playback
- Video playback ends
- User navigates away from video

### scrobbler.onpause

Called when the video is paused.

**Function Signature:**
```javascript
scrobbler.onpause = function(data, prop, origin) {
    // Handle video pause
}
```

**Parameters:**

- `data` (Object): Video metadata
- `prop` (Property): Video property object (playstatus is 'pause')
- `origin` (Property): Origin property object

**Example:**
```javascript
scrobbler.onpause = function(data, prop, origin) {
    console.log("Paused: " + data.title);
    
    // Save current position for resume
    var currentPos = prop.currenttime.valueOf();
    saveResumePosition(data.canonical_url, currentPos);
}
```

**When Called:**

- User presses pause button
- Video is paused programmatically
- System pauses video (incoming call, etc.)

### scrobbler.onresume

Called when the video resumes from pause.

**Function Signature:**
```javascript
scrobbler.onresume = function(data, prop, origin) {
    // Handle video resume
}
```

**Parameters:**

- `data` (Object): Video metadata
- `prop` (Property): Video property object (playstatus is 'play' or other)
- `origin` (Property): Origin property object

**Example:**
```javascript
scrobbler.onresume = function(data, prop, origin) {
    console.log("Resumed: " + data.title);
    
    // Resume tracking
    resumeAnalytics(data);
}
```

**When Called:**

- User presses play after pause
- Video resumes from system pause

---

## Data Object Structure

The `data` parameter is the playback-info map created by the core, not a full item or player-state snapshot. It contains `canonical_url` and may contain `title`, `mimetype`, `imdbid`, `season`, `episode`, `year`, and playback fields such as `duration` or `stopposition`. These optional fields are not guaranteed across playback paths; `startposition` is not added by the core. The core raises these events only for direct file playback (`fa_video`); HLS and other playback backends do not call the scrobbler. Current playback properties are passed separately as `prop`.

### Core Fields

| Field | Type | Description | Availability |
|-------|------|-------------|--------------|
| `title` | string | Video title | When available |
| `canonical_url` | string | Canonical playback URL | Core playback info |
| `mimetype` | string | Media MIME type | When available |
| `imdbid` | string | IMDb identifier | When available |

### Position Fields

The core does not add a `startposition` field. Some playback paths add `stopposition`; where position data is needed, use the separate `prop` argument and verify which properties that playback path exposes.

### Episode and Metadata Fields

| Field | Type | Description |
|-------|------|-------------|
| `year` | number | Release year |
| `imdbid` | string | IMDb identifier |
| `duration` | number | Total duration in seconds, when the playback backend supplies it |
| `stopposition` | number | Stop position in seconds, when the playback backend supplies it |

### Complete Data Example

```javascript
var data = {
    // Core
    title: "Breaking Bad S01E01",
    canonical_url: "plugin://myplugin:video:123",
    mimetype: "video/mp4",
    
    // Optional catalog fields
    season: 1,
    episode: 1,
    year: 2008,
    imdbid: "tt0903747",
    
    // Optional playback-backend fields
    duration: 3480,
    stopposition: 1200  // Example of an early stop; absent when counted as watched.
};
```

---

## Property Object

The `prop` parameter provides access to the video's property tree, allowing you to read playback state and subscribe to changes.

### Common Properties

| Property | Type | Description |
|----------|------|-------------|
| `prop.playstatus` | Property | Read its string value with `.valueOf()` |
| `prop.currenttime` | Property | Read its numeric position in seconds with `.valueOf()` |
| `data.duration` | number | Total duration (seconds), when supplied by the playback backend |

### Reading Properties

```javascript
scrobbler.onstart = function(data, prop, origin) {
    // Read current playback position
    var currentTime = prop.currenttime.valueOf();
    
    // Read play status
    var status = prop.playstatus.valueOf();
    
    console.log("Status: " + status + " at " + currentTime + "s");
}
```

### Subscribing to Changes

You can subscribe to property changes within event handlers.

Keep timer handles outside callbacks and clear them from the existing shared `onstop` handler; assigning `onstop` inside `onstart` would overwrite any handler installed earlier.

```javascript
var activeIntervals = [];
var previousOnstop = scrobbler.onstop;
scrobbler.onstop = function() {
    if (previousOnstop) previousOnstop.apply(scrobbler, arguments);
    activeIntervals.forEach(function(t) { clearInterval(t); });
    activeIntervals = [];
};

scrobbler.onstart = function(data, prop, origin) {
    var startTime = Date.now();
    var lastUpdate = startTime;
    
    // Example plugin policy: sample every 10 seconds.
    var interval = setInterval(function() {
        if (scrobbler.paused) return;
        
        var currentTime = prop.currenttime.valueOf();
        var now = Date.now();
        
        // Example plugin policy: update analytics every 10 seconds of playback.
        if (now - lastUpdate > 10000) {
            updateAnalytics(data, currentTime);
            lastUpdate = now;
        }
    }, 1000);
    
    // Clean up on stop
    // Do not replace the shared onstop handler here; keep intervals in an outer list.
    activeIntervals.push(interval);
}
```

---

## Origin Object

The `origin` parameter provides context about how the video was opened.

### Use Cases

The origin can be used to:

- Track which plugin/URL opened the video
- Implement "Return to previous page" functionality
- Log navigation context for analytics

### Example

```javascript
scrobbler.onstart = function(data, prop, origin) {
    // Log where the video was opened from
    var originUrl = origin.url.valueOf();
    if (originUrl) console.log("Origin URL: " + originUrl);
}
```

---

## Practical Use Cases

### Use Case 1: Basic Watch History

Implement a simple watch history that tracks what was watched and when.
The named `getWatchHistory()` helper is shown as plugin code, not as an `exports` entry in the main file.


```javascript
var videoscrobbler = require('movian/videoscrobbler');
var store = require('movian/store');

// Persistent storage
var history = store.create("myplugin_history");


// Create scrobbler
var scrobbler = new videoscrobbler.VideoScrobbler();

scrobbler.onstart = function(data, prop, origin) {
    // Record that user started watching
    var watchRecord = {
        title: data.title,
        url: data.canonical_url,
        started_at: Date.now(),
        mimetype: data.mimetype
    }
    
    // Save to current watching
    history.current = watchRecord;
    
    console.log("Started: " + data.title);
}

scrobbler.onstop = function(data, prop, origin) {
    var current = history.current;
    if (!current) return;
    
    // Calculate watch percentage
    var duration = data.duration || 0;
    // Missing stopposition means watched at threshold/end, or no position was reported.
    var percent = duration > 0
        ? (typeof data.stopposition === "number" ? data.stopposition / duration * 100 : 100)
        : 0;
    
    // Create completed record
    var completedRecord = {
        title: current.title,
        url: current.url,
        started_at: current.started_at,
        completed_at: Date.now(),
        percent_watched: percent,
        finished: percent >= 90
    }
    
    // Add to history list
    var historyList = (history.list || []).slice(0);
    historyList.unshift(completedRecord);
    
    // Example plugin policy: keep at most 100 items.
    if (historyList.length > 100) {
        historyList = historyList.slice(0, 100);
    }
    
    history.list = historyList;
    history.current = null;
    
    console.log("Completed: " + current.title + " (" + percent.toFixed(1) + "%)");
}

// Export function to get history
function getWatchHistory() {
    return history.list || [];
}
```

### Use Case 2: Trakt.tv Integration

Scrobble playback to Trakt.tv service.

The Trakt request shape below is a third-party example, not verified against Trakt. Keep bearer credentials in memory or in the native keyring; `movian/store` is plain JSON.

```javascript
var videoscrobbler = require('movian/videoscrobbler');
var http = require('movian/http');
var popup = require('native/popup');
var settings = require('movian/settings');
var pluginSettings = new settings.globalSettings('trakt', 'Trakt', null, 'Trakt authentication');

var credentials = popup.getAuthCredentials('trakt', 'Authenticate', false, 'credentials', false);
var accessToken = credentials && !credentials.rejected ? credentials.password : null;

function requestTraktCredentials() {
    var prompted = popup.getAuthCredentials('trakt', 'Authenticate', true, 'credentials', false);
    if (prompted && !prompted.rejected) {
        credentials = prompted;
        accessToken = prompted.password;
    }
}
pluginSettings.createAction('authenticate', 'Authenticate with Trakt', requestTraktCredentials);
var clientId = 'YOUR_CLIENT_ID';  // Set to your application's public client identifier.

var scrobbler = new videoscrobbler.VideoScrobbler();

function scrobbleToTrakt(action, data, prop, completedStop) {
    if (!accessToken) {
        console.log("Trakt not authorized");
        return;
    }
    
    var body = {
        movie: data.imdbid ? {
            title: data.title,
            year: data.year,
            ids: {
                imdb: data.imdbid
            }
        } : undefined,
        episode: data.season ? {
            season: data.season,
            number: data.episode,
            title: data.title
        } : undefined,
        progress: calculateProgress(data, prop, completedStop),
        sharing: {
            twitter: false,
            tumblr: false
        }
    }
    
    try {
        http.request('https://api.trakt.tv/scrobble/' + action, {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + accessToken,
                'Content-Type': 'application/json',
                'trakt-api-version': '2',
                'trakt-api-key': clientId
            },
            verifySSL: true,
            postdata: JSON.stringify(body)
        }, function(err, response) {
            if (err) {
                console.error("Trakt scrobble failed: " + err);
                return;
            }
            console.log("Trakt: " + action + " - " + data.title);
        });
    } catch (e) {
        console.error("Trakt error: " + String(e));
    }
}

function calculateProgress(data, prop, completedStop) {
    var duration = data.duration || 0;
    if (duration <= 0) return 0;
    var pos = typeof data.stopposition === "number"
        ? data.stopposition
        : (completedStop ? duration : (prop ? Number(prop.currenttime.valueOf()) || 0 : 0));
    return Math.round((pos / duration) * 100);
}

scrobbler.onstart = function(data, prop, origin) {
    scrobbleToTrakt('start', data, prop);
}

scrobbler.onpause = function(data, prop, origin) {
    scrobbleToTrakt('pause', data, prop);
}

scrobbler.onresume = function(data, prop, origin) {
    scrobbleToTrakt('start', data, prop);
}

scrobbler.onstop = function(data, prop, origin) {
    scrobbleToTrakt('stop', data, prop, true);
}
```

### Use Case 3: Resume Position Tracking

Save and restore playback position for resume functionality.

```javascript
var videoscrobbler = require('movian/videoscrobbler');
var store = require('movian/store');

var resumeStore = store.create("resume_positions");

var scrobbler = new videoscrobbler.VideoScrobbler();

// Save position on pause and stop
scrobbler.onpause = function(data, prop, origin) {
    var position = prop.currenttime.valueOf();
    savePosition(data.canonical_url, position, data.duration);
}

scrobbler.onstop = function(data, prop, origin) {
    var duration = data.duration || 0;
    // Missing stopposition means watched at threshold/end, or no position was reported.
    var percent = duration > 0
        ? (typeof data.stopposition === "number" ? data.stopposition / duration * 100 : 100)
        : 0;
    
    if (percent > 5 && percent < 90) {
        // A stopposition exists whenever this branch is reached.
        savePosition(data.canonical_url, data.stopposition, duration);
    } else {
        // Clear position (finished or barely started)
        clearPosition(data.canonical_url);
    }
}

function savePosition(url, position, duration) {
    var positions = JSON.parse(JSON.stringify(resumeStore.positions || {}));
    positions[url] = {
        position: position,
        duration: duration,
        saved_at: Date.now()
    }
    resumeStore.positions = positions;
}

function clearPosition(url) {
    var positions = JSON.parse(JSON.stringify(resumeStore.positions || {}));
    delete positions[url];
    resumeStore.positions = positions;
}

// Export function to get resume position
function getResumePosition(url) {
    var positions = resumeStore.positions || {}
    var record = positions[url];
    
    if (!record) return null;
    
    // The caller decides whether this saved position is still valid.
    return {
        position: record.position,
        percent: record.duration > 0 ? (record.position / record.duration) * 100 : 0
    }
}

// Usage in your plugin:
// var resume = getResumePosition(videoUrl);
// if (resume && resume.percent > 5 && resume.percent < 90) {
//     page.appendAction("Resume from " + formatTime(resume.position), ...);
// }
```

### Use Case 4: Series Progress Tracker

Track progress through TV series and show completion status.

```javascript
var videoscrobbler = require('movian/videoscrobbler');
var store = require('movian/store');

var seriesStore = store.create("series_progress");

var scrobbler = new videoscrobbler.VideoScrobbler();

scrobbler.onstop = function(data, prop, origin) {
    // Only track TV episodes
    if (!data.season || !data.episode) return;
    
    var duration = data.duration || 0;
    // Missing stopposition means watched at threshold/end, or no position was reported.
    var percent = duration > 0
        ? (typeof data.stopposition === "number" ? data.stopposition / duration * 100 : 100)
        : 0;
    
    // Only count if > 90% watched
    if (percent < 90) return;
    
    var seriesId = data.imdbid || data.title.split(' S')[0];
    var episodeId = 'S' + data.season + 'E' + data.episode;
    
    // Get or create series record
    var series = JSON.parse(JSON.stringify(seriesStore[seriesId] || {
        title: data.title.split(' S')[0],
        watched_episodes: [],
        last_watched: null,
        total_episodes: 0 // Update when known
    }));
    
    // Add to watched if not already there
    if (series.watched_episodes.indexOf(episodeId) === -1) {
        series.watched_episodes.push(episodeId);
        series.last_watched = {
            season: data.season,
            episode: data.episode,
            watched_at: Date.now()
        }
        
        seriesStore[seriesId] = series;
        
        console.log("Watched " + series.title + " " + episodeId);
        
        // Check if series completed
        if (series.total_episodes > 0 && 
            series.watched_episodes.length >= series.total_episodes) {
            console.log("🎉 Series completed: " + series.title);
        }
    }
}

// Export progress function
function getSeriesProgress(seriesId, totalEpisodes) {
    var series = seriesStore[seriesId];
    if (!series) return { watched: 0, total: totalEpisodes, percent: 0 }
    
    var total = totalEpisodes || series.total_episodes || 0;
    var watched = series.watched_episodes.length;
    
    return {
        watched: watched,
        total: total,
        percent: total > 0 ? Math.round((watched / total) * 100) : 0,
        last_watched: series.last_watched,
        next_episode: calculateNextEpisode(series)
    }
}

function calculateNextEpisode(series) {
    if (!series.last_watched) return { season: 1, episode: 1 }
    
    // Simple logic: same season, next episode
    return {
        season: series.last_watched.season,
        episode: series.last_watched.episode + 1
    }
}
```

---

## Best Practices

### 1. Always Check Data Availability

```javascript
scrobbler.onstop = function(data, prop, origin) {
    // Defensive programming - check fields exist
    var duration = data.duration || 0;
    var title = data.title || "Unknown";
    
    // With a known duration, missing stopposition means watched at threshold/end,
    // or no position was reported.
    var percent = duration > 0
        ? (typeof data.stopposition === "number" ? data.stopposition / duration * 100 : 100)
        : 0;
}
```

### 2. Handle Multiple Rapid Events

Users might rapidly pause/resume. Debounce if needed:

```javascript
var lastPauseTime = 0;

scrobbler.onpause = function(data, prop, origin) {
    lastPauseTime = Date.now();
}

scrobbler.onresume = function(data, prop, origin) {
    var pauseDuration = Date.now() - lastPauseTime;
    
    // Only log if paused for more than 1 second
    if (pauseDuration > 1000) {
        console.log("Paused for " + (pauseDuration / 1000) + "s");
    }
}
```

### 3. Store Data Efficiently

```javascript
// Good: Store only necessary data
history.push({
    title: data.title,
    url: data.canonical_url,
    timestamp: Date.now(),
    finished: percent >= 90
});

// Bad: Storing entire data object wastes space
history.push(data); // Too much data
```

### 4. Cleanup Resources

```javascript
var intervals = [];

scrobbler.onstart = function(data, prop, origin) {
    var interval = setInterval(function() {
        // Periodic task
    }, 5000);
    
    intervals.push(interval);
}

scrobbler.onstop = function(data, prop, origin) {
    intervals.forEach(function(interval) {
        clearInterval(interval);
    });
    intervals = [];
}

// The plugin-context resource is destroyed on plugin unload. This explicit
// cleanup is for stopping the scrobbler and its timers before unload.
function cleanupScrobbler() {
    scrobbler.destroy();
    intervals.forEach(function(interval) {
        clearInterval(interval);
    });
    intervals = [];
}
```

### 5. Respect User Privacy

```javascript
// Check if user opted out of tracking
// trackingSetting is returned by pluginSettings.createBool(...).
if (!trackingSetting.value.valueOf()) {
    // Don't track, but still create scrobbler to avoid errors
    scrobbler.onstart = null;
    scrobbler.onstop = null;
    scrobbler.onpause = null;
    scrobbler.onresume = null;
}
```

---

## Common Pitfalls

### Pitfall 1: Assuming All Fields Exist

```javascript
// duration and stopposition are optional and vary by playback path.
// With a known duration, absent stopposition means watched at threshold/end,
// or no position was reported.
var duration = data.duration || 0;
var percent = duration > 0
    ? (typeof data.stopposition === "number" ? data.stopposition / duration * 100 : 100)
    : 0;
```

### Pitfall 2: Not Handling Multiple Videos

`exports.*` belongs in a required module, not the plugin's main file.

```javascript
// ❌ Wrong: Global variables get overwritten
var currentVideo = null;

scrobbler.onstart = function(data) {
    currentVideo = data; // Overwrites previous
}

// ✅ Correct: Use store keyed by URL
scrobbler.onstart = function(data) {
    var store = require('movian/store').create('videos');
    var videos = JSON.parse(JSON.stringify(store.videos || {}));
    videos[data.canonical_url] = {
        started_at: Date.now(),
        data: data
    }
    store.videos = videos;
}
```

### Pitfall 3: Memory Leaks with Intervals

```javascript
// ❌ Wrong: Interval keeps running
scrobbler.onstart = function(data) {
    setInterval(function() {
        console.log("Still playing...");
    }, 5000);
}

// ✅ Correct: Clean up on stop
var intervals = [];

scrobbler.onstart = function(data) {
    var interval = setInterval(function() {
        // interval work
    }, 5000);
    intervals.push(interval);
}

scrobbler.onstop = function(data) {
    intervals.forEach(clearInterval);
    intervals = [];
}
```

### Pitfall 4: Blocking the Main Thread

```javascript
// ❌ Wrong: Synchronous network request blocks UI
scrobbler.onstop = function(data) {
    var response = http.request('https://api.example.com/scrobble'); // SYNC - BAD!
}

// ✅ Correct: Use async callback
scrobbler.onstop = function(data) {
    http.request('https://api.example.com/scrobble', {}, function(err, response) {
        // Async - Good!
    });
}
```

### Pitfall 5: Not Handling Errors

```javascript
// ❌ Wrong: No error handling
try {
    var history = JSON.parse(store.history);
} catch (e) {
    // Silent failure - bad!
}

// ✅ Correct: Handle errors gracefully
try {
    var history = JSON.parse(store.history);
} catch (e) {
    console.error("Failed to parse history: " + String(e));
    history = []; // Fallback to empty
}
```

---

## API Quick Reference

### Class

```javascript
var scrobbler = new videoscrobbler.VideoScrobbler();
```

### Properties

```javascript
scrobbler.paused        // boolean (read-only)
```

### Methods

```javascript
scrobbler.destroy()     // Cleanup and unregister
```

### Event Handlers

```javascript
scrobbler.onstart = function(data, prop, origin) { }
scrobbler.onstop = function(data, prop, origin) { }
scrobbler.onpause = function(data, prop, origin) { }
scrobbler.onresume = function(data, prop, origin) { }
```

### Data Object

```javascript
var dataShape = {
    title: "when available",
    canonical_url: "playback URL",
    mimetype: "when available",
    imdbid: "when available",
    duration: "optional backend field",
    stopposition: "optional stop-event field",
    season: "optional TV field",
    episode: "optional TV field",
    year: "optional field"
}
```

### Property Object

```javascript
prop.playstatus.valueOf()  // 'play' | 'pause' | 'stop'
prop.currenttime.valueOf() // Current position in seconds
data.duration        // Total duration in seconds, when supplied
```

---

## See Also

- [Store API](storage-api.md) - Persistent storage for watch history
- [Property API](prop-api.md) - Working with property objects
- [HTTP API](http-api.md) - Sending data to external services
- [Plugin Examples](../examples/03-advanced/04-video-scrobbler/README.md) - Complete working example

**Source Files:**

- API Implementation: `res/ecmascript/modules/movian/videoscrobbler.js`
- Example: `docs/plugins/examples/03-advanced/04-video-scrobbler/main.js`
- Native events: `src/ecmascript/es_scrobble.c`; hook registration: `src/ecmascript/es_hook.c`

---

*Last updated: 2024 - Compatible with Movian API v2*
