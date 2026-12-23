/**
 * HTTP JSON API Example
 * 
 * Fetches data from JSON API and displays as video items.
 * Uses http.request() for API calls.
 * 
 * Principles: DRY - Don't Repeat Yourself
 * 
 * NOTE: This example uses MOCK data for demonstration.
 * In production, replace mockApiCall() with real http.request()
 */

var page = require('movian/page');
var http = require('movian/http');
var service = require('movian/service');

// MOCK: Simulates API response with sample video data
function mockApiCall(endpoint) {
  console.log("Mock API call to: " + endpoint);
  
  // Sample video data (openly licensed Blender films)
  return {
    items: [
      {
        title: "Big Buck Bunny",
        url: "https://media.w3.org/2010/05/bunny/trailer.mp4",
        thumbnail: "https://media.w3.org/2010/05/bunny/poster.png",
        description: "Open source animated short film"
      },
      {
        title: "Elephants Dream",
        url: "https://media.w3.org/2010/05/bunny/movie.mp4",
        thumbnail: "https://media.w3.org/2010/05/bunny/poster.png",
        description: "World's first open source movie"
      },
      {
        title: "Sintel",
        url: "https://media.w3.org/2010/05/sintel/trailer.mp4",
        thumbnail: "https://media.w3.org/2010/05/sintel/poster.png",
        description: "Open source fantasy animation"
      }
    ]
  };
}

// Helper function to avoid repetition
function fetchAndDisplay(page, apiUrl, itemBuilder) {
  try {
    // MOCK: Replace this with real HTTP request:
    // var response = http.request(apiUrl, {
    //   headers: {
    //     "User-Agent": "MyPlugin/1.0",
    //     "Accept": "application/json"
    //   }
    // });
    // var data = JSON.parse(response.toString());
    
    // Using mock data for demonstration
    var data = mockApiCall(apiUrl);
    
    // Build items using provided function
    itemBuilder(page, data);
    
  } catch (err) {
    // Handle errors gracefully
    page.error("Failed to load data: " + err.message);
  }
  
  page.loading = false;
}

// Route using the helper
new page.Route("example:api:popular", function(page) {
  page.type = "directory";
  page.metadata.title = "Popular Videos";
  
  fetchAndDisplay(page, "/api/popular", 
    function(page, data) {
      (data.items || []).forEach(function(item) {
        page.appendItem(item.url, "video", {
          title: item.title,
          icon: item.thumbnail,
          description: item.description
        });
      });
    }
  );

  page.appendItem("example:api:search:", "search", { title: "Search videos" });
});

// Another route using same helper
new page.Route("example:api:search:(.*)", function(page, query) {
  page.type = "directory";
  page.metadata.title = "Search: " + query;
  
  // MOCK: Filter mock data by query
  fetchAndDisplay(page, "/api/search?q=" + encodeURIComponent(query),
    function(page, data) {
      // Filter items that match the query
      var filtered = data.items.filter(function(item) {
        return item.title.toLowerCase().indexOf(query.toLowerCase()) !== -1;
      });
      
      if (filtered.length === 0) {
        page.appendPassiveItem("label", null, {
          title: "No results for '" + query + "'"
        });
      } else {
        filtered.forEach(function(item) {
          page.appendItem(item.url, "video", {
            title: item.title,
            icon: item.thumbnail,
            description: item.description
          });
        });
      }
    }
  );
});

service.create("HTTP API Demo", "example:api:popular", "video", true);
