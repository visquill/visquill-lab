# Pinned Bubbles

Bubbles in three clusters, moved apart so that none overlap. Click a bubble to pin it to its own position; the others
make room around it. Click again to release it.

## How it works

Each bubble has its own position (`homes`). `Separate.circles` moves the circles apart, each as little as possible,
with one weight per bubble:

```ts
Separate.circles(homes, { padding, weights }, targets)
```

- `weights`: a bubble with a higher weight moves less. Pinned bubbles get `Infinity` and stay exactly at their own
  position; all others get 1.
- Each click computes the layout again from the homes. The bubbles follow `targets` with `Animate.shape.followAll`.

## Notes

Two pinned bubbles that overlap at their own positions keep that overlap: neither may move. The three largest bubbles
start pinned. Thin lines lead from each bubble's own position to where it is now. The sample is generated
(`sample.ts`).

## API

- `Separate.circles`: moves circles apart in any direction, here with `weights`
- `Animate.shape.followAll`: the bubbles follow their places
- `Values.sqrtScale`: area proportional to the size

## See also

- `separate/separate-08-make-room-2d`
- `separate/separate-10-within-frame`
