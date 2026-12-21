# GLW View Attributes Reference

## Overview

These names are registered by the reviewed C Movian 6 revision
`08cbfc5`. The implementation handler is useful for locating accepted
forms in source. Registration alone does not guarantee that each widget
implements an attribute. Some classes also expose additional names via
unresolved-attribute handlers, so this table is not a claim about
all widget-specific parameters or another fork.

## Common cases

| Need | Use and verify |
| --- | --- |
| Constrain size | `width`, `height` and `weight`; check how the parent allocates space. |
| Separate children | `spacing` for a linear container; `Xspacing` and `Yspacing` for the stock array grid. Names are case-sensitive. |
| Shape a grid | `childTilesX` and `childTilesY` in the stock C grid, not `columns` or `rows`. |
| Label | `caption`, `sizeScale` and `maxlines`; test long text with the actual font. |
| Image and backdrop | `source`, and where implemented `cornerRadius`, `alphaEdges`, and corner flags. Use transparent test images and a contrasting background to see clipping. |
| Pass models into loaders | `args`, `self`, `itemModel`, `parentModel`; where a property reference is expected do not pass only the resolved scalar. |
| Geometry | `margin`, `padding`, and `border` are handler-specific vectors. Use the target's stock example before changing individual edges; do not assume CSS order. |
| Visibility | `alpha` and supported hide/focus flags are different concerns. Test focus separately from appearance. |

The following extraction lists registered attribute/token-handler pairs
from `src/ui/glw/glw_view_attrib.c`. For unit and range questions inspect
the handler and class. For example, `cornerRadius` is in the C registry
but that says nothing about its implementation in a Go or M7 renderer.

## Registered C attributes

