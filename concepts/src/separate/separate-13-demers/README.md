# Demers Cartogram

A Demers cartogram on a generated map: each town is a square whose area is its population. The squares are moved
apart until none overlap. The years run from 2000 to 2040 and back; the west grows fast, the south shrinks.

## How it works

Each square starts centred on its town (`homes`). `Separate.boxes` moves the squares in x and y so that they don't
overlap, each as little as possible, and writes the result into the visuals:

```ts
Separate.boxes(homes, {
    padding,
    previous: placed ? squares : undefined,
}, squares)
```

- `padding`: the gap between two squares.
- `previous`: the last layout. Squares keep their sides of each other, so they don't jump while they grow and shrink.
  A new frame size places them afresh.

## Notes

The map and the populations are generated (`towns.ts`). The squares are placed in every frame, without an animation
between layouts.

## API

- `Separate.boxes`: moves boxes apart in x and y
- `Values.sqrtScale`: square side from the population
- `Polygons.smooth`: the country outline
- `Animate.progress.repeat`: the year loop

## See also

- `separate/separate-09-dorling`
