/**
 * Basic Plugin Template for Movian
 * 
 * This template provides a minimal starting point for Movian plugin development.
 * Customize this file to implement your plugin's functionality.
 */

(function() {
  'use strict';

  var page = require('movian/page');
  var service = require('movian/service');
  // API v2 plugins import their modules; Duktape still runs ES5.1.
  var descriptor = JSON.parse(Plugin.manifest);

  // API v2 exposes the manifest on Plugin; settings are registered by code.
  var PREFIX = "basicplugin";
  var PLUGIN_NAME = "Basic Plugin";
  var logo = Plugin.path + "logo.png";

  // Service registration
  // Creates a new service entry in Movian's main menu
  service.create(PLUGIN_NAME, PREFIX + ":start", "video", true, logo);

  /**
   * Main route handler
   * Handles all URLs matching the pattern: basicplugin:*
   */
  new page.Route(PREFIX + ":(.*)$", function(page, path) {
    // Set page type
    page.type = "directory";
    
    // Set page metadata
    page.metadata.title = PLUGIN_NAME;
    page.metadata.icon = logo;
    
    // Log page access
    console.log(PLUGIN_NAME + ": Opening page - " + path);
    
    // Add loading indicator
    page.loading = true;
    
    try {
      // Route to different handlers based on path
      if (path === "start") {
        handleStartPage(page);
      } else if (path.match(/^item:/)) {
        handleItemPage(page, path);
      } else {
        // Unknown path
        page.error("Unknown page: " + path);
      }
    } catch(e) {
      // Error handling
      console.error(PLUGIN_NAME + " Error:", e.message);
      page.error("An error occurred: " + e.message);
    } finally {
      // Remove loading indicator
      page.loading = false;
    }
  });

  /**
   * Handle the start/main page
   */
  function handleStartPage(page) {
    page.metadata.title = PLUGIN_NAME + " - Home";
    
    // Add welcome message
    page.appendPassiveItem("label", null, { title: "Welcome to " + PLUGIN_NAME + "!" });
    page.appendPassiveItem("label", null, { title: "This is a basic plugin template." });
    page.appendPassiveItem("label", null, { title: "Customize this code to create your own plugin." });
    
    // Add sample items
    for (var i = 1; i <= 5; i++) {
      page.appendItem(PREFIX + ":item:" + i, "directory", {
        title: "Sample Item " + i,
        icon: logo
      });
    }
    
    // Add informational item
    page.appendPassiveItem("separator", null, {
      title: "Information"
    });
    
    page.appendPassiveItem("label", null, { title: "1. Edit plugin.json with your details" });
    page.appendPassiveItem("label", null, { title: "2. Modify this main.js file" });
    page.appendPassiveItem("label", null, { title: "3. Add your own functionality" });
    page.appendPassiveItem("label", null, { title: "4. Test with movian -p <folder>" });
  }

  /**
   * Handle individual item pages
   */
  function handleItemPage(page, path) {
    var itemId = path.replace("item:", "");
    
    page.metadata.title = "Item " + itemId;
    
    page.appendPassiveItem("label", null, { title: "This is item #" + itemId });
    page.appendPassiveItem("label", null, { title: "Customize this page for your content." });
    
    // Example: Add sub-items
    page.appendItem(PREFIX + ":start", "directory", {
      title: "Back to Home"
    });
  }

  /**
   * Plugin initialization
   */
  console.log(PLUGIN_NAME + " v" + descriptor.version + " loaded");

})();
