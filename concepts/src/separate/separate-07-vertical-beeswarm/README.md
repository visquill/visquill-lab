# Vertical Beeswarm

Blobs rise and sink along a vertical axis, like in a lava lamp, and make way for each other.

## How it works

In each frame of an `Animate.progress.repeat`, every blob gets its height, and `Separate.circlesAlongAxis` moves the
blobs sideways into the targets; the visible blobs follow them:

```ts
Separate.circlesAlongAxis(onAxis, "y", {
    padding,
    weights,
    previous: placed ? { circles: targets, keep: "order" } : undefined,
}, targets)
Animate.shape.followAll(circles, targets, { alpha })
```

- `keep: "order"`: the blobs keep their order from left to right.
- `weights`: the area of each blob; a larger blob moves less. The blobs are also sorted largest first.
- `Animate.shape.followAll`: blobs glide instead of jumping; two can overlap for a moment.

## Notes

Over time large blobs still drift away from the axis: once the order is set, it stays.

The blobs are generated (`sample.ts`); each path repeats a whole number of times per loop.

## API

- `Separate.circlesAlongAxis`: moves circles apart across an axis
- `Animate.progress.repeat`: the animation loop
- `Animate.shape.followAll`: the blobs follow their places

## See also

- `animations/16-follow-all`
