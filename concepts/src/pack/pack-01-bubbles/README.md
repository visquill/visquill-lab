# Packed Bubbles

Bubbles sized by a value, packed tightly around the middle of the stage, with a dashed outline around them. "new
values" changes the sizes; the order buttons switch how the bubbles are packed.

## How it works

`Pack.circlesAround` uses only the radii of the input circles and places them without overlap around a point:

```ts
Pack.circlesAround(sizes, Points.moveDown(Boxes.center(rvg.frame), 40), {
    padding,
    order: orders[order.value],
}, targets)
```

- `order`: `"size"` packs the large bubbles first, so they end up in the middle; `"given"` keeps the order of the list.
- `Circles.enclosing(bubbles, outline)`: the smallest circle around the drawn bubbles.

Each call packs from scratch, so new values can move a bubble to a different place. The bubbles follow `targets`
with `Animate.shape.followAll`.

## Notes

The values are generated (`values.ts`).

## API

- `Pack.circlesAround`: packs circles around a point, radii kept
- `Circles.enclosing`: the smallest circle around circles
- `Animate.shape.followAll`: the bubbles follow their places

## See also

- `pack/pack-02-groups`
