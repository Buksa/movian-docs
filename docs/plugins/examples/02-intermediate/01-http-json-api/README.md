# HTTP JSON API Plugin

Example of integrating with HTTP JSON APIs.

## Files

- `main.js` - Plugin implementation
- `plugin.json` - Plugin manifest

## Features

- JSON-shaped mock data
- Error handling
- Popular renders three sample items from the local data set.
- Searching for `Big` returns Big Buck Bunny from that same data set.

## Usage

Run `movian -p <path to this directory>` and open "HTTP API Demo" on the home screen. The Popular route and its Search videos item use mock data; the commented `http.request` example is not executed.
