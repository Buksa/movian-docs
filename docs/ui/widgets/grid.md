# Grids and demand

Validate layout before pagination: empty and short grids, missing posters,
long names, focus at the last row and Back/reopen. When pagination is
enabled, verify actual demand from the custom view. Confirm new items
append once, focus survives reflow and a failed request is retryable.

For M7, start from the [SDK grid patterns](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/authoring/references/catalog-pagination.md)
and the [pagination checklist](../../guides/pagination-and-caching.md). Use
a separate Go run before claiming the same behavior on Go. Do not use a
desktop mouse pass as proof of D-pad navigation.
