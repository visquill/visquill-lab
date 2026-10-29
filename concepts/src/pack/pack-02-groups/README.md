# Groups

Products of a made-up shop, sized by their sales, packed in one cluster per department. Each cluster has an outline
and the department's name. Switch the groups off to pack all products together.

## How it works

`groups` gives each circle a key; circles with the same key form a cluster, and the clusters are packed with each
other:

```ts
Pack.circlesAround(sizes, Points.moveDown(Boxes.center(rvg.frame), 40), {
    padding,
    groups:   grouped.value ? groups : undefined,
    groupPadding,
}, targets)
```

- `groups`: one department index per product.
- `groupPadding`: the gap between two clusters, larger than `padding`, so the names fit in between.
- `Circles.enclosing`: one outline around the drawn bubbles of each department.

The bubbles follow `targets` with `Animate.shape.followAll`.

## Notes

The shop is made up (`shop.ts`).

## API

- `Pack.circlesAround`: packs circles around a point, here with `groups`
- `Circles.enclosing`: the outline of a department
- `Animate.shape.followAll`: the bubbles follow their places

## See also

- `pack/pack-01-bubbles`
- `pack/pack-03-zoom`
