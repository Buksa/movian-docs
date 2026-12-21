# Pagination and caching in Movian

Cache catalog data separately from images and video buffers. Read the
[page API](../plugins/api/page-api.md) and try the [offline lab](plugin-lab.md)
to reproduce duplicates, exhaustion, and errors without an account.

## Choose a mechanism

| UI | Mechanism | What to verify |
| --- | --- | --- |
| Stock C directory | Use `page.paginator` for synchronous work and report whether more rows remain. | Real demand for another batch is handled once. |
| Asynchronous C catalog | Use `page.asyncPaginator` with explicit `page.haveMore(...)`. | Prevent simultaneous requests; ignore a reply that arrives after Back. |
| Custom GLW grid | Identify which widget raises demand. | Reaching the edge and adding only one new item still allow the next batch. |
| M7 pattern from SDK | The `mdev pagination` shim generates supporting files; it is not a native Go DevKit command. | The page actually uses the generated code and view. Test Go separately. |

## State model

Keep a cursor, in-flight flag, terminal flag, set of seen IDs and request
generation **per open route or search**. Normalize and validate provider
results before appending any items.

1. Set page type, title, and loading state at route entry.
2. Start the initial request explicitly. For later batches, wait for
   demand and ensure no request is running.
3. Append unique rows but preserve the provider's end-of-list contract.
   An all-duplicate response is not necessarily the last page.
4. Advance the cursor only after success. On failure keep earlier rows
   and allow a meaningful retry.
5. On Back, a new query, or a changed filter, invalidate the old operation.
   A late reply must not append to the new page.

## Cache boundaries

- **HTTP cache:** suitable for cacheable, authorized GET responses. Verify
  the real options on your target; latency does not prove a cache hit.
  Do not turn 401 or 403 into a cached empty catalog.
- **Application cache:** key by account, query, filters, sort, and cursor
  as applicable. Bound age and size. Store data that can recreate a page
  instead of references to the old Page object.
- **Bookmarks and user state** are not cache. Do not clear them while
  evicting catalogs or images. Do not save tokens in diagnostics.

## Verification matrix

| Scenario | Expected result |
| --- | --- |
| First two batches | Correct order and cursor; no duplicate rows. |
| Two simultaneous signals | One request for a given cursor. |
| Just one new row | Later demand still works when a next cursor exists. |
| Last page | No repeated polling or endless spinner. |
| Second page fails | The first stays visible; retry uses the same cursor. |
| Back during request | A late response does not update a closed page. |
| Restart or account switch | No cross-account cache reuse; profile state survives. |

[Offline lab](plugin-lab.md) · [GLW Grid](../ui/widgets/grid.md) ·
[AI prompts](ai-assisted-development.md).
