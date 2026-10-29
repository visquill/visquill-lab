# Convex Hull Baseline

Build a smooth baseline beside a stretch of route, as a base for charts that follow the route.

## How it works

`Polylines.clipToBox` finds the parts of the route inside the window (see `polylines-08-windowing`). The baseline covers one stretch, from the first entry to the last exit:

```ts
const from = ranges[0][0];
const to   = ranges[ranges.length - 1][1];
Polylines.slice(polyline, from, to, stretch);
```

`Offsets.besideRoute` builds the baseline on one side of the stretch. It wraps the stretch's points on that side in their convex hull, grows it by the offset with rounded corners, and cuts it at the perpendiculars through the stretch's ends:

```ts
Offsets.besideRoute(stretch, offset, left, CORNER_POINTS, baseline);
```

`left` means the left of the direction of travel, from the route's first point to its last. The baseline runs in the same direction, so a chart drawn on it with the same `left` points away from the route.

## API

- `Polylines.clipToBox`: the parts of the route inside the window, as ratio ranges
- `Polylines.slice`: the stretch between two ratios
- `Offsets.besideRoute`: the baseline beside the stretch

## Notes

Where the first or last edge of the stretch is steep on the chosen side, the baseline starts or ends farther than the offset from the route.

## See also

- `geometry/polylines-08-windowing`
- `plots/curves-05-along-baseline`
