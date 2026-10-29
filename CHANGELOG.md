# Changelog

All notable changes to this project will be documented here.

## [1.1.0] — 2026-10-29

- Builds against `visquill-gdk` 1.1.0 from npm (was 1.0.2)
- New demos for the `Grids` API of `visquill-gdk` 1.1: `geometry/grids-01-cells`, `geometry/grids-02-snap`, `geometry/grids-03-fit`, `geometry/grids-04-map`, `plots/waffle-01-basics`, `plots/heatmap-01-binning`, `plots/heatmap-02-fisheye`, `plots/marimekko-01-basics`, `plots/timeline-01-compressed` (they need GDK 1.1)
- New demos for the 1.1 animation API: `animations/11-trace` (`Animate.shape.trace`), `animations/12-pin-along` (`Animate.pin.along`), `animations/13-line-reveal` (both together, made-up sample data), `animations/14-stagger` (`Animate.shape.morphAll` with `stagger`), `animations/15-await-sequence` (`RvgAnimation`: `done`, `cancel`), `animations/16-follow-all` (`Animate.point.followAll`), `animations/17-box-layouts` (`Animate.shape.morphAll` on free-standing boxes), `animations/18-pendulum-wave` (`Animate.progress.repeat`) (they need GDK 1.1)
- New category **Labels** for the label API of `visquill-gdk` 1.1 (`RvgLabelOptions`): `labels/labels-01-anchored` (`labelAt` on a pin: `anchor`, `offset`, `flip`, `oriented`), `labels/labels-02-along-polyline` (`labelAlongPolyline`: `anchor`, `offset`, `flip`), `labels/labels-03-along-circle-and-arc` (`labelAlongArc`, `labelAlongCircle`, `Points.angleAround`), `labels/labels-04-along-polygon` (`labelAlongPolygon` with `side`) (they need GDK 1.1)
- New category **Separate** for `Separate` of `visquill-gdk` 1.1: `separate/separate-01-peak-labels` (`Separate.boxesAlongAxis`: diagonal peak labels on a generated terrain profile), `separate/separate-02-beeswarm` (`Separate.circlesAlongAxis` along a tiltable axis), `separate/separate-03-make-room` (a dragged disc as an obstacle), `separate/separate-04-shrink-to-fit` (`min`/`max` and `shrink`), `separate/separate-05-categories` (five groups switched on and off, animated with `Animate.shape.morphAll`), `separate/separate-06-sized-beeswarm` (circles of different sizes, placement order, drag a circle), `separate/separate-07-vertical-beeswarm` (blobs rising and sinking, `weights`, `Animate.shape.followAll`), `separate/separate-08-make-room-2d` (`Separate.circles` in 2-D: bubbles make room for a dragged disc, from the last layout or fresh, visuals follow with `Animate.shape.followAll`), `separate/separate-09-dorling` (a Dorling cartogram on a generated map, populations animated over the years), `separate/separate-10-within-frame` (bubbles kept inside a box, circle or triangle with `within`), `separate/separate-11-pinned` (click a bubble to pin it with weight `Infinity`, the others make room), `separate/separate-12-donut-labels` (donut chart with labels in two columns, `Separate.boxesAlongAxis` on/off), `separate/separate-13-demers` (a Demers cartogram with `Separate.boxes`, populations animated over the years), `separate/separate-14-drag-through` (drag a bubble into another cluster: it passes the others, `previous` + `weights`), `separate/separate-15-lava-lamp-2d` (blobs rise and sink with 2-D `Separate.circles`, homes kept in a band around the axis); 02, 03 and 05 switch between the `previous` modes order, sides and fresh (needs GDK 1.1)
- New category **Pack** for `Pack` of `visquill-gdk` 1.1: `pack/pack-01-bubbles` (`Pack.circlesAround` with an outline from `Circles.enclosing`, order size or given), `pack/pack-02-groups` (clusters per department with `groups`), `pack/pack-03-zoom` (click a department to zoom in with `Fits.circleInBox`), `pack/pack-04-growing` (bubbles added one after another around the first), `pack/pack-05-in-circle` (`Pack.circlesInCircle` with a resize handle), `pack/pack-06-necklace-map` (a necklace map with `Pack.circlesAlongPolygon` around a generated archipelago: ring or hull, morphing between them, populations animated over the years, `previous` keeps the order), `pack/pack-07-necklace-coast` (`Pack.circlesAlongPolyline` on a line out at sea with three handles; the circles follow their places along the line), `pack/pack-08-necklace-arc` (`Pack.circlesAlongCircle` or `Pack.circlesAlongArc` with draggable ends from `Arcs.arcFromPoints`; the circles follow their places along the circle line) (needs GDK 1.1)
- New category **Declutter** for `Declutter` of `visquill-gdk` 1.1: `declutter/declutter-01-timeline` (made-up town history on a timeline that zooms horizontally, diagonal labels shown by `Declutter.boxesAlongAxis`, important events first), `declutter/declutter-02-city-labels` (places of Europe from Natural Earth in a zoomable projection, labels shown by `Declutter.boxes`, larger places first), `declutter/declutter-03-bubbles` (600 made-up towns as bubbles, `Declutter.circles`, larger towns first, declutter on/off), `declutter/declutter-04-lollipops` (400 made-up events as lollipops on a timeline that zooms horizontally, `Declutter.circlesAlongAxis` against `Declutter.circles` with `zoom: "x"`, declutter along x / zoom x / off), `declutter/declutter-05-scatter-zoom` (400 made-up readings as a scatter plot that zooms horizontally, `Declutter.circles` with `zoom: "x"` against `Declutter.circlesAlongAxis`) (needs GDK 1.1)
- New category **Masks** for the mask polygons of `visquill-gdk` 1.1: `masks/masks-01-basics` (white, black and grey regions added step by step with `mask.polygon`, `mask.circle`, `mask.box` and `clear`), `masks/masks-02-polygon-lens` (a coloured layer shown only inside a polygon on five draggable corners), `masks/masks-03-above-threshold` (an area chart highlighted above a draggable line, masked by the polygon above it) (needs GDK 1.1)
- New demo `geometry/simplify-01-long-line` for `Simplify` of `visquill-gdk` 1.1: a generated elevation profile simplified with `lttb`, `minMax`, `douglasPeucker` and `envelope`, drawn with `Polylines.pick` (needs GDK 1.1)
- New demo `geometry/polylines-10-beside`: lanes along a road drawn with `Polylines.parallel`, cars placed with `Polylines.pointBeside`, a dragged car read back with `Polylines.besideCoordinates` and snapped to a lane (needs GDK 1.1)
- New demo `plots/curves-06-along-polygon`: wave heights around a made-up island with `Curves.alongPolygonAtRatios` / `filledAlongPolygonAtRatios`, outside or inside chosen with `Polygons.isClockwise` (needs GDK 1.1)
- `geometry/polylines-08-windowing`: `Polylines.clipToBox` instead of hand-written clipping; every part of the line inside the window is highlighted, not one stretch from the first entry to the last exit (needs GDK 1.1)
- `geometry/polylines-09-convex-hull`: `Offsets.besideRoute` instead of hull, offset, anchors and slice; buttons for the left or right side of the route (needs GDK 1.1)
- `plots/curves-05-along-baseline`: `Offsets.besideRoute` and `Curves.alongPolylineAtRatios` / `filledAlongPolylineAtRatios` instead of hand-made baseline and pins; the curve no longer reaches past the visible stretch, smoother data, buttons for the left or right side (needs GDK 1.1)
- `maps/05-route-chart`: the same GDK calls as `plots/curves-05-along-baseline` (`clipToBox`, `besideRoute`, `Curves.…AtRatios`); the helper `utils/geometry.ts` is removed (needs GDK 1.1)
- `animations/09-card-deals`: one `Animate.pin.easedAll` with `stagger` instead of timers (a click during a deal no longer leaves cards behind), outer cards are collected first as described, the button switches between Deal and Collect (needs GDK 1.1)
- `plots/curves-02-along-circle`: README in the standard format, the chart is centred, the handle stays on the circle with `Circles.closestPoint` and `Points.angleAround`; the fill closes the ring (fixed in GDK 1.1) (needs GDK 1.1)
- The concept demos no longer use the blueprints: `animations/01-easing` is rewritten (eight easing functions side by side, dots moving back and forth), `animations/06-text`, `animations/07-radar-charts`, `animations/09-card-deals` and `lenses/01-03` draw their buttons with the GDK, `lenses/02-single-data-type` and `lenses/03-two-data-types` build their bars with `Attach` instead of `Plots.labeledHedgeHogBars`
- No demo sets `handles.defaultZIndex` any more: in GDK 1.1 handles are drawn above the visuals by default; `basics/02-shapes-and-styles`, `reactions/reactions-02-distances` and the blueprints `controls/buttons` and `decoration/labels` use the label calls with `RvgLabelOptions` instead of the deprecated positional ones (needs GDK 1.1)

