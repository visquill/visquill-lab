# Peak Labels

Label the peaks of a terrain profile with diagonal labels that don't overlap, using `Separate.boxesAlongAxis`.

## How it works

All labels start on one line at the same angle θ. A label of height h meets the line in an interval of width h / sin θ,
its footprint. Two parallel labels overlap only if their footprints do, so the demo separates the footprints along x:

```ts
const wanted = peaks.map((peak, i) => {
    // …
    const width = labelHeight / sin
    return Boxes.box({ x: at(peak.index).x - width, y: lineY - 3 }, width, 6)
})
const boxes = separate.value
    ? Separate.boxesAlongAxis(wanted, "x", { padding, min: left, max: right }, placed)
    : wanted
```

- `"x"`: the boxes move along x and keep their y.
- `min`, `max`: the ends of the label line.

The right end of each separated box is the foot of its label: the leader from the summit ends there, and the label
starts there, turned to the angle of the handle.

## Notes

The terrain, names and heights are generated (`terrain.ts`). When the footprints don't fit, they overlap evenly.

## API

- `Separate.boxesAlongAxis`: moves boxes apart along an axis
- `Pins.withOrientation`, `Pins.moveLeft`: the label pins
- `Points.angleAround`: the angle of the handle

## See also

- `labels/labels-01-anchored`
