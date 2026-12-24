# Security Considerations

Security best practices for Movian plugin development.

## Overview

Security considerations include:

- Input validation
- XSS prevention
- Secure data storage
- HTTPS requirements
- Authentication handling
- API key protection

## Input Validation

### Validate User Input

```javascript
function validateUsername(username) {
    if (!username || typeof username !== 'string') {
        throw new Error("Invalid username");
    }
    
    if (username.length < 3 || username.length > 20) {
        throw new Error("Username must be 3-20 characters");
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        throw new Error("Username contains invalid characters");
    }
    
    return username;
}
```

### Sanitize URLs

```javascript
function validateUrl(url) {
    if (!url || typeof url !== 'string') {
        throw new Error("Invalid URL");
    }
    
    // Only allow HTTP/HTTPS
    if (!/^https?:\/\//i.test(url)) {
        throw new Error("URL must use HTTP or HTTPS");
    }
    
    return url;
}
```

### Validate API Responses

```javascript
function validateApiResponse(data) {
    if (!data || typeof data !== 'object') {
        throw new Error("Invalid API response");
    }
    
    if (!data.results || !Array.isArray(data.results)) {
        throw new Error("Missing results array");
    }
    
    return data;
}
```

## XSS Prevention

### Avoid HTML Injection

```javascript
// Plain strings are displayed as text, not parsed as rich text.
page.appendPassiveItem('label', null, { title: userInput });
```

### Escape Special Characters

Only use this escaping inside a rich-text value; escaping a plain title makes entities visible as text.

```javascript
function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
```

## Credential Handling

### Do Not Store Passwords in a Setting
`movian/store` writes plain JSON to disk; it is not encrypted storage.


```javascript
var store = require('movian/store').create('credentials');
var password = 'example password';

// BAD: this stores the password as plain JSON.
store.password = password;
```

The request example uses credentials in memory and does not persist the password.

```javascript
// GOOD: Obtain credentials through the keyring dialog; store is plain JSON, not encrypted.
var http = require('movian/http');
var store = require('movian/store').create('credentials');

function login(username, password, loginUrl) {
    var response = http.request(loginUrl, {
        method: 'POST',
        verifySSL: true,
        headers: { 'Content-Type': 'application/json' },
        postdata: JSON.stringify({
            username: username,
            password: password
        })
    });
    
    var data = JSON.parse(response.toString());
    store.authToken = data.token;
}
```

### Use the Keyring Credential Dialog

There is no masked password setting in `movian/settings`. `popup.textDialog()` is a regular text dialog, not a password-mask control; the credential dialog is separate.

```javascript
// The native popup module provides a keyring-backed credential dialog.
var popup = require('native/popup');
var credentials = popup.getAuthCredentials(
    'example-service', 'Authenticate', false, 'credentials', false
);
if (!credentials) {
    credentials = popup.getAuthCredentials(
        'example-service', 'Authenticate', true, 'credentials', false
    );
}

if (credentials && !credentials.rejected) {
    // authenticate is your plugin's request function; keep these values in memory.
    authenticate(credentials.username, credentials.password);
}
```

## HTTPS Requirements

### Enforce HTTPS

```javascript
var http = require('movian/http');

function makeSecureRequest(url) {
    if (url.indexOf('https://') !== 0) {
        throw new Error("Only HTTPS URLs are allowed");
    }
    
    return http.request(url, { verifySSL: true });
}
```

### Certificate Validation

Certificate validation is off by default. Set `verifySSL: true` on requests carrying credentials; the option has no effect on PolarSSL builds.

## Authentication

### Token-Based Auth

```javascript
var http = require('movian/http');
var store = require('movian/store').create('credentials');

var authToken = null;
var authUrl = 'https://api.example.com/auth';

function authenticate(username, password) {
    var response = http.request(authUrl, {
        method: 'POST',
        verifySSL: true,
        headers: {
            'Content-Type': 'application/json'
        },
        postdata: JSON.stringify({
            username: username,
            password: password
        })
    });
    
    var data = JSON.parse(response.toString());
    authToken = data.token;
    store.authToken = authToken;
}

function makeAuthenticatedRequest(url) {
    if (!authToken) {
        throw new Error("Not authenticated");
    }
    
    return http.request(url, {
        verifySSL: true,
        headers: {
            'Authorization': 'Bearer ' + authToken
        }
    });
}
```

