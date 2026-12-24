# GLW Rendering Pipeline

## Overview

The GLW rendering pipeline is a multi-stage process that transforms widget hierarchies into OpenGL draw calls. It handles geometry generation, effects processing and ordering of render jobs.

## Pipeline Architecture

```mermaid
graph TD
    A[Frame Start] --> B[Property Updates]
    B --> C[Layout Phase]
    C --> D[Render Phase]
    D --> E[Geometry Processing]
    E --> F[Effects Pipeline]
    F --> G[Job Submission]
    G --> H[Sorting]
    H --> I[OpenGL Rendering]
    I --> J[Frame Present]
    
    subgraph "Layout Phase"
        C1[Widget Traversal]
        C2[Size Calculation]
        C3[Position Update]
        C4[Matrix Generation]
        C5[Visibility Culling]
    end
    
    subgraph "Effects Pipeline"
        F1[Clipping Planes]
        F2[View Alpha and Clipping]
        F3[Blur Processing]
        F4[Stencil Masking]
    end
    
    subgraph "Backend Rendering"
        I1[Vertex Buffer Upload]
        I2[Texture Binding]
        I3[Shader Programs]
        I4[Draw Calls]
    end
```

## Frame Lifecycle

### Frame Preparation (`glw_prepare_frame`)

**Timing Management:**
```c
// excerpt, not the full function
void glw_prepare_frame(glw_root_t *gr, int flags) {
    // Update frame timing
    gr->gr_frame_start = arch_get_ts();
    gr->gr_time_usec = gr->gr_frame_start - gr->gr_ui_start;
    gr->gr_time_sec = gr->gr_time_usec / 1000000.0f;
    
    // Calculate framerate
    if(gr->gr_frames > 16) {
        int64_t d = gr->gr_frame_start - gr->gr_framerate_avg[gr->gr_frames & 0xf];
        double hz = 16000000.0 / d;
        gr->gr_framerate = hz;
    }
    gr->gr_framerate_avg[gr->gr_frames & 0xf] = gr->gr_frame_start;
    gr->gr_frames++;
}
```

**Property Processing:**

- Dispatch pending property events
- Update widget properties from data bindings
- Process dynamic view evaluations
- Handle delayed focus leave, per-frame widget callbacks, and finish loading view files

**Resource Management:**

- Update screen dimensions and aspect ratio
- Purge and auto-flush unused textures (loading and font rendering run in separate threads)
- Clean up destroyed widgets

### Layout Phase

The layout phase calculates widget positions and sizes through recursive traversal:

**Layout Context Propagation:**
```c
// excerpt from glw.c:441-486
void glw_layout0(glw_t *w, const glw_rctx_t *rc)
{
  glw_root_t *gr = w->glw_root;
  int mask = GLW_VIEW_EVAL_LAYOUT;
  if(likely(!rc->rc_invisible)) {
    LIST_REMOVE(w, glw_active_link);
    LIST_INSERT_HEAD(&gr->gr_active_list, w, glw_active_link);
    if(unlikely(!(w->glw_flags & GLW_ACTIVE))) {
      w->glw_flags |= GLW_ACTIVE;
      mask |= GLW_VIEW_EVAL_ACTIVE;
      glw_signal0(w, GLW_SIGNAL_ACTIVE, NULL);
    }
  }
  if(unlikely(rc->rc_preloaded != !!(w->glw_flags & GLW_PRELOADED))) {
    if(rc->rc_preloaded)
      w->glw_flags |= GLW_PRELOADED;
    else
      w->glw_flags &= ~GLW_PRELOADED;
    mask |= GLW_VIEW_EVAL_ACTIVE;
  }
  if(unlikely(w->glw_dynamic_eval & mask))
    glw_view_eval_layout(w, rc, mask);
  if(unlikely(w->glw_flags & GLW_HAVE_MARGINS)) {
    glw_rctx_t rc0 = *rc;
    glw_reposition(&rc0, w->glw_margin[0],
                   rc->rc_height - w->glw_margin[1],
                   rc->rc_width - w->glw_margin[2],
                   w->glw_margin[3]);
    if(rc0.rc_width < 1 || rc0.rc_height < 1)
      return;
    w->glw_class->gc_layout(w, &rc0);
  } else {
    w->glw_class->gc_layout(w, rc);
  }
}
```

**Size and Position Calculation:**

