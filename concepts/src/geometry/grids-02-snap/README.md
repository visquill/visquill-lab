# Snap to Ticks

Build a grid from axis ticks and snap a handle to the nearest crossing of two ticks.

## How it works

A grid is just two sorted arrays of line positions, so any ticks make one. Here the x-axis has a log scale, so its lines are unevenly spaced. Screen y grows downwards, so the y positions are reversed to keep them sorted:

```ts
grid.x = xTicks.map(v => left + xRatio(v) * chartWidth)
grid.y = yTicks.map(v => bottom - yRatio(v) * chartHeight).reverse()
Grids.lines(grid, lines)
```

`Grids.snap` moves a point to the nearest crossing. It looks for the nearest vertical and the nearest horizontal line separately, and points outside the grid go to the nearest edge. The handle is snapped in its own reaction, so it jumps from crossing to crossing while it is dragged:

```ts
Reactive.do([handle], () => {
    Grids.snap(grid, handle, handle)
    selected.column = Grids.nearestLine(grid.x, handle.x)
    selected.row    = Grids.nearestLine(grid.y, handle.y)
    // …
})
```

`Grids.nearestLine` returns the index of the line that `snap` moves to, which gives the tick. When the frame changes, the handle is put back on the same ticks, instead of snapping again from its old position.

## API

- `Grids.snap`: the nearest crossing of grid lines
- `Grids.nearestLine`: the index of the nearest line
- `Grids.lines`: the grid lines as segments

## See also

- `geometry/grids-01-cells`
