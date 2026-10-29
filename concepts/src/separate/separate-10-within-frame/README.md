# Within a Frame

Bubbles moved apart and kept inside an area: a box, a circle, a triangle or a hexagon. Drag the handle to resize the area.

## How it works

Each bubble has its own position (`homes`), spread wider than the area. `Separate.circles` moves the circles apart
and into the area:

```ts
Separate.circles(homes, {
    padding,
    within:   kind === "circle" ? { circle: areaCircle } : { polygon: areaPolygon },
    previous: placed ? targets : undefined,
}, targets)
```

- `within`: the area the circles must stay in, `{ polygon }` (a box works) or `{ circle }`. A polygon counts as its
  convex hull.
- `previous`: while the area is resized, each step starts from the last layout, so the bubbles keep their neighbours.

When the bubbles don't fit, they keep their size and overlap where they press on each other; their places never
leave the area. The bubbles follow `targets` with `Animate.shape.followAll`, so a step that rearranges them flows;
while the area shrinks fast, they can trail briefly outside it.

## Notes

Thin lines lead from each bubble's own position to where it is now. The sample is generated (`sample.ts`).

## API

- `Separate.circles`: moves circles apart in any direction, here within an area
- `Animate.shape.followAll`: the bubbles follow their places
- `Values.sqrtScale`: area proportional to the size

## See also

- `separate/separate-08-make-room-2d`
- `separate/separate-09-dorling`
