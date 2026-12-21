# Parse HTML

`require('movian/html').parse(body)` wraps the reviewed C HTML parser.
The historical `getElementByClassName` and `getElementByTagName` names
return lists, while `getElementById` returns a single match or null.
Plural aliases exist on the reviewed C branch; use a small local adapter
or check the methods if supporting older builds. Do not assume browser
CSS selectors or a browser DOM. Prefer a documented JSON feed when
available and test saved, permitted HTML fixtures for missing elements.

[Wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/html.js) · [SDK gotchas](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/api/references/plugin-gotchas.md).
