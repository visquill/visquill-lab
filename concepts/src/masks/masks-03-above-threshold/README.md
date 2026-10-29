# Above a Line

A made-up series as an area chart. Where it rises above a line, it turns amber. Drag the ends of the line to tilt
or move it.

## How it works

The chart is drawn twice, plain and highlighted. The highlighted copy sits in a layer with a mask: the polygon
above the line, from its two ends to the chart's top corners:

```ts
Polygons.polygon([leftEnd, rightEnd, Boxes.topRight(chart), Boxes.topLeft(chart)], above)
```

- No intersections between the line and the chart are computed. The mask cuts the highlighted copy.
- Each end stays on its side of the chart: a reaction puts it back with `Points.closestPointOnSegment`.

The count below the chart uses `Points.isLeftOf`: for a line pointing right, left is up on the screen.

## Notes

The series is generated (`series.ts`).

## API

- `RvgMask.polygon`: the region above the line
- `Points.closestPointOnSegment`: keeps each end on its side
- `Points.isLeftOf`: the values above the line

## See also

- `masks/masks-02-polygon-lens`
- `plots/curves-04-filled-curve`
