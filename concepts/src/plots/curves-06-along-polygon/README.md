# Around an Island

Plot values around a closed outline: wave heights along the coast of a made-up island.

## How it works

Each value has a ratio along the coast: 0 at the polygon's first vertex, 1 back at the same place. The curve and the band between curve and coast are drawn at those ratios:

```ts
Curves.alongPolygonAtRatios(island, ratios, values, left, curveOutline);
Curves.filledAlongPolygonAtRatios(island, ratios, values, left, curveFill);
```

With ratios from 0 to 1, both included, both shapes are closed rings.

Left and right are seen in the direction of travel around the polygon. On a polygon that runs clockwise on screen, left is outside, so the side comes from the winding:

```ts
const left = Polygons.isClockwise(island).value === outside.value;
```

A dashed tick marks where the ratio starts and wraps, drawn with `Polygons.pointBeside` at ratio 0.

## API

- `Curves.alongPolygonAtRatios`: the curve beside the polygon
- `Curves.filledAlongPolygonAtRatios`: the band between curve and polygon
- `Polygons.isClockwise`: the winding, which decides where left is
- `Polygons.pointBeside`: a point at a ratio and an offset

## Notes

On the inside, the curve folds over in bays and narrow parts where the values are larger than the room.

## See also

- `plots/curves-05-along-baseline`
- `geometry/polylines-10-beside`
