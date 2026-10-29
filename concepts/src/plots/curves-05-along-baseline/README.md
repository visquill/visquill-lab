# Curve Along Baseline

Plot data for the visible stretch of a route, beside a baseline that is derived from that stretch.

## How it works

`Polylines.clipToBox` finds the stretch inside the window, from the first entry to the last exit. `Offsets.besideRoute` builds the baseline beside it (see `geometry/polylines-09-convex-hull`):

```ts
Polylines.slice(polyline, from, to, stretch);
Offsets.besideRoute(stretch, OFFSET, left, CORNER_POINTS, baseline);
```

Each data point has a ratio along the route. The stretch and the baseline both run from the stretch's start to its end, so a ratio along the stretch is used as the same ratio along the baseline:

```ts
const ratios = visible.map(d => (d.pos - from) / (to - from));
const values = visible.map(d => d.value);

Curves.alongPolylineAtRatios(baseline, ratios, values, left, curveOutline);
Curves.filledAlongPolylineAtRatios(baseline, ratios, values, left, curveFill);
```

The first call draws the outline, the second the band between it and the baseline. The same `left` that built the baseline puts the curve on its outer side, so the curve always points away from the route.

## API

- `Polylines.clipToBox`, `Polylines.slice`: the visible stretch
- `Offsets.besideRoute`: the baseline beside it
- `Curves.alongPolylineAtRatios`: the curve at ratios along the baseline
- `Curves.filledAlongPolylineAtRatios`: the band down to the baseline

## See also

- `geometry/polylines-09-convex-hull`
- `plots/curves-04-filled-curve`
