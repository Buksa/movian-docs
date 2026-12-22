# Global changes have many callers

The flat [universe](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/glwskins/flat/universe.view#L1-L22) sets a default font and handles events. A single clipped title is not a reason to change the global font. First isolate the label.

[Continue: text](../widgets/text.md)
