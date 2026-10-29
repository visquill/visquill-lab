# Lava Lamp in 2-D

Blobs rise and sink around a vertical axis, like in a lava lamp, and pass each other in any direction. Drag the edge
of the band to make it wider or narrower.

## How it works

In each frame, a blob's own position is its height from the animation and its last place across, kept inside the
band:

```ts
const across = placed ? Circles.center(targets[i]).x - center.x : 0
const sideways = Math.min(half.value, Math.max(-half.value, across))
Circles.circleAt(Points.moveRight(Segments.pointAt(axis, height), sideways), radii[i], homes[i])
```

`Separate.circles` moves the blobs apart from there; the visible blobs follow:

```ts
Separate.circles(homes, { padding, weights, previous: placed ? targets : undefined }, targets)
Animate.shape.followAll(circles, targets, { alpha })
```

- The band keeps the blobs near the axis; inside it they drift freely.
- `weights`: the area of each blob; a larger blob moves less.

## Notes

At the start all homes lie on the axis; the blobs spread sideways from there. The blobs are generated (`sample.ts`).

## API

- `Separate.circles`: moves circles apart in any direction
- `Animate.progress.repeat`: the animation loop
- `Animate.shape.followAll`: the blobs follow their places

## See also

- `separate/separate-07-vertical-beeswarm`