- Container widgets calculate child positions
- Constraint propagation (requested width, height, and weight)
- Alignment and spacing application
- Transformation matrix generation

**Visibility Culling:**

- Scrolling containers and decks skip children that are off screen or fully transparent

### Render Phase

The render phase generates geometry and submits render jobs:

**Render Context Processing:**
```c
// simplified: margin handling omitted
void glw_render0(glw_t *w, const glw_rctx_t *rc) {
    // Handle Z-offset for layering
    if(w->glw_zoffset) {
        glw_rctx_t rc0 = *rc;
        rc0.rc_zindex = w->glw_zoffset;
        w->glw_class->gc_render(w, &rc0);
    } else {
        w->glw_class->gc_render(w, rc);
    }
    
    // Debug wireframe rendering
    if(w->glw_flags2 & GLW2_DEBUG)
        glw_wirebox(w->glw_root, rc);
}
```

**Matrix Storage:**
```c
// ... cursor focus tracking omitted
void glw_store_matrix(glw_t *w, const glw_rctx_t *rc) {
    if(rc->rc_inhibit_matrix_store)
        return;
        
    if(w->glw_matrix == NULL)
        w->glw_matrix = malloc(sizeof(Mtx));
        
    *w->glw_matrix = rc->rc_mtx;
}
```

## Geometry Processing

### Vertex Format

GLW uses a standardized vertex format for all geometry:

```c
#define VERTEX_SIZE 12  // floats per vertex

// Vertex layout (48 bytes per vertex):
// Offset 0-2:   Position (x, y, z)
// Offset 3:     s (sharpness)
// Offset 4-7:   Color (r, g, b, a)
// Offset 8-9:   Primary texture coordinates (s, t)
// Offset 10-11: Secondary texture coordinates (s2, t2)
```

### Renderer System

**Renderer Initialization:**
```c
void glw_renderer_init_quad(glw_renderer_t *gr) {
    glw_renderer_init(gr, 4, 2, quadvertices);
}
```

`glw_renderer_init()` sets sharpness and color of every vertex to 1.

**Vertex Manipulation:**
```c
void glw_renderer_vtx_pos(glw_renderer_t *gr, int vertex, float x, float y, float z) {
    gr->gr_vertices[vertex * VERTEX_SIZE + 0] = x;
    gr->gr_vertices[vertex * VERTEX_SIZE + 1] = y;
    gr->gr_vertices[vertex * VERTEX_SIZE + 2] = z;
    gr->gr_dirty = 1;
}

void glw_renderer_vtx_st(glw_renderer_t *gr, int vertex, float s, float t) {
    gr->gr_vertices[vertex * VERTEX_SIZE + 8] = s;
    gr->gr_vertices[vertex * VERTEX_SIZE + 9] = t;
    gr->gr_dirty = 1;
}
```

## Effects Pipeline

### Software Clipping

GLW clips triangles in software against up to 6 clip planes:

**Clipping Plane Setup:**
```c
int glw_clip_enable(glw_root_t *gr, const glw_rctx_t *rc,
                    glw_clip_boundary_t how, float distance,
                    float alpha_out, float sharpness_out) {
    int i;
    Vec4 v4;
    for(i = 0; i < NUM_CLIPPLANES; i++)
        if(!(gr->gr_active_clippers & (1 << i)))
            break;
    if(i == NUM_CLIPPLANES)
        return -1;
    glw_vec4_copy(v4, glw_vec4_make(clip_planes[how][0], clip_planes[how][1],
                                    clip_planes[how][2], 1 - (distance * 2)));
    Mtx inv;
    if(!glw_mtx_invert(&inv, &rc->rc_mtx))
        return -1;
    glw_mtx_trans_mul_vec4(gr->gr_clip[i], &inv, v4);
    gr->gr_need_sw_clip = 1;
    gr->gr_active_clippers |= (1 << i);
    gr->gr_clip_alpha_out[i] = alpha_out;
    gr->gr_clip_sharpness_out[i] = sharpness_out;
    return i;
}
```

