/**
 * Search Provider Example
 * 
 * Adds custom search to Movian's global search.
 * User searches from home screen, results appear from this plugin.
 * 
 * NOTE: Uses sample videos for demonstration. 
 * In production, query your actual video database/API.
 */

var page = require('movian/page');

// Sample video database for mock search
var VIDEO_DATABASE = [
  { title: "Big Buck Bunny", url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", tags: ["animation", "bunny", "short"] },
  { title: "Elephants Dream", url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", tags: ["animation", "dream", "open source"] },
  { title: "Sintel", url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4", tags: ["animation", "fantasy", "dragon"] },
  { title: "Tears of Steel", url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4", tags: ["scifi", "robot", "short"] },
  { title: "Volkswagen GTI", url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4", tags: ["car", "review", "gti"] }
];

// Global searcher registration
new page.Searcher("Example Search", "dataroot://res/svg/Camcorder.svg", function(page, query) {
  page.metadata.title = "Search: " + query;
  page.type = "directory";
  
  // Mock search: filter sample database by query
  var lowerQuery = query.toLowerCase();
  var results = VIDEO_DATABASE.filter(function(video) {
    return video.title.toLowerCase().indexOf(lowerQuery) !== -1 ||
           video.tags.some(function(tag) { return tag.indexOf(lowerQuery) !== -1; });
  });
  page.entries = results.length;

  if (results.length === 0) {
    page.appendPassiveItem("label", null, {
      title: "No results for '" + query + "'"
    });
  } else {
    results.forEach(function(r) {
      page.appendItem(r.url, "video", {
        title: r.title,
        description: "Tags: " + r.tags.join(", ")
      });
    });
  }
  
  page.loading = false;
});

// Search box on your own page: an item of type "search" opens <url><query>
require('movian/service').create("Example Search", "example:browse", "video", true);

new page.Route("example:browse$", function(p) {
  p.type = "directory";
  p.metadata.title = "Search the samples";
  p.appendItem("example:search:", "search", { title: "Type a title" });
  p.loading = false;
});

new page.Route("example:search:(.+)$", function(p, query) {
  p.type = "directory";
  p.metadata.title = "Search: " + query;
  var q = query.toLowerCase();
  VIDEO_DATABASE.filter(function(v) { return v.title.toLowerCase().indexOf(q) !== -1; })
    .forEach(function(v) { p.appendItem(v.url, "video", { title: v.title }); });
  p.loading = false;
});
