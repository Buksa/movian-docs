# Skin changes versus plugin views

A plugin-specific view belongs with the plugin and can be tested by a
named session. A whole skin changes the host's page and item layouts and
has a larger compatibility surface. Choose the smaller change first.

Use the reviewed [C flat skin](https://github.com/Buksa/movian/tree/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat) or the
[target Go skins](https://github.com/czz/movian-go/tree/master/glwskins) for the
actual entry points and include structure. Don't copy system macros into
a plugin without checking their scope and dependencies. Test overlay,
Back, scaling, font fallback and focus if you modify the whole skin.

[Preview and debugging](../../guides/debugging-view-files.md).
