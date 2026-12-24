# Audio and Radio

How to play music and radio stations from a plugin. Checked on C Movian `08cbfc5fd`, not on Movian Go.

## Which way to use

| Your source | What to do |
| --- | --- |
| An audio file, such as `.mp3` | Add an item of type `audio` with its address |
| A radio stream that never ends (Icecast, Shoutcast) | Add an item of type `station` and put `icecast:` before the address |
| An HLS address (`.m3u8`) that lists sound files | Add an item of type `station` with that address |
| An HLS address that lists several qualities | Use [the wrapper below](#hls-radio-with-several-qualities) |

To tell the two HLS kinds apart, open the address in a text editor. A list of qualities contains `#EXT-X-STREAM-INF`; a list of sound files contains `#EXTINF`.

## A list of songs and stations

```javascript
var page = require('movian/page');

new page.Route('myradio:start', function(page) {
  page.type = 'directory';
  page.metadata.title = 'My radio';

  page.appendItem('https://example.com/song.mp3', 'audio', {
    title: 'A song',
    artist: 'A band',
    duration: 240 // seconds
  });
  page.appendItem('icecast:https://example.com/live', 'station', {
    title: 'A station',
    icon: 'https://example.com/station.png'
  });
  page.loading = false;
});
```

Selecting such a row plays it in place: the list stays on screen and the row shows a play mark. No player page opens.

**In your own `.view` file** you must ask for this yourself. Use `playTrackFromSource`, not `navOpen`:

```view
onEvent(activate, playTrackFromSource($self, $parent.model));
```

`$parent.model` is the page the row belongs to. Movian uses it to continue with the next song.

**Do not open radio as video**, with `navOpen` or as an item of type `video`. Movian's video player cannot play HLS made of plain AAC sound files, which many stations send. A live station stays silent, and a finished recording even crashed the checked version.

## HLS radio with several qualities

A station often gives one address that lists the same stream in several qualities. The music player does not cope with such a list: a short one fails with "File too small", and with a longer one Movian downloads every quality at once and the sound does not start.

The wrapper below picks the first quality at the moment of playing. It registers its own address type, `myradio-hls://`; choose a name no other plugin uses. Under that address it serves a tiny playlist with one entry. The long comment inside is needed because Movian refuses very short files.

```javascript
var http = require('movian/http');
var fap = require('native/faprovider');

var SCHEME = 'myradio-hls';

// The address to give to page.appendItem()
function hlsRadioUrl(url) {
  return SCHEME + '://' + encodeURIComponent(url) + '/live.m3u8';
}

function absolute(base, address) {
  if (/^https?:\/\//.test(address)) return address;
  if (address.indexOf('//') === 0) return base.split('//')[0] + address;
  if (address.charAt(0) === '/') return base.match(/^https?:\/\/[^\/]+/)[0] + address;
  return base.replace(/[?#].*$/, '').replace(/[^\/]*$/, '') + address;
}

function makePlaylist(path) {
  var url = decodeURIComponent(path.replace(/\/live\.m3u8$/, ''));
  var lines = http.request(url).toString().split(/\r?\n/);

  // A master playlist lists several qualities. Take the first one only.
  for (var i = 0; i + 1 < lines.length; i++) {
    if (lines[i].indexOf('#EXT-X-STREAM-INF:') === 0) {
      url = absolute(url, lines[i + 1].trim());
      break;
    }
  }

  var text = '#EXTM3U\n#' + new Array(1025).join(' ') +
    '\n#EXT-X-STREAM-INF:BANDWIDTH=128000\n' + url + '\n';
  var bytes = new Uint8Array(text.length);
  for (var j = 0; j < text.length; j++) bytes[j] = text.charCodeAt(j);
  return bytes;
}

fap.register(SCHEME, {
  stat: function(handle, path) {
    try {
      fap.statRespond(handle, true, makePlaylist(path).length, 'file', 0);
    } catch (e) {
      fap.statRespond(handle, false, e.message);
    }
  },
  open: function(handle, path) {
    try {
      var bytes = makePlaylist(path);
      fap.setSize(handle, bytes.length);
      fap.openRespond(handle, true, bytes);
    } catch (e) {
      fap.openRespond(handle, false, e.message);
    }
  },
  read: function(handle, bytes, out, size, offset) {
    var count = Math.max(0, Math.min(size, bytes.length - offset));
    if (count) out.set(bytes.subarray(offset, offset + count));
    fap.readRespond(handle, count);
  },
  close: function(handle) {
    fap.closeRespond(handle);
  }
});
```

Then add the station as usual:

```javascript
page.appendItem(hlsRadioUrl('https://example.com/radio/master.m3u8'), 'station', {
  title: 'HLS station'
});
```

Rules for this code:

- **Answer every call.** Movian waits inside `stat`, `open`, `read` and `close` until the matching `...Respond` function is called. A forgotten answer freezes that playback.
- **Do not cache the playlist for long.** Stations put short-lived keys into these addresses.
- **Some stations tie the key to the program that asked for it**, by its `User-Agent`. Then the playlist loads but the sound does not start. Your request must send the same `User-Agent` as the player that follows. In the checked C Movian that is `Lavf/58.76.100`, so use `http.request(url, { headers: { 'User-Agent': 'Lavf/58.76.100' } })`. Movian Go uses another one.
- `showtimeVersion` in `plugin.json` should be at least `5.0.182`, the first version with `statRespond`.

Test the wrapper again on every new Movian version. A complete plugin that uses it is [PCRadio](https://github.com/Buksa/movian-plugin-pcradio).

## Check that it really plays

A play mark is not proof. Read the position twice, a few seconds apart, and expect it to grow:

```sh
mdev props --name YOUR_SESSION global/media/current/currenttime
```

## See also

- [Page API: item metadata](../plugins/api/page-api.md#item-metadata)
- [HTTP and networking](http-networking.md)
