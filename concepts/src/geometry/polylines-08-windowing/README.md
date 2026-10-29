# Polyline Windowing

Find the parts of a polyline that run through a box, as ranges of ratios along it.

## How it works

`Polylines.clipToBox` returns every part of the polyline inside the box as a `[from, to]` range, in order along the line. A line that leaves the box and comes back gives one range per part. Passing an array as the last argument fills it in place:

```ts
Polylines.clipToBox(polyline, windowBox, ranges);
```

Each range drives one highlighted slice, and the entry and exit dots sit at its two ratios:

```ts
const [from, to] = ranges[i];
Polylines.slice(polyline, from, to, part);
Polylines.pointAt(polyline, from, entryDots[i]);
Polylines.pointAt(polyline, to,   exitDots[i]);
```

The slices come from a fixed pool of visuals; parts beyond the number of ranges are hidden.

## API

- `Polylines.clipToBox`: the parts of a polyline inside a box, as ratio ranges
- `Polylines.slice`: the part between two ratios
- `Polylines.pointAt`: the point at a ratio
- `Boxes.spannedBox`: the window from its two corner handles

## Notes

A part that touches the box only at one point is left out.

## See also

- `geometry/polylines-03-slicing`
- `geometry/polylines-09-convex-hull`
