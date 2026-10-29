# Map

Carry a shape from one grid to another, so a drawing stretches and squeezes with the grid.

## How it works

The line chart is drawn on an even grid. `Grids.focusAt` widens the column that is under the handle after focusing; the handle sits below the chart, so the rows stay as they are. Then `Grids.mapShape` carries every vertex of the line into the focused grid: same cell, same fraction of its width and height:

```ts
Grids.focusAt(base, handle, focusFactor, falloff, focused)
Grids.lines(focused, lines)
Grids.mapShape(base, focused, line, shown)
```

So the line is wide where the columns are wide, and fast detail becomes readable there. `mapShape` moves only the vertices, so the line needs enough of them to bend with the grid; it has 400.

## API

- `Grids.mapShape`: carry a shape's vertices from one grid to another
- `Grids.focusAt`: widen the column (and row) under a point, with falloff to the neighbours
- `Grids.lines`: the grid lines as segments

## See also

- `plots/heatmap-02-fisheye`
