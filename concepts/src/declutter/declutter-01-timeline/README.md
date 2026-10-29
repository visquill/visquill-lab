# Zoomable Timeline

Events in the made-up history of a town on a timeline that zooms only horizontally. Scroll to zoom and drag to pan:
the more you zoom in, the more labels fit, and the important events come first.

## How it works

The labels rise at 45°. Along the axis, a label only needs its height divided by sin 45°, however long its text.
`Declutter.boxesAlongAxis` takes these footprints at zoom 1 and returns, for every label, the smallest zoom at which
it is shown:

```ts
Declutter.boxesAlongAxis(boxes, "x", events.map(e => e.importance), { padding, anchor: "end" }, minZoom)
```

- Labels keep their size while the years spread apart.
- Of two labels that touch, the less important one is hidden.
- `anchor: "end"`: the end of each footprint stays at its dot.

The computation runs once per frame size. Zooming only compares the zoom with each label's number:

```ts
show(i, zoom >= minZoom[i])
```

The dots are always drawn. A label fades in and out with the zoom, but goes at once when its dot leaves the axis.

## Notes

The events are generated (`events.ts`).

## API

- `Declutter.boxesAlongAxis`: the smallest zoom at which each label is shown
- `Pins.withOrientation`: the direction of a diagonal label

## See also

- `separate/separate-01-peak-labels`
