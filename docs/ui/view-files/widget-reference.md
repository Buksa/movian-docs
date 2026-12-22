# GLW Widget Reference

The view-file widget names below are the primary names declared by GLW classes. `hbox`, `vbox`, and `zbox` are aliases of `container_x`, `container_y`, and `container_z`; they are not separate class entries. `fader` and `stencil` are compiled out in Movian 6 (`NUM_FADERS` and `NUM_STENCILERS` are 0 in `glw.h`).

## View-file widgets

| Class name | Purpose | Details |
|---|---|---|
| `array` | Arranges children in rows and columns. | [Grid layouts](../widgets/grid.md) |
| `bar` | Draws a filled bar with configurable colors. | [Elements reference](elements-reference.md) |
| `bloom` | Applies a glow effect to its child content. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `clip` | Clips the rendered area of its children. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `fader` | Applies edge fading and blur; disabled in Movian 6 because `NUM_FADERS` is 0. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `stencil` | Masks child rendering; disabled in Movian 6 because `NUM_STENCILERS` is 0. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `clist` | Navigable list with a configurable center position. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `container_x` | Lays out children horizontally. | [Container widgets](../widgets/container.md) |
| `container_y` | Lays out children vertically. | [Container widgets](../widgets/container.md) |
| `container_z` | Stacks children in the same area. | [Container widgets](../widgets/container.md) |
| `table` | Provides a table-oriented child layout. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `coverflow` | Displays navigable items in a 3D coverflow layout. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `cube` | Rotates its child across the faces of a cube. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `cursor` | Renders focus and hover cursor markers for child widgets. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `deck` | Selects one child view at a time, with optional transitions. | [Elements reference](elements-reference.md) |
| `detachable` | Supports detaching its child from the normal render tree. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `displacement` | Translates, scales, and rotates its child. | [Elements reference](elements-reference.md) |
| `dummy` | Invisible target that stores a render matrix when focusable or clickable. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `expander_x` | Expands or contracts its child horizontally. | [Elements reference](elements-reference.md) |
| `expander_y` | Expands or contracts its child vertically. | [Elements reference](elements-reference.md) |
| `flicker` | Alternates two rendered quads to produce a flicker pattern. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `freefloat` | Positions children independently of a linear layout. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `image` | Displays an image. | [Image widgets](../widgets/image.md) |
| `icon` | Displays an image using icon sizing behavior. | [Image widgets](../widgets/image.md) |
| `backdrop` | Draws an image behind its child. | [Image widgets](../widgets/image.md) |
| `frontdrop` | Draws an image in front of its child. | [Image widgets](../widgets/image.md) |
| `repeatedimage` | Tiles an image across its display area. | [Image widgets](../widgets/image.md) |
| `keyintercept` | Handles key events for its child subtree. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `layer` | Renders children with layer offsets for overlay ordering. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `list_y` | Provides a vertical scrolling list. | [List widgets](../widgets/list.md) |
| `list_x` | Provides a horizontal scrolling list. | [List widgets](../widgets/list.md) |
| `mirror` | Reflects its child downward. | [Elements reference](elements-reference.md) |
| `playfield` | Shows the selected child and animates the transition between children. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `popup` | Positions child content as a popup. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `quad` | Draws a colored rectangular surface. | [Elements reference](elements-reference.md#quad) |
| `border` | Draws a border-shaped surface. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `linebox` | Draws a wireframe around its bounds. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `resizer` | Gives its child its requested size, even when larger than the available area. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `rotator` | Continuously rotates its child. | [Elements reference](elements-reference.md) |
| `segway` | Slides its child in or out from the left or right. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `slider_x` | Provides a horizontal property-bound slider. | [Elements reference](elements-reference.md) |
| `slider_y` | Provides a vertical property-bound slider. | [Elements reference](elements-reference.md) |
| `slideshow` | Cycles through child slides using a time interval. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `label` | Displays text content. | [Text widgets](../widgets/text.md) |
| `text` | Displays bindable text content. | [Text widgets](../widgets/text.md) |
| `throbber3d` | Draws an animated 3D activity indicator. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `throbber` | Draws an animated activity indicator. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `throbbertri` | Draws an animated triangular activity indicator. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `underscan` | Adjusts child rendering to compensate for display overscan. | [Elements reference](elements-reference.md#additional-widget-class-names) |
| `video` | Displays video content. | [Elements reference](elements-reference.md) |
| `loader` | Loads another view file at runtime. | [Elements reference](elements-reference.md) |

## Internal GLW classes

These `gc_name` values are used internally and are not available as `widget()` types:

| Class name | Purpose | Details |
|---|---|---|
| `style` | Stores style attributes applied to widgets. | [Style properties](properties-reference.md#style-properties) |
| `view` | Wraps a loaded view file at its root. | [Widget registration](elements-reference.md#widget-discovery) |

Custom widget classes are compiled into the core; see [Custom widget development](../widgets/custom-widgets.md).