**Triangle Clipping Algorithm:**
```c
static void clipper(glw_root_t *gr, glw_renderer_cache_t *grc,
                   const Vec4 V1, const Vec4 V2, const Vec4 V3,
                   const Vec4 C1, const Vec4 C2, const Vec4 C3,
                   const Vec4 T1, const Vec4 T2, const Vec4 T3,
                   int plane) {
    // Skips inactive planes; after the last plane emit_triangle().
    // Each plane splits the triangle and recurses.
    // Test triangle vertices against clipping plane
    const float D1 = glw_vec34_dot(V1, grc->grc_clip[plane]);
    const float D2 = glw_vec34_dot(V2, grc->grc_clip[plane]);
    const float D3 = glw_vec34_dot(V3, grc->grc_clip[plane]);
    
    // Generates new triangles for partially clipped geometry
    // Handles all 8 possible clipping cases
}
```


### Fade Effects

The renderer has a C fader path, but `NUM_FADERS` is `0` in `src/ui/glw/glw.h`. Consequently, `widget(fader, ...)` fails with “No such widget: fader”, while `mdev check views` still reports the file as OK.

#### Fades that work

The rows come from a plugin:

```javascript
var prop = require('movian/prop');
for (var i = 0; i < 9; i++) {
    var row = prop.createRoot();
    row.title = 'Row ' + i;
    prop.setParent(row, prop.global.docsdemo.rows);
}
```

Alpha can follow a row's distance from the focused row:

```view
widget(list_y, {
  $view.focused = focusedIndex();
  cloner($core.docsdemo.rows, container_z, {
    height: 44;
    focusable: true;
    alpha: iir(clamp(1 - 0.22 * abs(cloneIndex() - $view.focused), 0.05, 1), 4);
    widget(label, { caption: $self.title; });
  });
});
```

Nested `clip` widgets with `alphaOutside` create stepped alpha, not a smooth fade:

```view
widget(clip, { bottom: 0.15; alphaOutside: 0.45;
  widget(clip, { bottom: 0.30; alphaOutside: 0.55;
    widget(clip, { bottom: 0.45; alphaOutside: 0.7;
      widget(quad, { color: [0.9, 0.5, 0.2]; });
    });
  });
});
```

An image can fade at its edges:

```view
widget(image, { source: "skin://test.png"; alphaEdges: 15; });  // test.png: any PNG you add to your skin
```

Despite its name, `blurOutside` does not apply blur: it sets the clip's alpha-outside value to `1 - blurOutside` (clamped to 0..1).

### Tessellation and Caching

**Geometry Tessellation:**
```c
// pseudocode, simplified from glw_renderer_tesselate()
static void glw_renderer_tesselate(glw_renderer_t *gr, glw_root_t *root,
                                  const glw_rctx_t *rc, glw_renderer_cache_t *grc) {
    root->gr_vtmp_cur = 0;
    
    // Copy transformation and effect state
    grc->grc_mtx = rc->rc_mtx;
    grc->grc_active_clippers = root->gr_active_clippers;
    
    // Process each triangle through effects pipeline
    for(int i = 0; i < gr->gr_num_triangles; i++) {
        int v1 = gr->gr_indices[i * 3 + 0];
        int v2 = gr->gr_indices[i * 3 + 1];
        int v3 = gr->gr_indices[i * 3 + 2];
        
        // Transform vertices to eye space
        Vec4 V1, V2, V3;
        glw_pmtx_mul_vec4_i(V1, &pmtx, glw_vec4_get(a + v1*VERTEX_SIZE));
        glw_pmtx_mul_vec4_i(V2, &pmtx, glw_vec4_get(a + v2*VERTEX_SIZE));
        glw_pmtx_mul_vec4_i(V3, &pmtx, glw_vec4_get(a + v3*VERTEX_SIZE));
        
        // Process through effects pipeline
        clipper(root, grc, V1, V2, V3, C1, C2, C3, T1, T2, T3, 0);
    }
}
```

**Cache Management:**
```c
static glw_renderer_cache_t *glw_renderer_get_cache(glw_root_t *root, glw_renderer_t *gr) {
    // Slot 0 on a new frame; next slot when drawn again in the same frame
    if((root->gr_frames & 0xff) != gr->gr_framecmp) {
        gr->gr_cacheptr = 0;
        gr->gr_framecmp = root->gr_frames & 0xff;
    } else {
        gr->gr_cacheptr = (gr->gr_cacheptr + 1) & (GLW_RENDERER_CACHES - 1);
    }
    
    int idx = gr->gr_cacheptr;
    if(gr->gr_cache[idx] == NULL)
        gr->gr_cache[idx] = calloc(1, sizeof(glw_renderer_cache_t));
        
    return gr->gr_cache[idx];
}
```

