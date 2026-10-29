# Heatmap Binning

Count the points in each cell of a grid and shade the cells by their count.

## How it works

`Grids.uniform` covers the chart with square cells of a given size, starting at the top left. Where the size doesn't divide the chart evenly, the last column and row are narrower. `Grids.counts` returns the number of points per cell as `counts[row][column]`:

```ts
Reactive.do([chart, cellSize], () => {
    Grids.uniform(chart, cellSize, grid)
    const counts = Grids.counts(grid, points)
    const max    = Math.max(...counts.flat())
    // …
})
```

The grid is plain data, not reactive, so the block lists the chart box and the cell size as senders. The points are plain `[x, y]` arrays; `Grids.counts` doesn't need reactive points.

The cell boxes are created once, for the smallest cell size. `Grids.cell` writes each cell into its box, and the count sets the fill opacity; boxes not needed are hidden:

```ts
Grids.cell(grid, { row, column }, cell)
cell.applyStyleDirective(`@style fill-opacity: ${count / max}`)
cell.visible.value = true
```

The points come from three clusters with a fixed seed, so the chart looks the same on every load.

## API

- `Grids.uniform`: a grid of square cells of a given size over a box
- `Grids.counts`: the number of points in each cell
- `Grids.cell`: one cell as a box

## See also

- `geometry/grids-01-cells`
- `plots/waffle-01-basics`
