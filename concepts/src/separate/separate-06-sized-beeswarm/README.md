# Sized Beeswarm

A beeswarm of circles with different sizes. Drag a circle along the axis, and the others make room.

## How it works

`Separate.circlesAlongAxis` places the circles one after the other, in list order, so the demo sorts them first:

```ts
order.sort(largestFirst
    ? (a, b) => items[b].size - items[a].size
    : (a, b) => items[a].value - items[b].value)
// …
const placed = Separate.circlesAlongAxis(onAxis, "x", {
    padding,
    previous: keep ? { circles: order.map(i => circles[i]), keep: "order" } : undefined,
})
```

- Largest first: the large circles get the places near the axis; the small ones fill the gaps.
- Left to right: large circles that come late end up farther out.
- While a circle is dragged, `previous` keeps the order, so the others only make room.

One hidden handle drags all circles; `Polylines.closestPosition` turns its position into a value.

## Notes

The items are generated (`items.ts`).

## API

- `Separate.circlesAlongAxis`: moves circles apart across an axis
- `Values.sqrtScale`: area proportional to the size
- `Polylines.closestPosition`: the dragged value
- `Animate.shape.morphAll`: animates a new order

## See also

- `separate/separate-02-beeswarm`
