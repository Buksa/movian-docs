# User Interface System

GLW binds Movian's property tree to on-screen widgets. Start with a
plugin view when the layout belongs to one plugin. A full skin changes
the host's navigation, controls, and overlays, and is a separate project.

| Goal | Read here |
| --- | --- |
| Write or fix a `.view` | [Syntax](view-files/syntax-reference.md), [property scopes](view-files/properties-reference.md), and [preprocessor](view-files/preprocessor.md). |
| Choose a real widget and attribute | [C registration catalogue](view-files/elements-reference.md) and [attribute handlers](view-files/attributes-reference.md). |
| Build a horizontal row or grid | [Lists](widgets/list.md) or [grid and coverflow](widgets/grid.md). |
| Reproduce a layout result | [DevKit check and preview](../guides/devkit.md) and [plugin lab](../guides/plugin-lab.md). |
| Work on a whole skin | [Skin structure](theming/skin-structure.md) and [rendering architecture](rendering-pipeline.md). |

For a first check use a local JSON fixture with one title. Add a missing
poster, very long text and a focus transition before using a large
catalog. C source and parser results establish the supported syntax at a
particular revision. Use a real render and interaction on each target
to check focus, scaling, and clipping; an SVG frame does not establish
that underlying artwork is rounded, and a correct screenshot says
nothing about pagination or Back.