## [1.0.2] — 2026-10-09

- Builds against `visquill-gdk` 1.0.2 from npm
- MapLibre GL 6 (was 5); the map adapter sets the worker URL that MapLibre 6 needs under Vite
- Demos use GDK functions where they had hand-written geometry, and many bugs in demos and blueprints are fixed (controls lost on resize, wrong data and comments, missing styles)
- All READMEs rewritten in a shorter format (rules in `CONTRIBUTING.md`); `plots/curves-02-along-circle` follows once a GDK bug is fixed
- Explorer: demos share one copy of the GDK, MapLibre and the blueprints (build 171 MB → 7.3 MB), deep links to single demos, scrolling code blocks
- Blueprints: `Decoration.labelsAlongPolyline` applies `distance` and takes `autoFlip`; `createSnapGroup` rejects a lens that is already in another snap group

## [1.0.1] — 2026-09-06

- Migrated to `visquill-gdk` 1.0.1

## [1.0.0] — 2026-06-10

### Concepts

- Added 64 new demos across Basics, Reactions, Animations, Geometry, Plots, Lenses, and Viewports categories: see the explorer for the full list

### GDK

- Migrated to `visquill-gdk` 1.0.0

### Explorer

- Added link to GitHub repository
- Demos are now grouped by category and sub-group in the sidebar

