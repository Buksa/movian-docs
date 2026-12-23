/**
 * Content Provider Template for Movian
 * 
 * This template demonstrates how to create a media content provider plugin
 * that fetches content from external APIs and presents it in Movian.
 */

(function() {
  'use strict';

  var page = require('movian/page');
  var service = require('movian/service');
  var settings = require('movian/settings');
  var descriptor = JSON.parse(Plugin.manifest);

  var PREFIX = "contentprovider";
  var PLUGIN_NAME = "Content Provider";
  var logo = Plugin.path + "logo.png";

  // Load modules
  var api = require('./api');

  // Settings
  var config = api.config;
  settings.globalSettings(Plugin.id, PLUGIN_NAME, logo, descriptor.synopsis);
  settings.createString("apiKey", "API Key", "", function(v) { config.apiKey = v; });
  settings.createInt("itemsPerPage", "Items Per Page", 20, 10, 100, 10, "", function(v) { config.itemsPerPage = v; });
  settings.createBool("enableCache", "Enable Caching", true, function(v) { config.enableCache = !!v; });
  settings.createMultiOpt("quality", "Preferred Quality", [
    ["480p", "480p"], ["720p", "720p"], ["1080p", "1080p", true], ["4K", "4K"]
  ], function(v) { config.quality = v; });

  // Service registration
  service.create(PLUGIN_NAME, PREFIX + ":start", "video", true, logo);

  // Contribute one entry to Movian's global search page
  new page.Searcher(PLUGIN_NAME, logo, function(page, query) {
    page.appendItem(PREFIX + ":search:" + encodeURIComponent(query), "directory", {
      title: "Search \"" + query + "\" in " + PLUGIN_NAME,
      icon: logo
    });
    page.entries = 1;
    page.loading = false;
  });

  /**
   * Main page route
   */
  new page.Route(PREFIX + ":start$", function(page) {
    page.type = "directory";
    page.metadata.title = PLUGIN_NAME;
    page.metadata.icon = logo;

    // Add categories
    var categories = [
      { id: "trending", title: "Trending Now", icon: "trending" },
      { id: "popular", title: "Most Popular", icon: "popular" },
      { id: "recent", title: "Recently Added", icon: "recent" },
      { id: "genres", title: "Browse by Genre", icon: "genres" }
    ];

    categories.forEach(function(cat) {
      page.appendItem(PREFIX + ":category:" + cat.id, "directory", {
        title: cat.title,
        icon: logo
      });
    });

    // Add search option
    page.appendItem(PREFIX + ":search:", "search", {
      title: "Search " + PLUGIN_NAME
    });
  });

  /**
   * Category page route
   */
  new page.Route(PREFIX + ":category:(.*)$", function(page, categoryId) {
    page.type = "directory";
    page.metadata.title = getCategoryTitle(categoryId);
    page.loading = true;

    try {
      loadCategoryContent(page, categoryId, 1);
    } catch(e) {
      console.error("Category error:", e.message);
      page.error("Failed to load category: " + e.message);
    } finally {
      page.loading = false;
    }
  });

  /**
   * Pagination route
   */
  new page.Route(PREFIX + ":category:(.*):(\\d+)$", function(page, categoryId, pageNum) {
    page.type = "directory";
    page.metadata.title = getCategoryTitle(categoryId) + " - Page " + pageNum;
    page.loading = true;

    try {
      loadCategoryContent(page, categoryId, parseInt(pageNum));
    } catch(e) {
      console.error("Pagination error:", e.message);
      page.error("Failed to load page: " + e.message);
    } finally {
      page.loading = false;
    }
  });

  /**
   * Search route
   */
  new page.Route(PREFIX + ":search:(.*)$", function(page, query) {
    page.type = "directory";
    try { query = decodeURIComponent(query); } catch (e) {}
    page.metadata.title = "Search: " + query;
    page.loading = true;

    if (!query) {
      page.appendPassiveItem("label", null, {
        title: "Enter a search term to find content."
      });
      page.loading = false;
      return;
    }

    try {
      var results = api.search(query);
      
      if (results.length === 0) {
        page.appendPassiveItem("label", null, {
          title: "No results found for: " + query
        });
      } else {
        results.forEach(function(item) {
          addMediaItem(page, item);
        });
      }
    } catch(e) {
      console.error("Search error:", e.message);
      page.error("Search failed: " + e.message);
    } finally {
      page.loading = false;
    }
  });

  /**
   * Item detail route
   */
  new page.Route(PREFIX + ":item:(.*)$", function(page, itemId) {
    page.type = "directory";
    page.loading = true;

    try {
      var item = api.getItemDetails(itemId);
      
      page.metadata.title = item.title;
      page.metadata.icon = item.thumbnail;
      
      // Add item information
      page.appendPassiveItem("label", null, {
        title: item.description || "No description available."
      });

      // Add metadata
      if (item.year) {
        page.appendPassiveItem("label", null, {
          title: "Year: " + item.year
        });
      }
      
      if (item.duration) {
        page.appendPassiveItem("label", null, {
          title: "Duration: " + formatDuration(item.duration)
        });
      }

      // Use the API's preferred-quality stream when details contain no direct URL.
      var streamUrl = item.videoUrl || api.getStreamUrl(itemId);
      if (streamUrl) {
        page.appendItem(streamUrl, "video", {
          title: "▶ Play",
          icon: item.thumbnail
        });
      }

      // Add related items
      if (item.related && item.related.length > 0) {
        page.appendPassiveItem("separator", null, {
          title: "Related Content"
        });
        
        item.related.forEach(function(relatedItem) {
          addMediaItem(page, relatedItem);
        });
      }
    } catch(e) {
      console.error("Item detail error:", e.message);
      page.error("Failed to load item: " + e.message);
    } finally {
      page.loading = false;
    }
  });

  /**
   * Load category content with pagination
   */
  function loadCategoryContent(page, categoryId, pageNum) {
    var itemsPerPage = config.itemsPerPage || 20;
    var items = api.getCategoryItems(categoryId, pageNum, itemsPerPage);

    if (items.length === 0 && pageNum === 1) {
      page.appendPassiveItem("label", null, {
        title: "No content available in this category."
      });
      return;
    }

    items.forEach(function(item) {
      addMediaItem(page, item);
    });

    // Add "Load More" button if there are more items
    if (items.length === itemsPerPage) {
      page.appendItem(PREFIX + ":category:" + categoryId + ":" + (pageNum + 1), "directory", {
        title: "▼ Load More..."
      });
    }
  }

  /**
   * Add a media item to the page
   */
  function addMediaItem(page, item) {
    var itemUrl;
    
    if (item.videoUrl) {
      // Direct video URL
      itemUrl = item.videoUrl;
    } else {
      // Link to item detail page
      itemUrl = PREFIX + ":item:" + item.id;
    }

    page.appendItem(itemUrl, item.type || "video", {
      title: item.title,
      icon: item.thumbnail || logo,
      description: item.description,
      duration: item.duration,
      year: item.year,
      rating: item.rating
    });
  }

  /**
   * Get category title by ID
   */
  function getCategoryTitle(categoryId) {
    var titles = {
      "trending": "Trending Now",
      "popular": "Most Popular",
      "recent": "Recently Added",
      "genres": "Browse by Genre"
    };
    return titles[categoryId] || categoryId;
  }

  /**
   * Format duration in seconds to readable string
   */
  function formatDuration(seconds) {
    var hours = Math.floor(seconds / 3600);
    var minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return hours + "h " + minutes + "m";
    }
    return minutes + "m";
  }

  // Plugin initialization
  console.log(PLUGIN_NAME + " v" + descriptor.version + " loaded");
  console.log("Settings - Items per page:", config.itemsPerPage || 20);
  console.log("Settings - Cache enabled:", config.enableCache !== false);

})();
