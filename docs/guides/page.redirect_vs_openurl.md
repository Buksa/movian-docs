# Navigation: items, redirect, and opening URLs

| Goal | Mechanism | Behavior |
| --- | --- | --- |
| Let the user open details | `page.appendItem(target, 'directory', metadata)` | Opens when the row is selected; normal Back navigation. |
| Resolve one route to another | `page.redirect(target)` inside the route handler | Redirect and return; do not continue populating that page. |
| Open a URL from an item hook | Navigation object passed to the handler | Context-specific, not a global function available on any page. |
| Open a URL from a test host | `mdev open --name NAME URL` | Drives a configured session. This is not a plugin API. |

On the reviewed C API, redirect destroys the current page's nodes
subscription. It calls a backend in synchronous mode; otherwise it
sends the navigator an event. Do not use redirect as a universal
substitute for a normal actionable row. Check where Back takes you
on each player build you support.

```js
var page = require('movian/page');

new page.Route('demo:legacy$', function (p) {
    p.redirect('demo:start');
    return;
});
```

Check the destination exists, Back works, reopening works, and the redirects
do not form a loop. If the user should see a list first, use a normal
catalog row. [Offline lab](plugin-lab.md) · [Page API](../plugins/api/page-api.md).
