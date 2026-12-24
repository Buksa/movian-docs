# HTTP and Networking

Comprehensive guide to HTTP and networking in Movian plugins.

Code blocks below are fragments, not standalone plugins; supply route-specific values such as `url`, `page`, `username`, and `password` in the surrounding plugin.

## Overview

Movian provides robust HTTP client functionality for:

- API requests (GET, POST and other methods)
- Fetching pages and JSON
- Authentication via request headers

The whole response body is loaded into memory; video streams are opened by the player from the item URL, not through `movian/http`.

## Basic HTTP Requests

### GET Request

```javascript
var http = require('movian/http');

var response = http.request('https://api.example.com/data');
var data = JSON.parse(response.toString());
```

### POST Request

```javascript
var response = http.request('https://api.example.com/login', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    postdata: JSON.stringify({
        username: 'user',
        password: 'pass'
    })
});
```

## Async Requests

```javascript
http.request(url, {}, function(err, response) {
    if (err) {
        console.error("Request failed:", err);
        return;
    }
    
    var data = JSON.parse(response.toString());
    processData(data);
});
```

## Request Options

```javascript
var response = http.request(url, {
    method: 'GET',              // HTTP method
    args: {page: 1},            // query string, escaped by Movian
    headers: {                  // custom headers
        'User-Agent': 'Movian Plugin'
    },
    compression: true,          // ask for gzip
    noFail: true,               // return 4xx/5xx responses instead of throwing
    cacheTime: 120              // cache for at least 120 seconds; never for per-user requests
});
```

## Error Handling

```javascript
http.request(url, {noFail: true}, function(err, response) {
    if (err) {
        // err is a string (DNS failure, refused connection, ...)
        page.error("Network error: " + err);
        return;
    }

    // statuscode 0 (served from cache) and 304 are also valid answers
    if (response.statuscode >= 400) {
        page.error("HTTP error: " + response.statuscode);
        return;
    }

    // Process response
    page.loading = false;
});
```

## Authentication

### Bearer Token

```javascript
var store = require('movian/store').create('auth');
var token = store.authToken;

http.request(url, {
    headers: {
        'Authorization': 'Bearer ' + token
    }
});
```

### Basic Auth

```javascript
var credentials = Duktape.enc('base64', username + ':' + password);

http.request(url, {
    headers: {
        'Authorization': 'Basic ' + credentials
    }
});
```

## Response Handling

### JSON Response

```javascript
var response = http.request(url);
var data = JSON.parse(response.toString());
```

### Binary Data

```javascript
var response = http.request(imageUrl);
var data = response.bytes; // Duktape buffer with the raw body
```

### Status Codes

```javascript
var response = http.request(url, {noFail: true});

if (response.statuscode < 400) {
    // Success; 0 and 304 mean a cached answer
} else if (response.statuscode === 404) {
    // Not found
} else if (response.statuscode === 401) {
    // Unauthorized
}
```

## Best Practices

- Use HTTPS and `verifySSL: true` for sensitive data (certificates are not verified by default)
- Implement retry logic
- Cache responses when appropriate
- Handle errors gracefully
- Use the callback form for slow servers so the plugin stays responsive (there is no timeout option)
- Validate responses

## See Also

- [HTTP API](../plugins/api/http-api.md)
- [Error Handling](../plugins/api/error-handling.md)
- [Performance](../plugins/api/performance.md)
- [Security](../plugins/api/security.md)
