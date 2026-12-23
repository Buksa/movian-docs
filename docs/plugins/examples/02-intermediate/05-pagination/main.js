/**
 * Pagination Example
 * 
 * Handles multi-page content (like "Load More" or page numbers).
 * Shows both: append-more and replace-content patterns.
 * 
 * NOTE: Uses sample videos for demonstration.
 */

var page = require('movian/page');
var service = require('movian/service');

// Sample video database for pagination demo
var SAMPLE_VIDEOS = [
  { id: 1, url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", title: "Big Buck Bunny" },
  { id: 2, url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", title: "Elephants Dream" },
  { id: 3, url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4", title: "Sintel" },
  { id: 4, url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4", title: "Tears of Steel" },
  { id: 5, url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4", title: "Volkswagen GTI Review" },
  { id: 6, url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4", title: "Bullrun" },
  { id: 7, url: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4", title: "What Car Can You Get" }
];

// Helper to get video by index (with wraparound)
function getVideo(index) {
  return SAMPLE_VIDEOS[index % SAMPLE_VIDEOS.length];
}

// Pattern 1: Append more items while the directory scrolls
new page.Route("example:paginate:append", function(page) {
  page.type = "directory";
  page.metadata.title = "Infinite-scroll example";

  var currentOffset = 0, limit = 3;

  function loader() {
    for (var i = 0; i < limit; i++) {
      var video = getVideo(currentOffset + i);
      page.appendItem(video.url, "video", {
        title: video.title + " (Item " + (currentOffset + i + 1) + ")"
      });
    }
    currentOffset += limit;
    page.haveMore(currentOffset < 30);
  }

  page.asyncPaginator = loader;
  loader();

  // Let the view subscribe to the initial rows before requesting another batch.
  setTimeout(function() {
    page.haveMore(currentOffset < 30);
  }, 50);
});

// Pattern 2: Numbered pages
new page.Route("example:paginate:pages:(.*)", function(page, pageNum) {
  pageNum = parseInt(pageNum) || 1;
  var itemsPerPage = 2;
  
  page.type = "directory";
  page.metadata.title = "Page " + pageNum;
  
  // Calculate range
  var start = (pageNum - 1) * itemsPerPage;
  var end = start + itemsPerPage;
  
  // Load current page items
  for (var i = start; i < end; i++) {
    var video = getVideo(i);
    page.appendItem(video.url, "video", {
      title: video.title + " (Item " + (i + 1) + ")"
    });
  }

  page.appendItem("example:paginate:append", "directory", {
    title: "Infinite-scroll example"
  });

  // Navigation
  if (pageNum > 1) {
    page.appendItem("example:paginate:pages:" + (pageNum - 1), "directory", {
      title: "← Previous Page"
    });
  }
  
  // Show page numbers (simplified)
  page.appendPassiveItem("label", null, {
    title: "Page " + pageNum + " of sample data"
  });
  
  page.appendItem("example:paginate:pages:" + (pageNum + 1), "directory", {
    title: "Next Page →"
  });
  
  page.loading = false;
});
service.create("Pagination Demo", "example:paginate:pages:1", "video", true);
