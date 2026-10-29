# Labels Along a Polygon

Label the outline of a region with `canvas.text.labelAlongPolygon`, and choose with `side` whether the labels sit outside or inside it.

## How it works

The label is linked to the polygon: it follows the outline when a corner moves, and runs around a corner when it reaches one:

```ts
canvas.text.labelAlongPolygon(`edge ${i + 1}`, polygon, "label", {
    at:     w === 0 ? at : 1 - at,
    side:   side.value,
    offset: labelOffset,
    flip:   "auto",
})
```

- `at`: where the label sits, as a ratio of the outline from the first corner.
- `side`: `"outside"` or `"inside"`, whatever the winding of the polygon and the flip; `offset` is then the distance.
- Without `side`, a positive `offset` is on the left of the outline's direction: outside for a clockwise polygon, inside for a counter-clockwise one.
- `flip: "auto"` keeps the text upright (along polygons the default is `false`).

The second polygon has the same corners in reverse order, from the same first corner, so `1 - at` is the same spot.

## Notes

`side` works along circles, arcs and polygons; `labelAlongPolyline` ignores it.

## API

- `RvgTextFactory.labelAlongPolygon`: a label that follows the outline of a polygon
- `RvgLabelOptions.side`: outside or inside a closed shape

## See also

- `labels/labels-02-along-polyline`
- `labels/labels-03-along-circle-and-arc`
