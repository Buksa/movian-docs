# OAuth Authentication Plugin

Example of OAuth 2.0 authentication flow.

## Files

- `main.js` - Plugin implementation
- `plugin.json` - Plugin manifest

## Features

- OAuth flow
- Saving the access and refresh tokens (refreshing is not implemented)
- Token storage in plain-text JSON (not encrypted)

## Usage

Run `movian -p <path to this directory>`, then open Settings and select "OAuth Demo" under "Applications and installed plugins". Authenticate uses `native/popup.webpopup` when the build supports web popups; `api.example.com` is a placeholder, and stored tokens are plain-text JSON, not encrypted. When web popups are unavailable, authorize in a browser, paste the `code` query parameter from the redirect URL into "Authorization code", and select "Exchange Authorization Code".
