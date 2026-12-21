# Plugin and page lifecycle

The manifest selects the entry script. Register services and routes when
it loads; a route handler runs for each matching navigation. Set the page
type and loading state before starting work. Clear loading after success,
empty data or handled failure, and stop publishing if the page has closed.

Treat Back, reload, and process Quit as different tests. A reloaded
plugin must not leave old listeners, duplicate registered entries,
timers or an outstanding callback that writes into the new page.
Use the cleanup capabilities of the resources you created. Don't use a
fixed sleep as evidence that a reload happened.

For C behaviors see [page.js](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js)
and the [SDK verification rules](https://github.com/Buksa/movian-plugin-sdk/tree/main/plugins/movian/skills/verify).
