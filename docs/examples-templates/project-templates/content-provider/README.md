# Content-provider template

Keep the entry file responsible for registering routes only. Put pure
normalization in a provider module and take saved input fixtures.
Cover invalid/empty/partial results before connecting the HTTP code.
Add pagination state per Page, protect in-flight requests and preserve
the earlier rows when a later page fails. For settings or credentials,
use the relevant runtime APIs, never values embedded in fixtures.

[HTTP and data](../../../plugins/api/http-api.md) ·
[Pagination](../../../guides/pagination-and-caching.md) ·
[Example and tests](../../../guides/plugin-lab.md).
