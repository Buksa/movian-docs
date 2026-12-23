/**
 * All Settings Types Demo
 * 
 * Shows every available setting type in API v2.
 * Settings persist between app restarts.
 */

var settings = require('movian/settings');
var page = require('movian/page');
var service = require('movian/service');

// Create global settings panel
// Parameters: pluginId, title, icon, description
var s = new settings.globalSettings(
  "examples.all-settings",
  "Settings Demo",
  null,
  "Demonstrates all setting types available in Movian API v2"
);

// Boolean - on/off toggle
s.createBool("enabled", "Enable Feature", true, function(v) {
  console.log("Feature enabled:", v);
});

// String - text input
s.createString("username", "Username", "guest", function(v) {
  console.log("Username:", v);
});

// Integer - number with range
s.createInt("volume", "Volume", 50, 0, 100, 1, "%", function(v) {
  console.log("Volume:", v);
});

// Multi-option - radio buttons / dropdown
s.createMultiOpt("quality", "Video Quality", [
  ["sd", "SD (480p)", true],
  ["hd", "HD (720p)", false],
  ["fhd", "Full HD (1080p)", false],
  ["4k", "4K UHD", false]
], function(v) {
  console.log("Quality:", v);
});

// Action - button that triggers code
s.createAction("test", "Test Connection", function() {
  console.log("Testing connection...");
  // Here you would test API connectivity
});

// Visual separator
s.createDivider("Advanced Options");

// Info panel: id, image (not shown by the stock skin), text
s.createInfo("about", null, "This plugin demonstrates all setting types. Changes are saved automatically.");

new page.Route("example:settings:", function(page) {
  page.type = "directory";
  page.metadata.title = "Settings Demo";
  page.appendPassiveItem("label", null, {
    title: "Open Settings to change the examples."
  });
  page.loading = false;
});

service.create("Settings Demo", "example:settings:", "other", true);
