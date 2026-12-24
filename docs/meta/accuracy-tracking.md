# Accuracy of these pages

- A page that states a source commit was checked by reading that source. That is not a live test.
- Where a claim was tried on a running player, the page names the build.
- `make test` checks the MkDocs build, internal links, lists, the two languages and the offline plugin fixtures. It does not check facts about Movian.
- Found an error? [Open an issue](https://github.com/Buksa/movian-docs/issues) with the page, the sentence and the source line.

## Before publishing

- [ ] `make test` passes.
- [ ] Every API name, option and path you added was found in the source of the commit the page names.
- [ ] Examples are ES5 and include their `require()` lines.
- [ ] View examples pass `mdev check views` (parsing only).
