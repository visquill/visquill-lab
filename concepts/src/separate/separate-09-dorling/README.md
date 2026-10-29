# Dorling Cartogram

Towns on a map as circles sized by population, moved apart so that none overlap. The years run from 2000 to 2040
and back; the west grows fast, the south shrinks.

## How it works

Every frame, each town gets a circle at its place on the map with an area proportional to its population in that
year (`homes`). `Separate.circles` moves the circles apart, each as little as possible:

```ts
Separate.circles(homes, {
    padding,
    previous: placed ? bubbles : undefined,
}, bubbles)
```

- `previous`: from the second frame on, the computation starts from the last layout, so the circles keep their
  neighbours while they grow and shrink, and each frame needs only one pass.
- The first frame, and the first after a resize, is placed from the towns' own positions.

The year eases from 2000 to 2040 and back (`Animate.progress.repeat`), so the loop has no jump.

## Notes

The country, the towns and their growth rates are generated (`towns.ts`).

## API

- `Separate.circles`: moves circles apart in any direction
- `Values.sqrtScale`: area proportional to the population
- `Polygons.smooth`: the country outline
- `Animate.progress.repeat`: the year loop

## See also

- `separate/separate-08-make-room-2d`
