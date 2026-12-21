# HTTP and networking

Use the runtime's `movian/http` wrapper for a plugin. Keep provider
requests separate from requests that the media backend makes. A header
from one context does not automatically travel to the other.

Tag each route/search request and ignore a stale response after Back or
filter change. Validate status and body independently, handle typed
empty data versus failure, and show a human-readable error. Don't retry
authentication or parsing errors forever. Do not disable TLS verification,
log request cookies or add authorization to cross-origin redirects.

[HTTP API and options](../plugins/api/http-api.md) ·
[Pagination and cache](pagination-and-caching.md).
