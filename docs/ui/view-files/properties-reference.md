# Which object is self?

The [scope table](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw/glw_scope.c#L54-L61) includes `self`, `parent`, `view`, `args`, `clone` and `core`. Do not assume `$page` is provided. In a cloner check the row title separately from the page title.

[Continue: list](../widgets/list.md)
