# Simplifying a Long Line

An elevation profile of 5 000 points, drawn in full and simplified four ways. Drag the sliders to keep more or fewer
points; each row shows how many its method keeps.

## How it works

Each `Simplify` method returns the indices of the points it keeps, ascending. `Polylines.pick` writes the line through
them into the row's polyline visual:

```ts
const kept = row.method ? row.method(points, n.value, tolerance.value, width) : all
Polylines.pick(points, kept, lines[r])
```

- `Simplify.lttb(points, n)`: n points that look like the whole line; peaks usually survive.
- `Simplify.minMax(points, n)`: the first, last, lowest and highest point per x range, at most n points.
- `Simplify.douglasPeucker(points, tolerance)`: no dropped point farther than the tolerance (px) from the line.
- `Simplify.envelope(points, width / n)`: the skyline: the highest point of n columns, plus the points needed so
  that no point lies above the line.

The n slider is logarithmic (8 to 4 000) and drives `lttb`, `minMax` and `envelope`.

## Notes

The profile is generated (`profile.ts`). The points are in pixels, and so are the tolerance and the column width.

## API

- `Simplify.lttb`, `Simplify.minMax`, `Simplify.douglasPeucker`, `Simplify.envelope`: indices of the kept points
- `Polylines.pick`: polyline through the points at the given indices

## See also

- `geometry/polylines-06-batch-sampling`
