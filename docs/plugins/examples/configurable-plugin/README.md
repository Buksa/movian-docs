# Configurable Plugin Example

This example demonstrates comprehensive settings and configuration management in Movian plugins, showcasing all available setting types, persistent storage patterns, and configuration best practices.

## Features Demonstrated

### Settings Types
- **Boolean Settings** - Feature toggles and preferences
- **String Settings** - URLs, API keys, and text configuration
- **Integer Settings** - Numeric values with validation and units
- **Multi-Option Settings** - Dropdown selections with multiple choices
- **Action Settings** - Buttons that trigger functions
- **UI Elements** - Dividers and information displays

### Storage Systems
- **Global Settings** - Plugin-wide configuration in Movian settings
- **Store API** - File-based persistent storage for user data
- **KVStore API** - URL-scoped key-value storage
- Global settings persist in Movian; `persistent` applies only to `page.options`

### Configuration Patterns
- **Centralized Configuration** - Single config object pattern
- **User Data Management** - Favorites, watch history, statistics
- **Page-specific Settings** - URL-scoped configuration
- **Settings Validation** - Input validation and error handling
- **Migration Support** - A migration example is shown below; `main.js` does not run it

## Installation

Run the development plugin from its directory:
```bash
movian -p /path/to/configurable-plugin
```
"Configurable Plugin Example" appears on the home screen. Press Shift+F5 after editing.

## Usage

### Accessing Settings

1. Go to Settings → Applications and installed plugins → "Configurable Plugin Example"
2. Explore the different setting types and sections:
    - **API Configuration** - Sample connection settings; this example does not send API requests
    - **Features** - Toggle various plugin features
    - **User Preferences** - Quality, language, and theme settings
    - **Advanced Settings** - Demo cache-size and update-interval values
    - **Actions** - Buttons to perform various operations

### Testing Features

1. Open "Configurable Plugin Example" from the home screen
2. View current configuration and user statistics
3. Use the demo actions to test:
    - Adding items to favorites
    - Marking items as watched
    - Page-specific settings

### Configuration Examples

The plugin demonstrates several configuration patterns:

#### Global Plugin Settings
This fragment belongs after the API v2 imports and manifest parsing in `main.js`.
The API URL, key, timeout and retry values are demonstration configuration only; this plugin does not send HTTP requests.
```javascript
// Create global settings group
settings.globalSettings(Plugin.id, plugin.title, Plugin.path + plugin.icon, plugin.synopsis);

// Boolean setting with callback
var cacheSetting = settings.createBool('enableCache', 'Enable Caching', true, function(value) {
    config.enableCache = value;
    if (!value) clearCache();
});

// Multi-option setting
settings.createMultiOpt('defaultQuality', 'Default Video Quality', [
    ['480p', '480p (SD)', false],
    ['720p', '720p (HD)', true],      // Default option
    ['1080p', '1080p (Full HD)', false]
], function(value) {
    config.defaultQuality = value;
});
```

#### Persistent User Data
```javascript
// Create persistent store
var store = require('movian/store');
var userStore = store.create('userdata');

// Initialize data structure
userStore.favorites = userStore.favorites || [];
userStore.watchHistory = userStore.watchHistory || {};

// Helper functions
function addToFavorites(itemId, itemTitle) {
    if (userStore.favorites.indexOf(itemId) === -1) {
        userStore.favorites = userStore.favorites.concat([itemId]);
    }
}

function markAsWatched(itemId, position, duration) {
    var history = JSON.parse(JSON.stringify(userStore.watchHistory));
    history[itemId] = {
        position: position,
        duration: duration,
        timestamp: new Date().toISOString(),
        completed: position / duration > 0.9
    };
    userStore.watchHistory = history;
}
```

