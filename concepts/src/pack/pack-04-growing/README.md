# Growing Packing

Bubbles come in one after another and are packed around the first. Each newcomer grows at its place on the outside;
the bubbles before it stay where they are.

## How it works

Each step packs the bubbles shown so far again, in the order they came:

```ts
Pack.circlesAround(sizes.slice(0, count), center, { padding, order: "given" }, targets.slice(0, count))
```

- `order: "given"`: the circles are packed in the order of the list, so adding one at the end does not move the others.
- `Shapes.moveBy`: moves the packing so that the first bubble stays at the centre; else the whole packing would be
  re-centred at each step.

A new bubble starts with radius 0 at its place and grows with `Animate.shape.followAll`. The loop runs on
`Animate.progress.repeat`: one bubble every 150 ms, then a short hold.

## Notes

The values are generated (`values.ts`).

## API

- `Pack.circlesAround`: packs circles around a point
- `Shapes.moveBy`: moves a shape
- `Animate.progress.repeat`: the loop

## See also

- `pack/pack-01-bubbles`
