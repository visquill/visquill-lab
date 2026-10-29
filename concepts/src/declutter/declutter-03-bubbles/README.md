# Bubbles on Zoom

600 made-up towns as bubbles in a view you can zoom and pan. Scroll to zoom and drag to pan:
the more you zoom in, the more bubbles fit, and the larger towns come first.

## How it works

The bubbles keep their size on screen while the positions spread apart. `Declutter.circles` takes the bubbles as
drawn at zoom 1 and returns, for every bubble, the smallest zoom at which it is shown:

```ts
const showFrom = Declutter.circles(atZoom1, towns.map(t => t.population), { padding })
```

- Of two bubbles that touch, the one with the smaller population is hidden.
- `padding`: the smallest gap between two shown bubbles, in pixels.

The computation runs once. Zooming only compares the zoom with each bubble's number:

```ts
const visible = !declutter || zoom >= showFrom[i]
```

A bubble fades in and out with the zoom, but goes at once when it leaves the view. Switch declutter off to see all
bubbles at once.

## Notes

The towns are generated (`towns.ts`).

## API

- `Declutter.circles`: the smallest zoom at which each bubble is shown

## See also

- `declutter/declutter-02-city-labels`
- `separate/separate-09-dorling`