### Session Management

```javascript
var sessionExpiry = null;

function isSessionValid() {
    if (!authToken) {
        return false;
    }
    
    if (sessionExpiry && Date.now() > sessionExpiry) {
        authToken = null;
        return false;
    }
    
    return true;
}

function refreshSession() {
    if (!isSessionValid()) {
        var popup = require('native/popup');
        var credentials = popup.getAuthCredentials(
            'example-service', 'Session expired', false, 'credentials', false
        );
        if (!credentials || credentials.rejected) {
            credentials = popup.getAuthCredentials(
                'example-service', 'Sign in', true, 'credentials', false
            );
        }
        if (credentials && !credentials.rejected) {
            authenticate(credentials.username, credentials.password);
        }
    }
}
```

## API Key Protection

### Don't Hardcode Keys

```javascript
// BAD: Hardcoded API key
var API_KEY = "sk_live_1234567890abcdef";

// GOOD: Use settings
var settings = require('movian/settings');
var store = require('movian/store').create('credentials');
var http = require('movian/http');
var pluginSettings = new settings.globalSettings(
    'myplugin', 'My Plugin', Plugin.path + 'logo.png', 'Plugin settings'
);

pluginSettings.createString('apiKey', 'API Key', '', function(value) {
    store.apiKey = value;
});

function makeApiRequest(url) {
    if (!store.apiKey) {
        throw new Error("API key not configured");
    }
    
    return http.request(url, {
        verifySSL: true,
        headers: {
            'X-API-Key': store.apiKey
        }
    });
}
```

### Rotate Keys

```javascript
var store = require('movian/store').create('keys');

function checkKeyExpiry() {
    if (!store.keyTimestamp) store.keyTimestamp = Date.now();
    var keyAge = Date.now() - store.keyTimestamp;
    var maxAge = 30 * 24 * 60 * 60 * 1000;  // 30 days
    
    if (keyAge > maxAge) {
        console.warn("API key is old, consider rotating");
    }
}
```

## Rate Limiting

### Implement Rate Limiting

```javascript
var requestCounts = {};
var RATE_LIMIT = 100;  // requests per minute
var RATE_WINDOW = 60000;  // 1 minute

function checkRateLimit(endpoint) {
    var now = Date.now();
    var windowNumber = Math.floor(now / RATE_WINDOW);
    var key = endpoint + ':' + windowNumber;
    
    requestCounts[key] = (requestCounts[key] || 0) + 1;
    
    if (requestCounts[key] > RATE_LIMIT) {
        throw new Error("Rate limit exceeded");
    }
    
    // Clean up old entries
    for (var k in requestCounts) {
        if (Number(k.split(':').pop()) < windowNumber - 1) {
            delete requestCounts[k];
        }
    }
}
```

## Error Messages

### Don't Leak Information

```javascript
// BAD: Exposes internal details
try { throw new Error("example"); } catch (e) {
    page.error("Database error: " + e.stack);
}

// GOOD: Generic user message, detailed logging
try { throw new Error("example"); } catch (e) {
    console.error("Database error:", e);
    page.error("An error occurred. Please try again.");
}
```

## Best Practices

### Do's ✅

- Validate all user input
- Use HTTPS for all network requests
- Store tokens, not passwords
- Implement rate limiting
- `movian/store` is plain JSON, not encrypted storage; use the keyring credential dialog for passwords
- Validate API responses
- Log security events
- Keep dependencies updated

### Don'ts ❌

- Don't trust user input
- Don't store passwords in plain text
- Don't hardcode API keys
- `verifySSL` is off by default; set it to `true` for requests carrying credentials
- Don't expose internal errors
- Don't use HTTP for sensitive data
- Don't ignore authentication failures
- Don't leak sensitive information in logs

## See Also

- [Error Handling](error-handling.md) - Error management
- [Best Practices](../best-practices.md) - Development patterns
- [HTTP API](http-api.md) - Network operations
- [Storage API](storage-api.md) - Data persistence
