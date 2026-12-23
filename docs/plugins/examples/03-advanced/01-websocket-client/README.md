# WebSocket Client Plugin

Example of WebSocket communication in Movian.

## Files

- `main.js` - Plugin implementation
- `plugin.json` - Plugin manifest

## Features

- WebSocket connections
- Real-time messaging
- Connection management

## Usage

Run `movian -p <path to this directory>` and open "WebSocket Demo" on the home screen. Select Connect / Disconnect, then Send Test Message; the example uses `wss://ws.example.com/echo` as a placeholder, and `wss://` requires an OpenSSL-enabled build.
