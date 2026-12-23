/**
 * Video Scrobbler Example (API v2)
 * 
 * Tracks direct-file playback events (not HLS):
 * - onstart: video started
 * - onstop: video stopped/finished
 * - onpause: playback paused
 * - onresume: playback resumed
 */

var videoscrobbler = require('movian/videoscrobbler');
var store = require('movian/store');
var page = require('movian/page');
var service = require('movian/service');

// Storage for watch history
var history = store.create("scrobble_history");

// Create scrobbler instance
var scrobbler = new videoscrobbler.VideoScrobbler();

scrobbler.onstart = function(data, prop, origin) {
  // data contains video metadata
  console.log("▶️ Started: " + data.title);
  
  // Log to history
  history.last_watched = {
    title: data.title,
    url: data.canonical_url,
    started_at: Date.now()
  };
};

scrobbler.onstop = function(data, prop, origin) {
  // Calculate watch percentage
  var duration = data.duration || 0;
  var percent = duration > 0 ?
    (typeof data.stopposition === "number" ? data.stopposition / duration * 100 : 100) : 0;
  
  console.log("⏹️ Stopped: " + data.title + " at " + percent.toFixed(1) + "%");
  
  // Mark as watched if > 90%
  if (percent > 90) {
    markAsWatched(data);
  }
};

scrobbler.onpause = function(data, prop, origin) {
  console.log("⏸️ Paused: " + data.title);
};

scrobbler.onresume = function(data, prop, origin) {
  console.log("▶️ Resumed: " + data.title);
};

// Helper function
function markAsWatched(video) {
  var watched = history.watched_list || [];
  
  // Add to watched, avoid duplicates
  var seen = watched.some(function(w) {
    return w.url === video.canonical_url;
  });

  if (!seen) {
    history.watched_list = watched.concat([{
      title: video.title,
      url: video.canonical_url,
      watched_at: Date.now()
    }]);
    console.log("✅ Marked as watched: " + video.title);
  }
}

new page.Route("example:scrobbler:", function(page) {
  page.type = "directory";
  page.metadata.title = "Video Scrobbler";
  page.appendItem("https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", "video", {
    title: "Sample video"
  });
  page.loading = false;
});

service.create("Video Scrobbler", "example:scrobbler:", "video", true);

// Cleanup on unload (optional)
// scrobbler.destroy();
