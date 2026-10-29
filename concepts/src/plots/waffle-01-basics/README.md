# Waffle Chart

A 10 × 10 grid of squares where each filled square stands for one unit of the value.

## How it works

`Grids.divided` splits the chart box into equal cells. `Grids.cells` returns them as boxes, row by row from the top left. Given a list of boxes as result, it writes into them, so box visuals passed in follow the grid when the frame changes:

```ts
const empty  = Array.from({ length: columns * rows }, () => canvas.visuals.box("cell"))
const filled = Array.from({ length: columns * rows }, () => canvas.visuals.box("cell-filled"))

Reactive.do([rvg.frame], () => {
    const center = Points.moveUp(Boxes.center(rvg.frame), chartLift)
    const chart  = Boxes.centeredBox(center, chartSize, chartSize)
    Grids.divided(chart, columns, rows, grid)
    Grids.cells(grid, empty)
    Grids.cells(grid, filled)
    // …
})
```

The value only changes which filled boxes are visible. `Grids.cellAt` gives the cell of the i-th box, and `Grids.index` the position of a cell in that order. The chart fills from the bottom left, so the row is flipped before taking the index:

```ts
const cell = Grids.cellAt(grid, i)
cell.row = rows - 1 - cell.row
box.visible.value = Grids.index(grid, cell) < n
```

The gaps between the squares are a white stroke on each box.

## API

- `Grids.divided`: a grid of equal columns and rows over a box
- `Grids.cells`: all cells of a grid as boxes, row by row
- `Grids.cellAt`, `Grids.index`: between a cell and its position in that order

## See also

- `geometry/grids-01-cells`
