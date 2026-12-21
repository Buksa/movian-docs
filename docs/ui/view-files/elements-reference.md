# GLW View Elements Reference

## Overview

Widget classes are registered in runtime code. A skin macro such as
`PageHeader()` is not a widget class, and `cloner()` is a construct
that creates children of a specified class. Never translate a browser
tag or XML sketch into a class name by guessing.

## Widget Classification

- Layout: choose `container_x`, `container_y`, or `container_z` to
  compose children. The Z container stacks them; it is not a 3D grid.
- Scrollable collection: use `list_x` or `list_y`; for a tile layout
  inspect [array grids](../widgets/grid.md). For a cover strip start with
  `coverflow`.
- Data-driven rendering: use `cloner(model, class, { ... });` to bind
  children and a `loader` when an item actually uses another file.
- Art and text: start with `image`, `backdrop`, `icon`, or `label`.
  `slider_x` and `slider_y` are actual names, not a generic `slider`.
- Input: use existing skin event patterns. There is no generally
  registered C `button`, `text_input` or `grid` class in this snapshot.

For a route-scoped view, verify the model and first render before
adding complex focus transitions. For another runtime use its
actual implementation rather than copying an attribute whitelist.

## Registered C names

This is a source inventory from C Movian 6 `08cbfc5`. The middle column
is the file under `src/ui/glw/`. “Yes” in the Go column means a class
with that name was found in source at `fac8b24`, not that runtime
behavior was tested. A dash means this extraction did not find that
name in the Go primary-name declarations, not proof of absence.

| C class or alias | C implementation | Go name found |
| --- | --- | --- |
| `array` | `glw_array.c` | Yes |
| `backdrop` | `glw_image.c` | Yes |
| `bar` | `glw_bar.c` | Yes |
| `bloom` | `glw_bloom.c` | Yes |
| `border` | `glw_primitives.c` | Yes |
| `clip` | `glw_clip.c` | Yes |
| `clist` | `glw_clist.c` | Yes |
| `container_x` | `glw_container.c` | Yes |
| `container_y` | `glw_container.c` | Yes |
| `container_z` | `glw_container.c` | Yes |
| `coverflow` | `glw_coverflow.c` | Yes |
| `cube` | `glw_cube.c` | Yes |
| `cursor` | `glw_cursor.c` | Yes |
| `deck` | `glw_deck.c` | Yes |
| `detachable` | `glw_detachable.c` | Yes |
| `displacement` | `glw_displacement.c` | Yes |
| `dummy` | `glw_dummy.c` | Yes |
| `expander_x` | `glw_expander.c` | Yes |
| `expander_y` | `glw_expander.c` | Yes |
| `fader` | `glw_clip.c` | — |
| `flicker` | `glw_flicker.c` | Yes |
| `freefloat` | `glw_freefloat.c` | Yes |
| `frontdrop` | `glw_image.c` | Yes |
| `hbox` | `glw_container.c` | — |
| `icon` | `glw_image.c` | Yes |
| `image` | `glw_image.c` | Yes |
| `keyintercept` | `glw_keyintercept.c` | Yes |
| `label` | `glw_text_bitmap.c` | Yes |
| `layer` | `glw_layer.c` | Yes |
| `linebox` | `glw_primitives.c` | Yes |
| `list_x` | `glw_list.c` | Yes |
| `list_y` | `glw_list.c` | Yes |
| `loader` | `glw_view_loader.c` | Yes |
| `mirror` | `glw_mirror.c` | Yes |
| `playfield` | `glw_playfield.c` | Yes |
| `popup` | `glw_popup.c` | Yes |
| `quad` | `glw_primitives.c` | Yes |
| `repeatedimage` | `glw_image.c` | Yes |
| `resizer` | `glw_resizer.c` | Yes |
| `rotator` | `glw_rotator.c` | Yes |
| `segway` | `glw_segway.c` | Yes |
| `slider_x` | `glw_slider.c` | Yes |
| `slider_y` | `glw_slider.c` | Yes |
| `slideshow` | `glw_slideshow.c` | Yes |
| `stencil` | `glw_clip.c` | — |
| `style` | `glw_style.c` | Yes |
| `table` | `glw_container.c` | Yes |
| `text` | `glw_text_bitmap.c` | Yes |
| `throbber` | `glw_throbber.c` | Yes |
| `throbber3d` | `glw_throbber.c` | Yes |
| `throbbertri` | `glw_throbber.c` | Yes |
| `underscan` | `glw_underscan.c` | Yes |
| `vbox` | `glw_container.c` | — |
| `video` | `glw_video_common.c` | Yes |
| `view` | `glw_view.c` | Yes |
| `zbox` | `glw_container.c` | — |

See the [attribute catalogue](attributes-reference.md) and
[view syntax](syntax-reference.md).