#### URL-Scoped Settings
```javascript
// Create page-specific settings using kvstore
function createPageSettings(pageUrl) {
    var kvstore = require('native/kvstore');
    
    return {
        get: function(key, defaultValue, type) {
            type = type || 'string';
            if (type === 'string') {
                return kvstore.getString(pageUrl, 'plugin', key) || defaultValue;
            } else if (type === 'bool') {
                return kvstore.getBoolean(pageUrl, 'plugin', key, defaultValue);
            }
        },
        
        set: function(key, value) {
            kvstore.set(pageUrl, 'plugin', key, value);
        }
    };
}

// Usage
var pageSettings = createPageSettings(PREFIX + ':page-settings');
pageSettings.set('viewMode', 'grid');
var viewMode = pageSettings.get('viewMode', 'list');
```

## File Structure

```
configurable-plugin/
├── plugin.json          # Plugin manifest
├── main.js              # Main plugin code with all examples
├── README.md            # This documentation
└── logo.png             # Not included; add one or remove "icon" from plugin.json
```

## Key Learning Points

### 1. Settings Architecture
- Use `settings.globalSettings()` for plugin-wide configuration
- Organize settings into logical sections with `createDivider()`
- Provide informational context with `createInfo()`
- Use appropriate setting types for different data

### 2. Data Persistence
- **Store API** for user data (favorites, history, preferences)
- **KVStore API** for URL-scoped or service-specific settings
- **Settings callbacks** for real-time configuration updates
- Global settings are saved by Movian; `persistent` matters only for kvstore-backed `page.options`

### 3. Configuration Management
- Centralize configuration in a single object
- Use setting callbacks to update configuration in real-time
- Implement validation in setting callbacks
- Multi-option values cannot be reset programmatically because `createMultiOpt` returns nothing
- Reset supported settings and print exported JSON to the Movian log

### 4. User Experience
- Group related settings with dividers
- Provide clear titles and descriptions
- Use appropriate units and ranges for numeric settings
- Implement action buttons for common operations

### 5. Error Handling
- Validate user input in setting callbacks
- Provide graceful fallbacks for storage errors
- Use try-catch blocks for critical operations
- Log errors appropriately for debugging

## Advanced Patterns

### Configuration Migration

The following fragment assumes `userStore` was created with `store.create('userdata')` as shown above.
```javascript
// Check and migrate configuration version
var configVersion = userStore.version || 1;

if (configVersion < 2) {
    // Migrate from version 1 to 2
    if (userStore.oldApiUrl) {
        userStore.apiUrl = userStore.oldApiUrl;
        userStore.oldApiUrl = undefined;
    }
    userStore.version = 2;
}
```

### Settings Validation

The callback below is a fragment from `main.js`; `settings` and `config` are already initialized.
```javascript
var apiUrl = settings.createString('apiUrl', 'API URL', 'https://api.example.com', 
    function(value) {
        if (/^https?:\/\/[^\s]+$/.test(value)) {
            config.apiUrl = value;
            console.log('API URL updated:', value);
        } else {
            console.error('Invalid URL format:', value);
        }
    }
);
```

### Conditional Settings

In the existing settings group, create this control after both dependencies:
```javascript
// Create this AFTER debugSetting and cacheSizeSetting: callback runs immediately.
var advancedMode = settings.createBool('advancedMode', 'Advanced Mode', false, 
    function(value) {
        config.advancedMode = value;
        // Enable/disable other settings
        debugSetting.enabled = value;
        cacheSizeSetting.enabled = value;
    }
);
```

## Related Documentation

- [Settings API Reference](../../api/settings-api.md) - Complete API documentation
- [Plugin Development Guide](../../getting-started.md) - Basic plugin development
- [Storage Best Practices](../../best-practices.md) - Data storage recommendations
- [Property System](../../api/prop-api.md) - Advanced property binding

## Troubleshooting

### Settings Not Persisting
- For `page.options`, pass `persistent = true`; global settings are always saved
- Verify plugin has write permissions to storage directory
- Check console for storage-related errors

### Store Data Lost
- Ensure proper error handling around store operations
- Check that store path is writable
- Verify JSON serialization compatibility of stored data

### KVStore Issues
- Verify URL format is consistent
- The domain must be `'plugin'`; any other value throws
- KVStore keys are passed as strings; the core does not filter special characters

This example provides a foundation for configuration management with Movian settings, a plugin store, and URL-scoped KVStore values.