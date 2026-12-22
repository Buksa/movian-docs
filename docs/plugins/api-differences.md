# Recognize legacy code

`plugin.addURI` and `plugin.createService` are warning signs. Use `require('movian/page')` with `new page.Route` and `require('movian/service').create` instead. Change registration and manifest together.

[Continue: api v1 to v2 migration](../guides/api-v1-to-v2-migration.md)
