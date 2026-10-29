# Shrink to Fit

Stack bubbles inside a band with `Separate.circlesAlongAxis`, and choose what happens when they don't fit.

## How it works

`Values.sqrtScale` makes the area of each bubble proportional to its value. The bubbles move across the axis, within
the band:

```ts
const placed = Separate.circlesAlongAxis(onAxis, "x", {
    padding,
    min:     center.y - half.value,
    max:     center.y + half.value,
    shrink:  shrink.value,
})
```

- `min`, `max`: the band.
- `shrink: true`: when the bubbles don't fit, all radii are scaled by the largest common factor at which they fit.
  The label shows the factor.
- `shrink: false`: the bubbles keep their size and overlap evenly.

## Notes

The band is never lower than the largest bubble. The events are generated (`events.ts`).

## API

- `Separate.circlesAlongAxis`: moves circles apart across an axis
- `Values.sqrtScale`: a radius whose area is proportional to the value

## See also

- `separate/separate-02-beeswarm`
