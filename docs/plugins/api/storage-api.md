# Storage and Database API Reference

This document provides comprehensive reference for Movian's storage and database capabilities including key-value store, SQLite database, and file system access.

## Table of Contents

- [Key-Value Store (KVStore)](#key-value-store-kvstore)
- [Store Module](#store-module)
- [SQLite Database](#sqlite-database)
- [File System Access](#file-system-access)
- [Error Handling](#error-handling)
- [Examples](#examples)

---

## Key-Value Store (KVStore)

The KVStore provides persistent key-value storage tied to URLs and domains, commonly used for plugin settings and user data.

### Module: `native/kvstore`

**Source References:**

- Native implementation: `src/ecmascript/es_kvstore.c`
- Used by settings system: `res/ecmascript/modules/movian/settings.js`

### Functions

#### `kvstore.getString(url, domain, key)`

Retrieves a string value from the key-value store.

**Parameters:**

- `url` (string): URL identifier for the data scope
- `domain` (string): Must be `'plugin'`; other values throw.
- `key` (string): Key name

**Returns:**

- `string|undefined`: Stored value or undefined if not found

**Example:**
```javascript
var kvstore = require('native/kvstore');

var username = kvstore.getString('plugin:myplugin', 'plugin', 'username');
if (username) {
  console.log('Stored username:', username);
} else {
  console.log('No username stored');
}
```

**Source Reference:** `es_kvstore_get_string()` in `src/ecmascript/es_kvstore.c`

#### `kvstore.getInteger(url, domain, key, defaultValue)`

Retrieves an integer value from the key-value store.

**Parameters:**

- `url` (string): URL identifier for the data scope
- `domain` (string): Must be `'plugin'`; other values throw.
- `key` (string): Key name
- `defaultValue` (number): Default value if key not found

**Returns:**

- `number`: Stored value or default value

**Example:**
```javascript
var kvstore = require('native/kvstore');

var maxResults = kvstore.getInteger('plugin:myplugin', 'plugin', 'maxResults', 20);
console.log('Max results setting:', maxResults);
```

**Source Reference:** `es_kvstore_get_int()` in `src/ecmascript/es_kvstore.c`

#### `kvstore.getBoolean(url, domain, key, defaultValue)`

Retrieves a boolean value from the key-value store.

**Parameters:**

- `url` (string): URL identifier for the data scope
- `domain` (string): Must be `'plugin'`; other values throw.
- `key` (string): Key name
- `defaultValue` (boolean): Default value if key not found

**Returns:**

- `boolean`: Stored value or default value

**Example:**
```javascript
var kvstore = require('native/kvstore');

var enableNotifications = kvstore.getBoolean('plugin:myplugin', 'plugin', 'notifications', true);
console.log('Notifications enabled:', enableNotifications);
```

**Source Reference:** `es_kvstore_get_bool()` in `src/ecmascript/es_kvstore.c`

#### `kvstore.set(url, domain, key, value)`

Stores a value in the key-value store.

**Parameters:**

- `url` (string): URL identifier for the data scope
- `domain` (string): Must be `'plugin'`; other values throw.
- `key` (string): Key name
- `value` (string|number|boolean): Value to store

**Example:**
```javascript
var kvstore = require('native/kvstore');

// Store different types of values
kvstore.set('plugin:myplugin', 'plugin', 'username', 'john_doe');
kvstore.set('plugin:myplugin', 'plugin', 'maxResults', 50);
kvstore.set('plugin:myplugin', 'plugin', 'notifications', false);
```

**Source Reference:** `es_kvstore_set()` in `src/ecmascript/es_kvstore.c`

### Domain Types

- `'plugin'`: The only domain accepted by the JavaScript `native/kvstore` API; other values throw.

### URL Scoping

The URL parameter provides data scoping:

- `'plugin:myplugin'`: Plugin-wide settings
- `'plugin:myplugin:user:123'`: User-specific data
- `'http://example.com/video.mp4'`: Your plugin's per-media data; player resume position is not available through this JavaScript API

---

## Store Module

The Store module provides a higher-level file-based storage system with automatic JSON serialization.

### Module: `movian/store`

**Source Reference:** `res/ecmascript/modules/movian/store.js`

### Functions

#### `store.create(name)`

Creates a new store with the given name in the plugin's storage directory.

**Parameters:**

- `name` (string): Store name (used as filename)

**Returns:**

- `Object`: Proxied store object with automatic persistence

**Example:**
```javascript
var store = require('movian/store');

var myStore = store.create('user-preferences');

// Data is automatically persisted
myStore.theme = 'dark';
myStore.language = 'en';
myStore.favorites = ['item1', 'item2', 'item3'];

console.log('Theme:', myStore.theme);
```

#### `store.createFromPath(path)`

Creates a store from a specific file path.

**Parameters:**

- `path` (string): Full path to store file

**Returns:**

- `Object`: Proxied store object

**Example:**
```javascript
var store = require('movian/store');

require('native/fs').mkdirs(Core.storagePath + '/custom');
var customStore = store.createFromPath(Core.storagePath + '/custom/store.json');
customStore.data = 'custom data';
```

### Store Object Behavior

#### Automatic Persistence

Store objects automatically save changes to disk after a 5-second delay:

```javascript
var store = require('movian/store');
var myStore = store.create('settings');

myStore.setting1 = 'value1';  // Triggers save timer
myStore.setting2 = 'value2';  // Resets save timer

// File is written 5 seconds after last change
```

#### Property Access
Only assigning a top-level key with a new value is saved. Do not rely on nested mutation, `delete`, or `for-in` to update stored data.


Nested values are ordinary JavaScript objects; only a top-level assignment to the store proxy schedules persistence:

```javascript
var store = require('movian/store');
var myStore = store.create('data');

// Set properties
myStore.user = {
  name: 'John',
  age: 30,
  preferences: {
    theme: 'dark',
    notifications: true
  }
};

// Get properties
console.log('User name:', myStore.user.name);
console.log('Theme:', myStore.user.preferences.theme);

// Check property existence
if ('user' in myStore) {
  console.log('User data exists');
}

// Nested edits do not trigger the store's top-level set trap.
// Copy the object, edit it, then reassign it to persist the change.
var updatedUser = JSON.parse(JSON.stringify(myStore.user));
delete updatedUser.age;
myStore.user = updatedUser;
```

#### Delayed Persistence

The pending timer saves after the last top-level assignment; setting the local reference to `null` does not trigger a save:

```javascript
var store = require('movian/store');
var myStore = store.create('temp');
myStore.data = 'important data';
myStore = null; // Does not trigger finalization or accelerate the pending save.
```

**Quitting within those 5 seconds loses the change.** If a value must survive, such as a login the user just completed, write the file yourself right after the assignment:

```javascript
var fs = require('fs');
var account = require('movian/store').create('account');

function saveSession(session) {
  account.session = session;
  // Write every key this store holds, not only the changed one.
  fs.writeFileSync(Core.storagePath + '/store/account', JSON.stringify({
    userName: account.userName,
    session: session
  }));
}
```

The store still writes the same file 5 seconds later, with the same contents.

---

## SQLite Database

SQLite database support for complex data storage and queries.

### Module: `movian/sqlite`

**Source References:**

- JavaScript wrapper: `res/ecmascript/modules/movian/sqlite.js`
- Native implementation: `src/ecmascript/es_sqlite.c`

### Database Class

#### Constructor

#### `new sqlite.DB(dbname)`

Creates or opens a SQLite database.

**Parameters:**

- `dbname` (string): Database name (stored in plugin's database directory)

**Returns:**

- `DB`: Database instance

**Example:**
```javascript
var sqlite = require('movian/sqlite');

var db = new sqlite.DB('mydata');
```

**Source Reference:** `es_sqlite_create()` in `src/ecmascript/es_sqlite.c`

### Database Methods

#### `db.query(sql, ...params)`

Executes a SQL query with optional parameters.

**Parameters:**

- `sql` (string): SQL query with ? placeholders
- `...params` (any): Parameters to bind to placeholders

**Example:**
```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('movies');

// Create table
db.query('CREATE TABLE IF NOT EXISTS movies (id INTEGER PRIMARY KEY, title TEXT, year INTEGER, rating REAL)');

// Insert data
db.query('INSERT INTO movies (title, year, rating) VALUES (?, ?, ?)', 
         'The Matrix', 1999, 8.7);

// Query data
db.query('SELECT * FROM movies WHERE year > ?', 2000);
```

#### `db.step()`

Steps through query results (used after query() for SELECT statements).

**Returns:**

- `Object|null`: Row object or null if no more rows

**Example:**
```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('movies');

db.query('SELECT * FROM movies ORDER BY rating DESC');

var row;
while ((row = db.step()) !== null) {
  console.log('Movie:', row.title, '(' + row.year + ') - Rating:', row.rating);
}
```

#### `db.upgradeSchema(path)`

Upgrades database schema using SQL files.

**Parameters:**

- `path` (string): Path to directory containing numbered SQL files

**Returns:**

- No value on success; throws on failure.

**Example:**
```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('movies');

// Upgrade using files: 001.sql, 002.sql, etc.
try {
  db.upgradeSchema(Plugin.path + 'sql/');
  console.log('Database schema updated');
} catch (e) {
  console.log('Schema upgrade failed:', e);
}
```

#### `db.close()`

Closes the database connection and cleans up resources.

**Example:**
```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('temp');

// Use database...

db.close(); // Optional; do not use db after this call.
```

### Database Properties

#### `db.lastRowId`

Gets the row ID of the last inserted row.

**Type:** `number`

**Example:**
```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('movies');

db.query('INSERT INTO movies (title, year) VALUES (?, ?)', 'New Movie', 2023);
console.log('Inserted movie with ID:', db.lastRowId);
```

#### `db.lastErrorString`

Gets the last error message.

**Type:** `string`

**Example:**
```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('movies');

try {
  db.query('INVALID SQL QUERY');
} catch (e) {
  console.log('SQL Error:', db.lastErrorString);
}
```

#### `db.lastErrorCode`

Gets the last SQLite error code.

**Type:** `number`

**Example:**
```javascript
var sqlite = require('movian/sqlite');
var db = new sqlite.DB('movies');

try {
  db.query('SELECT * FROM nonexistent_table');
} catch (e) {
  console.log('Error code:', db.lastErrorCode);
  console.log('Error message:', db.lastErrorString);
}
```

---

## File System Access

Basic file system operations for reading and writing files.

### Module: `fs`

**Source References:**

- JavaScript implementation: `res/ecmascript/modules/fs.js`
- Native implementation: `src/ecmascript/es_fs.c`

### Functions

#### `fs.readFileSync(path)`

Synchronously reads a file.

**Parameters:**

- `path` (string): File path to read

**Returns:**

- `Duktape.Buffer`; call `.toString()` for text

**Example:**
```javascript
var fs = require('fs');

try {
  var content = fs.readFileSync(Core.storagePath + '/config.json');
  var config = JSON.parse(content.toString());
  console.log('Config loaded:', config);
} catch (e) {
  console.log('Failed to read config:', String(e));
}
```

#### `fs.writeFileSync(path, data)`

Synchronously writes a file.

**Parameters:**

- `path` (string): File path to write
- `data` (string): Data to write

**Example:**
```javascript
var fs = require('fs');

var config = {
  version: '1.0',
  settings: {
    theme: 'dark'
  }
};

try {
  require('native/fs').mkdirs(Core.storagePath);
  fs.writeFileSync(Core.storagePath + '/config.json', JSON.stringify(config, null, 2));
  console.log('Config saved');
} catch (e) {
  console.log('Failed to save config:', String(e));
}
```

### Native File System Module

#### Module: `native/fs`

Additional file system utilities.

##### `fs.mkdirs(path)`

Creates directories recursively.

**Parameters:**

- `path` (string): Directory path to create

**Example:**
```javascript
var fs = require('native/fs');

fs.mkdirs(Core.storagePath + '/mydata/cache');
```

##### `fs.dirname(path)`

Gets the directory name of a path.

**Parameters:**

- `path` (string): File path

**Returns:**

- `string`: Directory path

**Example:**
```javascript
var fs = require('native/fs');

var dir = fs.dirname('/path/to/file.txt');
console.log('Directory:', dir); // '/path/to'
```

---

## Error Handling

### Common Error Patterns

#### KVStore Errors
```javascript
var kvstore = require('native/kvstore');

try {
  var value = kvstore.getString('plugin:myplugin', 'invalid_domain', 'key');
} catch (e) {
  console.log('KVStore error:', String(e));
  // Handle invalid domain or other errors
}
```

#### Store File Errors
```javascript
var store = require('movian/store');

var myStore = store.createFromPath(Core.storagePath + '/store.json');
myStore.data = 'test';
// A delayed write error is logged after 5 seconds; this assignment try/catch cannot catch it.
```

#### SQLite Errors
```javascript
var sqlite = require('movian/sqlite');

var db = new sqlite.DB('mydata');

try {
  db.query('SELECT * FROM nonexistent_table');
} catch (e) {
  console.log('SQL Error:', db.lastErrorString);
  console.log('Error Code:', db.lastErrorCode);
}
```

#### File System Errors
```javascript
var fs = require('fs');

try {
  var content = fs.readFileSync(Core.storagePath + '/missing.txt');
} catch (e) {
  if (String(e).indexOf('No such file') !== -1) {
    console.log('File not found');
  } else if (String(e).indexOf('Permission denied') !== -1) {
    console.log('Access denied');
  } else {
    console.log('File error:', String(e));
  }
}
```

### Error Recovery Strategies

#### Graceful Degradation
```javascript
var store = require('movian/store');

function getSettings() {
  // Read/parse failures are ignored by movian/store; delayed write errors are logged.
  return store.create('settings');
}
```

#### Database Migration
```javascript
var sqlite = require('movian/sqlite');

function initDatabase() {
  var db = new sqlite.DB('mydata');
  
  try {
    // Try to upgrade schema
    db.upgradeSchema(Plugin.path + 'sql/'); // throws on failure
  } catch (e) {
    console.log('Database initialization failed:', String(e));
    
    // Try to recreate database
    db.close();
    // Note: In real implementation, you might want to backup/remove old DB
    db = new sqlite.DB('mydata_new');
    
    db.upgradeSchema(Plugin.path + 'sql/'); // throws on failure
  }
  
  return db;
}
```

---

## Examples

### Complete Data Management Example

```javascript
// data-manager.js - Complete data management system

var kvstore = require('native/kvstore');
var store = require('movian/store');
var sqlite = require('movian/sqlite');

function DataManager(pluginId) {
  this.pluginId = pluginId;
  this.urlBase = 'plugin:' + pluginId;
  
  // Initialize storage systems
  this.settings = store.create('settings');
  this.cache = store.create('cache');
  this.db = this.initDatabase();
}

DataManager.prototype.initDatabase = function() {
  var db = new sqlite.DB('data');
  
  // Create tables
  db.query(
    'CREATE TABLE IF NOT EXISTS items (' +
      'id INTEGER PRIMARY KEY AUTOINCREMENT, ' +
      'url TEXT UNIQUE, title TEXT, metadata TEXT, created_at INTEGER, updated_at INTEGER' +
    ')'
  );
  
  db.query(
    'CREATE TABLE IF NOT EXISTS user_data (' +
      'item_id INTEGER, key TEXT, value TEXT, ' +
      'PRIMARY KEY (item_id, key), FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE' +
    ')'
  );
  
  return db;
};

// Settings management
DataManager.prototype.getSetting = function(key, defaultValue) {
  return kvstore.getString(this.urlBase, 'plugin', key) || 
         this.settings[key] || 
         defaultValue;
};

DataManager.prototype.setSetting = function(key, value) {
  kvstore.set(this.urlBase, 'plugin', key, value);
  this.settings[key] = value;
};

DataManager.prototype.getBooleanSetting = function(key, defaultValue) {
  return kvstore.getBoolean(this.urlBase, 'plugin', key, defaultValue);
};

DataManager.prototype.setBooleanSetting = function(key, value) {
  kvstore.set(this.urlBase, 'plugin', key, value);
  this.settings[key] = value;
};

// Cache management
DataManager.prototype.getCached = function(key) {
  var entries = this.cache.entries || {};
  var cached = entries[key];
  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }
  return null;
};

DataManager.prototype.setCached = function(key, data, ttlSeconds) {
  var entries = JSON.parse(JSON.stringify(this.cache.entries || {}));
  entries[key] = {
    data: data,
    expires: Date.now() + (ttlSeconds * 1000)
  };
  this.cache.entries = entries;
};

DataManager.prototype.clearExpiredCache = function() {
  var now = Date.now();
  var oldEntries = this.cache.entries || {};
  var entries = {};
  for (var key in oldEntries) {
    if (oldEntries[key].expires > now) entries[key] = oldEntries[key];
  }
  this.cache.entries = entries;
};

// Database operations
DataManager.prototype.saveItem = function(url, title, metadata) {
  var now = Date.now();
  var serialized = JSON.stringify(metadata);

  // Update existing rows without replacing their primary key or cascading user_data.
  this.db.query(
    'UPDATE items SET title = ?, metadata = ?, updated_at = ? WHERE url = ?',
    title, serialized, now, url
  );
  this.db.query(
    'INSERT OR IGNORE INTO items (url, title, metadata, created_at, updated_at) ' +
    'VALUES (?, ?, ?, ?, ?)',
    url, title, serialized, now, now
  );
  this.db.query('SELECT id FROM items WHERE url = ?', url);
  var row = this.db.step();
  return row ? row.id : null;
};

DataManager.prototype.getItem = function(url) {
  this.db.query('SELECT * FROM items WHERE url = ?', url);
  var row = this.db.step();
  
  if (row) {
    row.metadata = JSON.parse(row.metadata || '{}');
    return row;
  }
  
  return null;
};

DataManager.prototype.getAllItems = function() {
  this.db.query('SELECT * FROM items ORDER BY updated_at DESC');
  
  var items = [];
  var row;
  while ((row = this.db.step()) !== null) {
    row.metadata = JSON.parse(row.metadata || '{}');
    items.push(row);
  }
  
  return items;
};

DataManager.prototype.setUserData = function(itemId, key, value) {
  this.db.query(
    'INSERT OR REPLACE INTO user_data (item_id, key, value) VALUES (?, ?, ?)',
    itemId, key, JSON.stringify(value)
  );
};

DataManager.prototype.getUserData = function(itemId, key) {
  this.db.query('SELECT value FROM user_data WHERE item_id = ? AND key = ?', itemId, key);
  var row = this.db.step();
  
  if (row) {
    return JSON.parse(row.value);
  }
  
  return null;
};

// Cleanup
DataManager.prototype.cleanup = function() {
  this.clearExpiredCache();
  
  // Clean up old items (older than 30 days)
  var thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
  this.db.query('DELETE FROM items WHERE updated_at < ?', thirtyDaysAgo);
};

// Usage example
var dataManager = new DataManager('myplugin');

// Settings
dataManager.setSetting('apiKey', 'your-api-key');
dataManager.setBooleanSetting('notifications', true);

var apiKey = dataManager.getSetting('apiKey');
var notifications = dataManager.getBooleanSetting('notifications', false);

// Caching
var cachedData = dataManager.getCached('api-response');
if (!cachedData) {
  // Fetch from API
  cachedData = fetchFromAPI();
  dataManager.setCached('api-response', cachedData, 300); // Example plugin cache TTL: 5 minutes.
}

// Database
var itemId = dataManager.saveItem(
  'http://example.com/video.mp4',
  'Sample Video',
  {
    duration: 3600,
    genre: 'action'
  }
);

dataManager.setUserData(itemId, 'favorite', true);
dataManager.setUserData(itemId, 'rating', 5);

var item = dataManager.getItem('http://example.com/video.mp4');
var isFavorite = dataManager.getUserData(item.id, 'favorite');

console.log('Item:', item.title, 'Favorite:', isFavorite);

// Register a route that invokes the cleanup operation.
var page = require('movian/page');
new page.Route("plugin:myplugin:cleanup", function(page) {
  dataManager.cleanup();
  page.type = 'directory';
});
```

### Backup and Restore System

```javascript
// backup-restore.js - Data backup and restore system

var fs = require('fs');
var store = require('movian/store');
var sqlite = require('movian/sqlite');

// Store keys written by DataManager.setSetting(). Values kept in kvstore are not backed up.
var SETTING_KEYS = ['apiKey', 'notifications'];

function BackupManager(pluginId) {
  this.pluginId = pluginId;
  this.backupPath = Core.storagePath + '/backups';
  
  // Ensure backup directory exists
  require('native/fs').mkdirs(this.backupPath);
}

BackupManager.prototype.createBackup = function() {
  var timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  var backupFile = this.backupPath + '/backup-' + timestamp + '.json';
  
  var backup = {
    version: '1.0',
    timestamp: timestamp,
    pluginId: this.pluginId,
    data: {}
  };
  
  try {
    // Backup store data
    var settingsStore = store.create('settings');
    var cacheStore = store.create('cache');
    
    backup.data.settings = {};
    SETTING_KEYS.forEach(function(k) {
      if (settingsStore[k] !== undefined) backup.data.settings[k] = settingsStore[k];
    });
    backup.data.cache = this.cloneObject(cacheStore.entries || {});
    
    // Backup database
    backup.data.database = this.exportDatabase();
    
    // Save backup file
    fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2));
    
    console.log('Backup created:', backupFile);
    return backupFile;
    
  } catch (e) {
    console.log('Backup failed:', String(e));
    return null;
  }
};

BackupManager.prototype.restoreBackup = function(backupFile) {
  try {
    var backupData = JSON.parse(fs.readFileSync(backupFile).toString());
    
    if (backupData.pluginId !== this.pluginId) {
      throw new Error('Backup is for different plugin: ' + backupData.pluginId);
    }
    
    // Restore store data
    if (backupData.data.settings) {
      var settingsStore = store.create('settings');
      for (var k in backupData.data.settings) {
        if (Object.prototype.hasOwnProperty.call(backupData.data.settings, k)) {
          settingsStore[k] = backupData.data.settings[k];
        }
      }
    }
    
    if (backupData.data.cache) {
      var cacheStore = store.create('cache');
      cacheStore.entries = backupData.data.cache;
    }
    
    // Restore database
    if (backupData.data.database) {
      this.importDatabase(backupData.data.database);
    }
    
    console.log('Backup restored from:', backupFile);
    return true;
    
  } catch (e) {
    console.log('Restore failed:', String(e));
    return false;
  }
};

BackupManager.prototype.cloneObject = function(obj) {
  return JSON.parse(JSON.stringify(obj));
};

BackupManager.prototype.exportDatabase = function() {
  var db = new sqlite.DB('data');
  var export_data = {
    tables: {}
  };
  
  try {
    // Finish the sqlite_master query before starting another query on db.
    db.query("SELECT name FROM sqlite_master WHERE type='table'");
    
    var row;
    var tableNames = [];
    while ((row = db.step()) !== null) {
      if (row.name.indexOf('sqlite_') !== 0) {
        tableNames.push(row.name);
      }
    }

    for (var i = 0; i < tableNames.length; i++) {
      var tableName = tableNames[i];
      var quotedName = tableName.replace(/"/g, '""');
      db.query('SELECT * FROM "' + quotedName + '"');
      
      var tableData = [];
      var dataRow;
      while ((dataRow = db.step()) !== null) {
        tableData.push(dataRow);
      }
      
      export_data.tables[tableName] = tableData;
    }
    
    db.close();
    return export_data;
    
  } catch (e) {
    console.log('Database export failed:', String(e));
    db.close();
    return null;
  }
};

BackupManager.prototype.importDatabase = function(importData) {
  var db = new sqlite.DB('data');
  
  try {
    // In this example user_data references items; clear dependents first.
    db.query('BEGIN');
    db.query('DELETE FROM user_data');
    db.query('DELETE FROM items');
    
    // Import data with items before dependent user_data.
    var tableNames = ['items', 'user_data'];
    for (var tableIndex = 0; tableIndex < tableNames.length; tableIndex++) {
      var tableName = tableNames[tableIndex];
      var tableData = importData.tables[tableName] || [];
      for (var i = 0; i < tableData.length; i++) {
        var row = tableData[i];
        var columns = Object.keys(row);
        var placeholders = columns.map(function() { return '?'; }).join(', ');
        var values = columns.map(function(col) { return row[col]; });
        var sql = 'INSERT INTO "' + tableName + '" (' + columns.join(', ') +
                  ') VALUES (' + placeholders + ')';
        db.query.apply(db, [sql].concat(values));
      }
    }
    db.query('COMMIT');
    
    db.close();
    console.log('Database import completed');
    
  } catch (e) {
    try { db.query('ROLLBACK'); } catch (rollbackError) {}
    console.log('Database import failed:', String(e));
    db.close();
    throw e;
  }
};

BackupManager.prototype.listBackups = function() {
  try {
    var files = fs.readdirSync(this.backupPath);
    return files.filter(function(file) {
      return file.indexOf('backup-') === 0 && file.lastIndexOf('.json') === file.length - 5;
    }).sort().reverse(); // Most recent first
  } catch (e) {
    console.log('Failed to list backups:', String(e));
    return [];
  }
};

BackupManager.prototype.deleteOldBackups = function(keepCount) {
  var backups = this.listBackups();
  
  if (backups.length > keepCount) {
    var toDelete = backups.slice(keepCount);
    
    toDelete.forEach(function(backup) {
      try {
        fs.unlinkSync(this.backupPath + '/' + backup);
        console.log('Deleted old backup:', backup);
      } catch (e) {
        console.log('Failed to delete backup:', backup, String(e));
      }
    }.bind(this));
  }
};

// Usage example
var backupManager = new BackupManager('myplugin');

// Create backup
var backupFile = backupManager.createBackup();

// List available backups
var backups = backupManager.listBackups();
console.log('Available backups:', backups);

// Restore from backup
if (backups.length > 0) {
  var success = backupManager.restoreBackup(backupManager.backupPath + '/' + backups[0]);
  if (success) {
    console.log('Restore completed');
  }
}

// Clean up old backups (keep only 5 most recent)
backupManager.deleteOldBackups(5);
```

---

## Version Compatibility

- First supported releases for these APIs are not established by movian6 source; behavior was checked against this source only.
- Historical API differences were not established from movian6 source.

## See Also

- [Core API Reference](core-api.md) - Service, page, and property APIs
- [HTTP API Reference](http-api.md) - Network and HTTP functionality
- [Settings API Reference](settings-api.md) - Configuration management
- [Plugin Development Guide](../getting-started.md) - Getting started with plugins