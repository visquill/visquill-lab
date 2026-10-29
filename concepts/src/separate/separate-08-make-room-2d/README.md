# Make Room in 2-D

Drag a disc through clusters of bubbles; the bubbles move aside in any direction to make room for it.

## How it works

In every drag step, `Separate.circles` moves the bubbles away from their own positions (`homes`) until they overlap
neither each other nor the disc:

```ts
Separate.circles(homes, {
    padding,
    obstacles: [obstacle],
    previous:  keep ? targets : undefined,
}, targets)
Animate.shape.followAll(bubbles, targets, { alpha })
```

- `obstacles`: kept clear of but not moved, and not part of the result.
- `previous`: the layout the computation starts from. The homes stay the goal.

The bubbles follow `targets` with `Animate.shape.followAll`, so rearrangements flow; meanwhile they can briefly
overlap. Thin lines lead from each home to the bubble.

## Notes

The buttons choose where each step starts:

- `previous`: from the last layout; the bubbles move aside and keep their neighbours. After the disc has passed,
  they don't always return to the layout they had before.
- `fresh`: from the homes; bubbles can jump around the disc.

The sample is generated (`sample.ts`).

## API

- `Separate.circles`: moves circles apart in any direction
- `Animate.shape.followAll`: the bubbles follow their places
- `Values.sqrtScale`: area proportional to the size
- `Circles.circleAt`: the disc around the handle

## See also

- `separate/separate-03-make-room`
