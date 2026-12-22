# Item Hook API

Complete reference for the Item Hook API, enabling plugins to add custom actions to video and directory items.

## Overview

The Item Hook API allows plugins to register context menu actions that appear when users interact with video or directory items. This enables features like "Add to Favorites", "Open on IMDb", or custom actions.
Hooks are removed automatically on plugin unload; call `hook.destroy()` only to remove one before unload.


## Module Import

```javascript
var itemhook = require('movian/itemhook');
```

## Core Functions

### itemhook.create(config)

Creates and registers a new item hook.

```javascript
var hook = itemhook.create({
    itemtype: "video",
    title: "My Action",
    icon: Plugin.path + "icon.png",
    handler: function(item, nav) {
        // Handle action
    }
});
```

## Configuration Object

### Properties

- **itemtype** (string, optional): Match this item type; concrete values depend on the context menu that receives the item
- **title** (string): Display name in context menu
- **icon** (string): Path to icon file
- **handler** (function): Callback when action is selected

### Handler Function

```javascript
var handler = function(item, nav) {
    // item - Property object with item metadata
    // nav - Navigation object with openURL() method
    
    console.log("Selected: " + item.metadata.title);
    nav.openURL("myplugin:action:" + String(item.url)); // Must match your page.Route pattern.
};
```

## Practical Examples

### Add to Favorites

```javascript
var itemhook = require('movian/itemhook');
var store = require('movian/store').create('myfavorites');

var favorites = store;

itemhook.create({
    itemtype: "video",
    title: "Add to Favorites",
    icon: Plugin.path + "heart.png",
    handler: function(item, nav) {
        var list = (favorites.list || []).slice(0);
        list.push({
            title: String(item.metadata.title),
            url: String(item.url),
            added: Date.now()
        });
        favorites.list = list;
        
        console.log("Added to favorites: " + String(item.metadata.title));
    }
});
```

### Open on IMDb

```javascript
itemhook.create({
    itemtype: "video",
    title: "View on IMDb",
    icon: Plugin.path + "imdb.png",
    handler: function(item, nav) {
        var imdbId = item.metadata.imdb_id.valueOf(); // Set by your plugin when available.
        if (imdbId) {
            nav.openURL("https://www.imdb.com/title/" + imdbId);
        }
    }
});
```

## Best Practices

- Set `itemtype` only when you know the receiving context menu's item type
- Use nav.openURL() for navigation
- Hooks are destroyed automatically on unload; call hook.destroy() only for earlier cleanup

## API Quick Reference

```javascript
// Create hook
var hook = itemhook.create({
    itemtype: "video",
    title: "Action Name",
    icon: Plugin.path + "icon.png",
    handler: function(item, nav) {
        // Handle action
    }
});

// Cleanup
hook.destroy();
```

## See Also

- Source: `res/ecmascript/modules/movian/itemhook.js`