## Render Job System

### Job Submission

**Render Job Structure:**
```c
typedef struct glw_render_job {
    Mtx m;
    const struct glw_backend_texture *t0;
    const struct glw_backend_texture *t1;
    struct glw_program_args *gpa;
    struct glw_rgb rgb_mul;
    struct glw_rgb rgb_off;
    float alpha;
    float blur;
    int vertex_offset;
    int index_offset;
    int16_t num_vertices;
    int16_t num_indices;
    int16_t width;
    int16_t height;
    int16_t primitive_type;
    char blendmode;
    char flags;
    char eyespace : 1;
    char frontface : 1; // Winding direction, not face culling
    char opaque;
} glw_render_job_t;
```

**Job Creation:**
```c
static void add_job(glw_root_t *gr, const Mtx *m,
                   const glw_backend_texture_t *t0, const glw_backend_texture_t *t1,
                   const glw_rgb_t *rgb_mul, const glw_rgb_t *rgb_off,
                   float alpha, float blur,
                   const float *vertices, int num_vertices,
                   const uint16_t *indices, int num_indices,
                   int flags, glw_program_args_t *gpa,
                   const glw_rctx_t *rc, int16_t primitive_type, int zoffset) {
    
    // Render order is grown too and its job pointers are fixed up.
    if(gr->gr_num_render_jobs >= gr->gr_render_jobs_capacity) {
        gr->gr_render_jobs_capacity = 100 + gr->gr_render_jobs_capacity * 2;
        gr->gr_render_jobs = realloc(gr->gr_render_jobs, 
                                   sizeof(glw_render_job_t) * gr->gr_render_jobs_capacity);
    }
    
    // Copy vertex and index data to buffers
    // Set up render job parameters
    // Add to render queue
}
```

### Sorting

**Z-Order Sorting:**

```c
static int render_order_cmp(const void *A, const void *B) {
    const glw_render_order_t *a = A;
    const glw_render_order_t *b = B;
    
    // Primary sort: z-index, ascending (lower is drawn first, higher ends up on top)
    if(a->zindex != b->zindex)
        return a->zindex - b->zindex;
        
    // Secondary sort: Texture (minimize state changes)
    const glw_render_job_t *aj = a->job;
    const glw_render_job_t *bj = b->job;
    
    if(aj->t0 < bj->t0) return -1;
    if(aj->t0 > bj->t0) return 1;
    
    return 0;
}

void glw_renderer_render(glw_root_t *gr) {
    // Sort render jobs for optimal rendering
    qsort(gr->gr_render_order, gr->gr_num_render_jobs,
          sizeof(glw_render_order_t), render_order_cmp);
          
    // Execute backend rendering
    gr->gr_be_render_unlocked(gr);
}
```

## Performance Optimizations

### Dirty Tracking

- **Geometry Dirty Flag** - Only re-tessellate when geometry changes
- **Matrix Comparison** - Cache tessellated geometry per transformation
- **Effect State Tracking** - Invalidate cache when clipping/fading changes

### Memory Management

- **Vertex Buffer Pooling** - Reuse large vertex buffers across frames
- **Cache Rotation** - Two cache slots so a renderer drawn twice in one frame does not overwrite itself
- **Temporary Buffer Growth** - Exponential growth to minimize allocations

### Culling and Optimization

- **Viewport / alpha culling** - Some containers (list, array, deck) skip off-screen or fully transparent children
- **Z-ordering** - Jobs are drawn in ascending z-index order; a stencil test is used when a stencil buffer is available
- **Texture ordering** - Jobs with the same z-index are sorted by texture

## Backend Integration

### OpenGL Backend

The rendering pipeline abstracts OpenGL operations through a backend interface:

```c
// Backend function pointers in glw_root_t
void (*gr_be_render_unlocked)(glw_root_t *gr);
pixmap_t *(*gr_br_read_pixels)(glw_root_t *gr);
```

**Vertex Buffer Management:**

- Dynamic vertex/index buffer allocation
- One vertex buffer object, re-uploaded every rendered frame

**Shader Program Management:**

- Program selection based on render job flags
- Uniform parameter binding
- Texture unit management

**State Management:**

- Blend mode switching
- Stencil test configuration (z-index)
- Face culling setup

This rendering pipeline provides the foundation for GLW's smooth, efficient UI rendering while maintaining flexibility for complex effects and animations.