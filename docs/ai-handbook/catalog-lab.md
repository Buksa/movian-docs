# Practical lab: an offline catalog plugin

Use this lab to separate JavaScript, the player and the view. It needs no
account, web service or playable stream. The catalog deliberately exercises
a repeated item, end of pagination and a failed route.

## Get the example

From your checkout, enter `docs/ai-handbook/examples/lab`. If reading this
site without a checkout, save the [manifest](examples/lab/plugin.json)
and [entry point](examples/lab/main.js) side by side. For the
view exercise also save [title.view](examples/lab/views/title.view)
and [fixture.json](examples/lab/views/fixture.json) under `views/`.

The manifest names `main.js`, selects ECMAScript API v2, and assigns the
stable ID `docslab`. The entry uses ES5 syntax so the example does not
depend on a new JavaScript engine.

## Exercise 1: build and open

Use a built C Movian checkout with its analyzer. Install the host tools
from the [DevKit guide](devkit.md).

```sh
cd docs/ai-handbook/examples/lab
mdev check js
mdev check views
mdev run --name catalog-lab --display :191 -p .
mdev open --name catalog-lab docslab:start
```

Choose an unused session name. If startup reports
`ready_verified:false`, inspect the session log and display before trying
to diagnose the plugin. The stock directory should initially have an
error-test row and at least Alpha and Bravo. A skin that requests more
items immediately can already show Charlie. If not, move focus near the
end of the list and watch for its next batch.

### What the host code does

```js
var pages = require('movian/page');
var service = require('movian/service');
var prefix = JSON.parse(Plugin.manifest).id + ':';

service.create('Offline Catalog Lab', prefix + 'start', 'video', true);
```

The service points to the start route; it does not create the page by
itself. The matching `pages.Route` handler sets the page type, title and
loading state, then appends item URLs. An exact route ends in `$` so it
cannot consume another suffix accidentally. The detail handler takes a
capture from a narrow allowlist and adds a row that returns to the start.

In the sample, the cursor and deduplication table live **inside** the
start handler, so reopening the route starts over. The first page
registers `page.paginator`; on the reviewed C wrapper, a synchronous
paginator returns whether more results remain. Both batches include
Bravo, but the second contributes only Charlie. Repeated demand after
exhaustion adds nothing. A real provider is more complex: do not advance
the cursor before a successful response, and handle in-flight requests
and late callbacks after Back. See [Pagination and caching](../guides/pagination-and-caching.md).

### Try negative cases

1. Open `docslab:failure`. It should show the synthetic error rather
    than spin forever. The route calls `page.error`, not HTTP.
2. Open `docslab:item:Charlie`. Its detail page should show Charlie
    and a link back to the catalog.
3. Reopen `docslab:start`. Confirm Charlie cannot appear twice even when
    the skin asks for more again. Try a second target separately; stock
    skin demand and focus timing can differ.

## Exercise 2: preview a view with fake data

```sh
mdev preview --name catalog-lab --fixture views/fixture.json \
  --shot --out catalog-lab-preview.png views/title.view
mdev stop --name catalog-lab
```

Select a new screenshot path if the output already exists. View and
fixture stay inside the same development plugin root. The fixture
supplies the model title; the view reads it as
`$self.model.metadata.title`. The standalone preview checks that data
can reach the view, not that the catalog route uses this view or that
focus navigation is correct.

## Exercise 3: a poster grid that loads more

The SDK can create a complete offline catalog with a grid and paging:

```sh
mdev pagination --demo ./pagerdemo
mdev run --name pagerdemo --display :191 -p ./pagerdemo
mdev open --name pagerdemo pagerdemo:start
mdev key --name pagerdemo Down Down Down Down Down
mdev stop --name pagerdemo
```

It starts with 25 cards, has 50 after the five key presses, and ends at 63.
To use the grid in your own plugin, ask the agent to run
`mdev pagination ./my-plugin`, connect `pagination.attach()` and keep only the
request to your site in `loadPage`. The pager is made for the C player (M7).

## What is verified here

From the repository root, run `node scripts/test_plugin_lab.js`. The
test runs both batches, duplicate handling, exhaustion, reopen, a
valid detail route and the forced error against a fake host. The entry
script and the standalone view passed separate C analyzer checks using
DevKit. These checks do not prove rendering, playback or compatibility
with another player build. For a real bug report, attach a screenshot or sanitized
log and name the exact player build and runtime you exercised.

## Next lab: a settings-driven catalog

Try the [offline settings plugin](examples/settings-lab/README.md)
to see how a user setting changes the catalog the next time it opens.
It exercises a constructor and callback that the first plugin does not use.


`mdev open --name catalog-lab docslab:failure` should exit unsuccessfully: DevKit rejects `openerror`. Capture the screen before navigating away.
