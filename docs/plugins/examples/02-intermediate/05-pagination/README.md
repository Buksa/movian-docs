# Pagination Plugin

Example of paginated content loading.

## Files

- `main.js` - Plugin implementation
- `plugin.json` - Plugin manifest

## Features

- Page navigation
- Loading more items while scrolling (`asyncPaginator`)
- The route can fill the initial view and append further batches as scrolling reaches the end.

## Usage

Run `movian -p <path to this directory>` and open "Pagination Demo" on the home screen. The numbered page links to an infinite-scroll route that adds three sample items per request.

## A poster grid instead of a list

The SDK has a ready pager with four grid layouts and an offline example: `mdev pagination --demo ./pagerdemo`. It is made for the C player (M7). See [Catalog pagination](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/authoring/references/catalog-pagination.md).
