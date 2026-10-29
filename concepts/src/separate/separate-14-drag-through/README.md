# Drag Through a Crowd

Bubbles in three clusters, moved apart. Drag a bubble into another cluster: on its way it passes the other bubbles
instead of pushing them ahead, and they close up again behind it.

## How it works

The dragged bubble's own position (`homes`) follows the pointer. In every step, `Separate.circles` starts from the last
layout:

```ts
const weights = homes.map((_, i) => i === dragged ? Infinity : 1)
Separate.circles(homes, { padding, weights, previous: placed ? targets : undefined }, targets)
Animate.shape.followAll(bubbles, targets, { alpha })
```

- `previous`: the bubbles keep their arrangement where nothing pushes, and pass each other where the homes ask for it.
- `weights`: the dragged bubble moves far less than the others, so it stays under the pointer.

Thin lines lead from each home to the bubble. "reset" puts every bubble back to its own position.

## Notes

The sample is generated (`sample.ts`).

## API

- `Separate.circles`: moves circles apart in any direction
- `Animate.shape.followAll`: the bubbles follow their places
- `Values.sqrtScale`: area proportional to the size

## See also

- `separate/separate-08-make-room-2d`
