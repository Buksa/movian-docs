# XML API

Complete reference for parsing and working with XML documents in Movian plugins.

## Overview

The XML API parses XML into JavaScript Proxy objects for convenient property access.

## Module Import

```javascript
var xml = require('movian/xml');
```

## Core Functions

### xml.parse(xmlString)

Parses an XML string and returns a Proxy-wrapped XML document object.

```javascript
var xmlString = '<root><item>Hello</item></root>';
var doc = xml.parse(xmlString);
console.log(doc.root.item.valueOf());  // "Hello"
```

### xml.htsmsg(htsmsgObject)

Wraps an existing native htsmsg object in a Proxy for easy access.

```javascript
var wrapped = xml.htsmsg(nativeResult);
```

## XML Object Interface

### Property Access

```javascript
var xmlString = '<library>' +
    '<book>' +
        '<title>Example Book</title>' +
        '<author>John Doe</author>' +
    '</book>' +
'</library>';

var doc = xml.parse(xmlString);
console.log(doc.library.book.title.valueOf());  // "Example Book"
```

### Methods

- **valueOf()** - Returns the value of a container's `value` field; a leaf element is returned directly as a plain string
- **toString()** - String representation
- **dump()** - Debug output to console
- **filterNodes(tagName)** - Filter children by tag name

### Properties

- **length** - Number of child fields, including attributes and elements

## Practical Examples

This example expects an RSS 2.0 document; Atom feeds require a separate structure.

### RSS Feed Parser

```javascript
var xml = require('movian/xml');
var http = require('movian/http');

function parseRSSFeed(feedUrl, callback) {
    http.request(feedUrl, {}, function(err, response) {
        if (err) {
            callback(err);
            return;
        }
        
        try {
            var doc = xml.parse(response.toString());
            var channel = doc.rss.channel;  // This example handles an RSS 2.0 feed.
            var items = channel.filterNodes('item');
            var articles = [];
            for (var i = 0; i < items.length; i++) {
                articles.push({
                    title: String(items[i].title || ''),
                    link: String(items[i].link || '')
                });
            }
            callback(null, articles);
        } catch (e) {
            callback(e);
        }
    });
}
```

## API Quick Reference

```javascript
// Parse XML
var doc = xml.parse(xmlString);

// Access elements
var value = doc.root.child.valueOf();

// XML attributes are exposed under their source names, without an @ prefix.
var attr = doc.root.id;

// Filter child nodes and count the resulting array.
var items = doc.root.filterNodes('item');
var count = items.length;
```

## See Also

- Source: `res/ecmascript/modules/movian/xml.js`
