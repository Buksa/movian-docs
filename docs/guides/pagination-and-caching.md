# Pagination and caching

Use an explicit cursor or page number. Allow one in-flight request per
page, deduplicate by a stable ID, and advance the cursor only after a
successful response. Stop when the provider says the list is exhausted,
not when a response happens to contain mostly duplicates. Late results
after Back belong to the old page and must be ignored.

| UI | Starting point |
| --- | --- |
| Stock C directory | `page.paginator` returns a boolean for more results; `page.asyncPaginator` must manage state and signal `page.haveMore(...)`. |
| Custom GLW grid | Verify that the view produces a demand signal; changing only the JS paginator may not make the grid ask for more. |
| M7 catalog template | Use SDK `mdev pagination --demo ./pagerdemo` or `--custom-view` for an existing layout. This is an SDK shim command, not a native DevKit subcommand. |

Test first page, next page, error/retry, one new item among duplicates,
empty page with a next cursor, final page, and Back/reopen. Keep cached
data scoped to the query and user; don't cache authentication errors as
empty catalogs. An M7 demo pass doesn't establish Go parity.

[SDK catalog implementation and demo](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/authoring/references/catalog-pagination.md).
