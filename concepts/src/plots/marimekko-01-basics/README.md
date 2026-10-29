# Marimekko Chart

A stacked chart where the column widths show each market's total and the segment heights show the product shares within it.

## How it works

`Grids.fromWeights` divides a box into columns and rows whose sizes are proportional to weights. The chart uses it twice. First, one column per market, weighted by its total and with a single row:

```ts
Grids.fromWeights(chart, markets.map(m => m.total), [1], columns)
```

Then each column gets a grid of its own: one column, one row per product, weighted by the shares. A Marimekko chart can't use one grid for all columns, because every column splits at different heights:

```ts
const column = Grids.cell(columns, { row: 0, column: m })
const columnShares = products.map((_, p) => shareOf(m, p))
Grids.fromWeights(column, [1], columnShares, stack)

columnShares.forEach((share, p) => {
    const box = Grids.cell(stack, { row: p, column: 0 }, segments[m][p])
    // …
})
```

The shares are stored in a polyline, one vertex per segment with the share as its y value. A quarter button morphs it to that quarter's shares, and the grids follow every frame:

```ts
Animate.shape.morph(shares, toVertices(presets[index].shares), morphDuration, {
    easing: EasingFunctions.easeInOutCubic,
})
```

The slider changes one total; every column width follows.

The data is made up.

## API

- `Grids.fromWeights`: columns and rows proportional to weights
- `Grids.cell`: one cell as a box
- `Animate.shape.morph`: move a shape to a target shape over a fixed time

## See also

- `plots/waffle-01-basics`
