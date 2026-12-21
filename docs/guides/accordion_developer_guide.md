# Expandable catalog sections

Consider a normal nested directory first: choose a category to see its
rows, then use Back. It needs less custom focus handling. If you want
sections that expand in place, store expansion in the model and keep the
section header focusable while its children are hidden.

## Model and focus

- Give every section a stable ID, a title, an expansion flag, and its rows.
- A section can be a passive item that a custom GLW cloner reads. Check
  the meaning of `$self` in that specific cloner rather than borrowing
  expressions from the page's scope.
- Decide where focus should move if the user collapses a section while
  one of its children is focused. If data comes in asynchronously, a late
  response must not reopen a section the user closed.

Use three test sections: an empty one, one with a long title, and one with
several rows. Check Open/Back, both ends of the list, collapse with focus
inside, reopening, and a changed row count. Start with [list widgets](../ui/widgets/list.md)
and [GLW preview](debugging-view-files.md), then repeat using the target TV
and remote.
