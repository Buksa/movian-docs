# Video Scrobbler Plugin

Example of tracking video playback events.

## Files

- `main.js` - Plugin implementation
- `plugin.json` - Plugin manifest

## Features

- Playback tracking
- Event handling
- Stop position check (watched after 90%)

## Usage

Run `movian -p <path to this directory>` and open "Video Scrobbler" on the home screen. Select the sample video; direct-file playback events (not HLS) are logged, and a video is recorded as watched after the stop position exceeds 90% (or when playback finishes).
