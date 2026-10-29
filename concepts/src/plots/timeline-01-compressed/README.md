# Compressed Timeline

Give busy years more room and squeeze quiet ones, so dense stretches of a timeline stay readable.

## How it works

Each year is one column of `Grids.fit`. Its track comes from the number of events in that year: busy years prefer more space and get more of any extra, and every year keeps at least 6 px:

```ts
const tracks: GridTrack[] = counts.map(n => ({ preferred: 8 + 10 * n, min: 6, grow: n }))
```

An event's date gives its position in an even grid with one equal column per year. `Grids.map` carries that position into the fitted grid: same year, same fraction of the year:

```ts
Grids.divided(box, years, 1, even)      // one column per year, all the same width
Grids.fit(box, tracks, [{ preferred: height }], fitted)
```

```ts
const point = Grids.map(even, fitted, [x, y])
```

The row above shows the same events on the even grid. Dragging the end of the timeline shows which years give up space first: those without events shrink to their minimum, while busy years keep theirs. Year labels are shown for wide years, and for every fifth year where there is room.

The events are made up.

## API

- `Grids.fit`: columns from size wishes (preferred, min, grow)
- `Grids.map`: carry a point from one grid to another
- `Grids.divided`, `Grids.verticalLines`: the even grid and its lines

## See also

- `geometry/grids-03-fit`
- `geometry/grids-04-map`
