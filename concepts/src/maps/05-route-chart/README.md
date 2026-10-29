# Focused Route Chart

A chart along the part of a route that is visible on the map, rebuilt on every map frame.

## How it works

On every render frame, the route is projected to the screen, the visible stretch is found, and the chart is rebuilt. `Reactive.block` holds back the reactions until all of this is written, so nothing reacts to a half-updated state.

The visible stretch runs from the first entry into the map frame, inset by `FRAME_INSET`, to the last exit:

```ts
Polylines.clipToBox(route, Boxes.inflate(rvg.frame, -FRAME_INSET, -FRAME_INSET), ranges);
```

The chart is built as in `plots/curves-05-along-baseline`: a baseline beside the stretch, and the data plotted on it at ratios:

```ts
Offsets.besideRoute(stretch, OFFSET, LEFT, CORNER_POINTS, baseline);
// …
Curves.alongPolylineAtRatios(baseline, ratios, values, LEFT, curveOutline);
Curves.filledAlongPolylineAtRatios(baseline, ratios, values, LEFT, curveFill);
```

The data positions are ratios along the route (0 to 1), not pixels, because the route's length in pixels changes with every zoom. The baseline depends only on the stretch's points, so the chart moves with the map while panning.

## API

- `Reactive.block`: one batch of updates per frame
- `Polylines.clipToBox`, `Polylines.slice`: the visible stretch
- `Offsets.besideRoute`: the baseline beside it
- `Curves.alongPolylineAtRatios`, `Curves.filledAlongPolylineAtRatios`: the chart

## See also

- `plots/curves-05-along-baseline`
- `maps/02-attached-polyline`
