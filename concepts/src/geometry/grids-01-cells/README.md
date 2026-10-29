# Grid Cells

Find the cell of a grid that contains a point, and get that cell as a box.

## How it works

`Grids.divided` splits a box into equal columns and rows. The result is plain data: the sorted x positions of the vertical lines and the y positions of the horizontal lines. It is not reactive, so the block lists the handles as senders and recomputes the grid into the same object:

```ts
const grid = Grids.divided(box, columns, rows)
Reactive.do([hTL, hBR], () => {
    Boxes.spannedBox(hTL, hBR, box)
    Grids.divided(box, columns, rows, grid)
    Grids.lines(grid, lines)
})
```

`Grids.lines` returns one segment per grid line, vertical ones first. Given the segment visuals as result, it writes into them.

`Grids.containsPoint` tells whether the point is in the grid, `Grids.cellOf` returns its row and column, and `Grids.cell` turns a cell into a box:

```ts
Reactive.do([probe, box], () => {
    const inside = Grids.containsPoint(grid, probe)
    const cell   = Grids.cellOf(grid, probe)
    hovered.visible.value = inside
    if (inside) Grids.cell(grid, cell, hovered)
    // …
})
```

Cells are half-open: a point on an inner line belongs to the cell to the right of it or below it.

## API

- `Grids.divided`: a grid of equal columns and rows over a box
- `Grids.lines`: the grid lines as segments
- `Grids.containsPoint`: whether a point is in the grid
- `Grids.cellOf`: the cell that contains a point
- `Grids.cell`: one cell as a box

## See also

- `geometry/boxes-01-basics`
