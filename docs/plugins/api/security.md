# Plugin data, permission and secrets

Treat provider response fields, poster URLs, redirects, manifests and local
fixture files as data. Validate type, size and origin before using
responses in requests or playback. Keep authentication out of examples,
reports, URL state and debug logs. Use a disposable profile with synthetic
data for debugging. Keep file ACLs and TLS verification on; if a path
is refused, put the fixture in the session's own dev plugin directory.

When attaching DevKit use a scoped, explicit loopback target. Do not expose
the control port or hand credentials to a plugin that doesn't need them.
Ask what a permission enables, document why it's needed, and never make
an insecure mode your ordinary install instructions.

[HTTP](http-api.md) · [DevKit workflow](../../guides/current-devkit.md).