| Attribute | Source handler |
| --- | --- |
| `additive` | `mod_flag` |
| `align` | `set_align` |
| `alpha` | `set_float` |
| `alphaEdges` | `set_number` |
| `alphaFallOff` | `set_number` |
| `alphaSelf` | `set_number` |
| `alt` | `set_alt` |
| `alwaysGrabKnob` | `mod_flag` |
| `angle` | `set_number` |
| `args` | `set_args` |
| `aspect` | `set_number` |
| `aspectConstraint` | `mod_flag` |
| `audioVolume` | `set_number` |
| `autofade` | `mod_flag` |
| `autoFocusLimit` | `mod_flag` |
| `autohide` | `mod_flag` |
| `autoRefocusable` | `mod_flag` |
| `bevelBottom` | `mod_flag` |
| `bevelLeft` | `mod_flag` |
| `bevelRight` | `mod_flag` |
| `bevelTop` | `mod_flag` |
| `bgalpha` | `set_number` |
| `bgcolor` | `set_float3` |
| `blend` | `GLW_TRANS_BLEND` |
| `blur` | `set_float` |
| `blurFallOff` | `set_number` |
| `bold` | `mod_flag` |
| `border` | `set_int16_4` |
| `borderOnly` | `mod_flag` |
| `bottom` | `LAYOUT_ALIGN_BOTTOM` |
| `bottomLeft` | `LAYOUT_ALIGN_BOTTOM_LEFT` |
| `bottomRight` | `LAYOUT_ALIGN_BOTTOM_RIGHT` |
| `caption` | `set_caption` |
| `center` | `LAYOUT_ALIGN_CENTER` |
| `center` | `set_number` |
| `childAspect` | `set_number` |
| `childScale` | `set_number` |
| `childTilesX` | `set_number` |
| `childTilesY` | `set_number` |
| `clickable` | `mod_flag` |
| `color` | `set_float3` |
| `color1` | `set_float3` |
| `color2` | `set_float3` |
| `cornerBottomLeft` | `mod_flag` |
| `cornerBottomRight` | `mod_flag` |
| `cornerRadius` | `set_number` |
| `cornerTopLeft` | `mod_flag` |
| `cornerTopRight` | `mod_flag` |
| `cursor` | `mod_flag` |
| `debug` | `mod_flag` |
| `description` | `set_rstring` |
| `dirRequest` | `mod_flag` |
| `divider` | `set_int` |
| `effect` | `set_transition_effect` |
| `ellipsize` | `mod_flag` |
| `enabled` | `mod_flag` |
| `expansion` | `set_number` |
| `expediteSubscriptions` | `mod_flag` |
| `fhpSpill` | `mod_flag` |
| `fileRequest` | `mod_flag` |
| `fill` | `set_number` |
| `filterConstraintWeight` | `mod_flag` |
| `filterConstraintX` | `mod_flag` |
| `filterConstraintY` | `mod_flag` |
| `fixedSize` | `mod_flag` |
| `flipHorizontal` | `GLW_TRANS_FLIP_HORIZONTAL` |
| `flipVertical` | `GLW_TRANS_FLIP_VERTICAL` |
| `focusable` | `set_float` |
| `focusOnClick` | `mod_flag` |
| `font` | `set_font` |
| `fragmentShader` | `set_fs` |
| `height` | `set_int` |
| `hidden` | `mod_hidden` |
| `homogenous` | `mod_flag` |
| `how` | `set_rstring` |
| `id` | `set_rstring` |
| `italic` | `mod_flag` |
| `itemModel` | `set_propref` |
| `justified` | `LAYOUT_ALIGN_JUSTIFIED` |
| `left` | `LAYOUT_ALIGN_LEFT` |
| `leftBorder` | `mod_flag` |
| `margin` | `set_margin` |
| `max` | `set_number` |
| `maxlines` | `set_number` |
| `maxWidth` | `set_number` |
| `min` | `set_number` |
| `navFocusable` | `mod_flag` |
| `navPositional` | `mod_flag` |
| `navWrap` | `mod_flag` |
| `noAudio` | `mod_flag` |
| `noInitialTransform` | `mod_flag` |
| `or_flags2` | `or_flags2_fn` |
| `or_img_flags` | `or_img_flags_fn` |
| `or_txt_flags` | `or_txt_flags_fn` |
| `oskPassword` | `mod_flag` |
| `outline` | `mod_flag` |
| `padding` | `set_int16_4` |
| `parentModel` | `set_propref` |
| `parentUrl` | `set_rstring` |
| `password` | `mod_flag` |
| `permanentCursor` | `mod_flag` |
| `plane` | `set_float4` |
| `primary` | `mod_flag` |
| `priority` | `set_number` |
| `right` | `LAYOUT_ALIGN_RIGHT` |
| `rightBorder` | `mod_flag` |
| `rotation` | `set_float4` |
| `saturation` | `set_number` |
| `scaling` | `set_float3` |
| `selectOnFocus` | `mod_flag` |
| `selectOnHover` | `mod_flag` |
| `self` | `set_propref` |
| `shadow` | `mod_flag` |
| `size` | `set_number` |
| `sizeScale` | `set_number` |
| `slideHorizontal` | `GLW_TRANS_SLIDE_HORIZONTAL` |
| `slideVertical` | `GLW_TRANS_SLIDE_VERTICAL` |
| `source` | `set_source` |
| `spacing` | `set_number` |
| `step` | `set_number` |
| `style` | `set_style` |
| `tentative` | `set_propref` |
| `time` | `set_number` |
| `top` | `LAYOUT_ALIGN_TOP` |
| `topLeft` | `LAYOUT_ALIGN_TOP_LEFT` |
| `topRight` | `LAYOUT_ALIGN_TOP_RIGHT` |
| `transitionTime` | `set_number` |
| `translation` | `set_float3` |
| `value` | `set_number` |
| `weight` | `set_float` |
| `width` | `set_int` |
| `Xspacing` | `set_number` |
| `Yspacing` | `set_number` |
| `zoffset` | `set_int` |

Use [elements](elements-reference.md) to choose a widget and
[view debugging](../../guides/debugging-view-files.md) to check the result.
