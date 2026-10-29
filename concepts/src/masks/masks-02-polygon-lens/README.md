# Polygon Lens

600 made-up readings, small and grey. Inside a five-cornered lens they show large and coloured by group. Drag the
corners to reshape the lens.

## How it works

The readings are drawn twice, in two layers. The coloured layer gets a mask: a white polygon, so the layer shows
only inside it. The region starts empty and takes the handles' positions in a reaction:

```ts
const lens    = detail.mask.polygon("white")
const outline = canvas.visuals.polygon("outline")
Reactive.do(corners, () => {
    Polygons.polygon(corners, lens)
    Polygons.copy(lens, outline)
})
```

- `mask.polygon("white", corners)` would throw: reactive points must belong to the shape's group, and the handles
  belong to `canvas`, not to the masked layer.
- The handles and the dashed outline sit outside the masked layer, so they are never hidden.

The count below the chart uses `Polygons.containsPoint`.

## Notes

The readings are generated (`sample.ts`).

## API

- `RvgMask.polygon`: a polygon region of the mask
- `Polygons.polygon`: sets the region's vertices
- `Polygons.containsPoint`: the readings inside the lens

## See also

- `masks/masks-01-basics`
- `lenses/01-masked-background`
