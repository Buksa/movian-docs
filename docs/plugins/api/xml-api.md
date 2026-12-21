# Parse XML

On the reviewed C core, `movian/xml` exports `parse(str)` and
`htsmsg(x)`. This is not browser `DOMParser`. Read the wrapper's
object traversal and name handling before assuming a shape. In feed
fixtures include optional/missing fields, malformed data and repeated
elements; return a readable error rather than a partly populated page.

[XML wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/xml.js) · [C declarations](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/generated/movian-api.d.ts).
