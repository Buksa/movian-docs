# Redirect or open a page

Use a directory item for ordinary user navigation. Use `page.redirect(url)`
in the route that resolves a known URL to another one. In the reviewed C
wrapper redirect tears down the page's node subscription and chooses a
sync or async backend operation. Return from the handler after redirecting;
don't append to the old page too.

Do not substitute an arbitrary global `openURL` helper; APIs with that
name, such as the item-hook navigation helper, have a different caller
and context. Test Back, repeated activation and redirect loops.

[Page wrapper](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js) · [Item hook](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/itemhook.js).
