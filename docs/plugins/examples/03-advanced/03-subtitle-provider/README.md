# Subtitle Provider Plugin

Example of implementing a subtitle provider.

## Files

- `main.js` - Plugin implementation
- `plugin.json` - Plugin manifest

## Features

- Subtitle search
- Provider registration
- Language handling

## Usage

Run `movian -p <path to this directory>` and open "Subtitle Provider Demo" on the home screen. Selecting the sample video triggers subtitle search; replace `https://api.example.com/subtitles/search` with an endpoint that returns a JSON array of subtitle records containing `url`, `title`, `lang`, `format`, and `score`.