## [1.0.0-alpha.2] — 2026-04-17

### Concepts

**New animation demos:**
- `03-planets` — point animation using `Animate.moveTo` and `Animate.followPoint`; a courier token hops between draggable planets with a ghost trail showing the lag between eased and exponential interpolation
- `04-waveform` — one-shot shape morph using `Animate.morph`; a polyline cycles through flat, sine, square, and sawtooth waveforms with easing matched to each shape's character
- `05-breathing` — looping shape morph using `Animate.sequenceShape`; a polygon breathes between a relaxed near-circle and a sharp star with no state machine needed
- `07-radar-charts` — stacked radar charts as draggable nodes; three charts share a reactive data binding and animate geometry transitions with `Animate.eased`

**New maps category:**
- `01-basics` — combining a VisQuill SVG scene with a MapLibre GL JS map; demonstrates DOM layering, pointer-event routing, glass pane drag isolation, wheel forwarding, and live coordinate labels

**Renamed animation demos** to use numeric prefixes for consistent ordering:
- `easing` → `01-easing`
- `state-machine` → `02-state-machine`
- `text` → `06-text`

**Renamed lens demos** to use numeric prefixes:
- `masked-background` → `01-masked-background`
- `single-data-type` → `02-single-data-type`
- `two-data-types` → `03-two-data-types`

### Blueprints

- `Integers` options class added — cycles through integer values; useful for count, index, or discrete numeric controls
- `labelsAtRectangles` — `distance` option now accepts `Real[]` for per-label dynamic positioning
- `labeledHedgeHogBars` — `valueLabels.distance` now accepts `Real[]`; added `valueLabelDistance` field to the `Bar` interface
- `attachBarPlot` — new `reactiveDistance` flag on `valueLabels`; when enabled, creates individual reactive `Real` values per bar for dynamic label positioning
- `DataLens` — exposed `expandedRadius` as a reactive `Real` on the lens; `rimRadius` during collapse now interpolates from `expandedRadius` instead of the static scheme value
- `BarPlotScheme` — removed `maxHeight`, `maxValue`, `minValue` fields; value-to-height mapping is now the caller's responsibility. Added `distance` field to `gridLines`

### Explorer

- `VisQuill.disposeAll()` called before loading a new demo and on tab switch, preventing stale reactive networks from accumulating between demos
- Links in demo README files now open in a new tab (`target="_blank"`)
- Added `maplibre-gl` dependency

### Other

- Updated license note in `README.md` — clarified that the repo (demos, blueprints, explorer) is MIT licensed, while the GDK package itself is not
- `.gitignore` — added `visquill-visquill-gdk-*.tgz` to ignore local pack artifacts
- All sub-packages bumped to `1.0.0-alpha.2` and updated GDK dependency to `^1.0.0-alpha.2`

---

## [1.0.0-alpha.1] — 2026-02-27

First public release.

### Concepts
- Basics — Hello World, shapes and styles
- Reactions — reactive values, distances
- Animations — easing functions, text animation
- Geometry — convex hull

### Blueprints
- Controls — buttons, toggle buttons, options panels
- Decoration — labels along polylines, labels at rectangle edges
- Plots — hedgehog bar charts along paths
- Data Lens / Lens Kit — interactive data lens components

### Explorer
- Browser-based viewer with split canvas/source view
- Build-time manifest generation and per-demo ES module bundling
- Syntax highlighting via Prism
- Markdown rendering for demo descriptions using the package marked