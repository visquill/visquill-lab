# Fisheye Heatmap

Enlarge the cell under the handle and its neighbours; the grid glides to each new focus.

## How it works

`Grids.focusAt` enlarges the column and row that contain the handle once the grid has settled, fading out over `falloff` neighbours.

On every new focus, the grid on screen (`shown`) is copied into `from`, and t follows from 0 to 1. `Grids.lerp` blends `from` into `goal`:

```ts
from.x = [...shown.x]
from.y = [...shown.y]
Animate.real.snap(t, 0)
Animate.real.follow(t, 1, { alpha: followAlpha })
```

```ts
Reactive.do([t], () => {
    Grids.lerp(from, goal, t, shown)
    Grids.cells(shown, cells)
    // …
})
```

A focus change halfway starts the next animation from where the grid is.

The outline and the value show the cell under the handle in the grid as drawn right now, so the handle stays inside the outline while the grid glides:

```ts
const under  = Grids.cellOf(shown, handle)
const inside = Grids.containsCell(shown, under)
```

## API

- `Grids.focusAt`: enlarge the column and row under a point, with falloff to the neighbours
- `Grids.lerp`: blend two grids line by line
- `Animate.real.follow`: move a value towards a target every frame
- `Grids.cells`: all cells of a grid as boxes
- `Grids.cellOf`, `Grids.containsCell`: the cell under a point, and whether there is one

## See also

- `plots/heatmap-01-binning`
- `animations/04-waveform`
