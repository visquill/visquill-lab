# Box Layouts

Move free-standing shapes between layouts with one call: `Animate.shape.morphAll` changes position and size at the same time.

## How it works

Each layout is a list of target boxes, one per box on the canvas. `Animate.shape.morphAll` morphs every box into its target, and `stagger` delays each start by 50 ms:

```ts
const { order, targets } = targetsFor(layout)
const shapes = order.map(i => boxes[i])
animation = Animate.shape.morphAll(shapes, targets, duration, {
    stagger,
    easing: EasingFunctions.easeInOutCubic,
})
```

The shapes start in the order of the array. Each layout returns its own order: tallest box first on the shelf, row by row in the grid, clockwise from the top on the ring. A target can have a different size than the box, so the boxes in the grid become equal squares on the way.

A new click replaces the running animation; the boxes continue from where they are. When the frame changes size, `animation.cancel()` stops it and the boxes are placed at once.

## API

- `Animate.shape.morphAll`: morphs many shapes, one handle for all
- `RvgEasedOptions.stagger`: delay between the starts of consecutive shapes
- `Points.placeOnCircle`: box centres on the ring
- `Boxes.centeredBox`: a target box around a centre

## Notes

- With 12 boxes, 50 ms stagger and 700 ms duration, a switch takes 11 × 50 + 700 = 1250 ms.

## See also

- `animations/14-stagger`
