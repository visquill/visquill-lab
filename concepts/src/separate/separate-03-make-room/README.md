# Make Room

Drag a disc through a beeswarm; the dots move up or down to make room for it.

## How it works

In every drag step, `Separate.circlesAlongAxis` moves the dots across the axis until they overlap neither each other
nor the disc:

```ts
Separate.circlesAlongAxis(onAxis, "x", {
    padding:   dotPadding,
    obstacles: [obstacle],
    previous:  keep !== "fresh" && placed ? { circles: dots, keep } : undefined,
}, dots)
```

- `obstacles`: kept clear of but not moved, and not part of the result.
- `previous`: the last layout; `keep` says what the dots keep from it.

## Notes

The buttons choose `keep`:

- `order`: no dot passes another, but a dot can change to the other side of the disc.
- `sides`: each dot stays on its side and moves back when there is room.
- `fresh`: no `previous`; many dots jump from side to side.

The sample is generated (`sample.ts`).

## API

- `Separate.circlesAlongAxis`: moves circles apart across an axis
- `Circles.circleAt`: the disc around the handle

## See also

- `separate/separate-02-beeswarm`
