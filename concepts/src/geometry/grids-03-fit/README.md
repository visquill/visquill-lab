# Fit

Lay out columns and rows from size wishes, like CSS flex items, and watch them adapt when the box changes.

## How it works

`Grids.fit` takes one `GridTrack` per column and per row. Each track starts at its `preferred` size. Free space is shared in proportion to `grow`, missing space is taken in proportion to `shrink` × preferred size (both default 1). `min` and `max` are hard limits:

```ts
const columns: { rule: string, track: GridTrack }[] = [
    { rule: "fixed 80",        track: { preferred: 80, grow: 0, shrink: 0 } },
    { rule: "grows, min 60",   track: { preferred: 120, min: 60 } },
    { rule: "grows, max 160",  track: { preferred: 100, max: 160 } },
    { rule: "grows twice",     track: { preferred: 100, grow: 2 } },
]
```

`grow: 0` alone still lets a track shrink when the box is too small; a fixed track also sets `shrink: 0`.

The grid is recomputed whenever the corner moves, and `Grids.cells` writes the cells into the box visuals:

```ts
Boxes.spannedBox(topLeft, corner, box)
Grids.fit(box, columnTracks, rowTracks, grid)
Grids.cells(grid, cells)
```

When the minimum sizes add up to more than the box, the grid runs past its edge; the dashed outline shows the box.

## API

- `Grids.fit`: columns and rows from size wishes (preferred, min, max, grow, shrink)
- `Grids.cells`, `Grids.cell`: the cells as boxes

## See also

- `plots/marimekko-01-basics`
