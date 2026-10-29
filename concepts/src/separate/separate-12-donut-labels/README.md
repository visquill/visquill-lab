# Donut Labels

A donut chart of a made-up city budget, with its labels in two columns left and right of the ring. The labels of small
neighbouring slices are pushed apart along their column. The years run from 2000 to 2040 and back; switch `separate`
off to see the labels collide.

## How it works

Each label wants to sit at the height of its slice's middle, in the column on the slice's side. Its box has a
hard-coded height (24 px for 20 px text). Per column, `Separate.boxesAlongAxis` moves the boxes along y only:

```ts
const placed = separate ? Separate.boxesAlongAxis(boxes, "y", {
    padding,
    min: center.y - outer - 40,
    max: center.y + outer + 40,
}) : boxes
```

- `"y"`: the boxes move along the column, keep their order, and each moves as little as possible.
- `min`, `max`: the column's top and bottom.
- With `separate` off, the boxes stay where they are.

## Notes

The budget is made up (`spending.ts`). A label stays in its column; a slice whose middle crossed 12 or 6 o'clock would
move its label to the other column.

## API

- `Separate.boxesAlongAxis`: moves boxes apart along one axis
- `Arcs.arcAt`: the slices
- `Polylines.polyline`: the leader lines
- `Animate.progress.repeat`: the year loop

## See also

- `separate/separate-01-peak-labels`
