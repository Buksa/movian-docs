/**
 * Subtitle Provider Example
 * 
 * Provides subtitles for videos.
 * Implements the subtitle provider interface.
 */

var subtitles = require('movian/subtitles');
var http = require('movian/http');
var page = require('movian/page');
var service = require('movian/service');

// Register subtitle provider
subtitles.addProvider(function(req) {
  // Available fields include:
  // - title, year, season, episode (when known)
  // - imdb: IMDB ID (when known)
  // - filesize, duration
  // - opensubhash, subdbhash: hashes of the video file (when available)

  console.log("Searching subtitles for: " + req.title);

  // Search by title or IMDB ID and use the first preferred language.
  var query = req.imdb || req.title;
  var lang = subtitles.getLanguages()[0] || "eng";

  // Placeholder endpoint: replace this with a subtitle service that returns
  // a JSON array of subtitle records.
  var searchUrl = "https://api.example.com/subtitles/search?q=" +
                  encodeURIComponent(query) + "&lang=" + lang;

  try {
    var response = http.request(searchUrl);
    var results = JSON.parse(response.toString());
    
    results.forEach(function(sub) {
      // Add subtitle to results
      req.addSubtitle(
        sub.url,           // download URL
        sub.title,          // subtitle name
        sub.lang,           // language code (eng, rus, etc)
        sub.format,         // srt, ass, etc
        "ExampleProvider",  // source name
        sub.score           // extra points added to the provider's base score
      );
    });
    
  } catch (err) {
    console.error("Subtitle search failed:", err);
  }
});

// Optional: show available languages
var availableLangs = subtitles.getLanguages();
console.log("Supported languages:", availableLangs);
new page.Route("example:subtitles:", function(page) {
  page.type = "directory";
  page.metadata.title = "Subtitle Provider Demo";
  page.appendItem("https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", "video", {
    title: "Sample video"
  });
  page.loading = false;
});

service.create("Subtitle Provider Demo", "example:subtitles:", "video", true);
