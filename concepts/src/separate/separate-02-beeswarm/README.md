# Beeswarm

Place dots at their value on an axis and move them off it with `Separate.circlesAlongAxis`, until they don't overlap.

## How it works

The dots move across the axis, each as little as possible; their position along the axis stays:

```ts
Separate.circlesAlongAxis(onAxis, Vectors.direction(start, end), {
    padding:  dotPadding,
    side:     side.value ? "both" : "left",
    previous: keep !== "fresh" && placed ? { circles: dots, keep } : undefined,
}, dots)
```

- The axis is a vector, so the swarm follows a tilted axis.
- `side: "left"`: only to the left of the axis direction (up for an axis from left to right).
- `previous`: the last layout; `keep` says what the dots keep from it.

## Notes

The second row of buttons chooses `keep`:

- `order`: no dot passes another; while the axis is dragged, the swarm only turns.
- `sides`: each dot stays on its side and moves back when there is room.
- `fresh`: no `previous`; many dots jump to the other side.

The sample is generated (`sample.ts`).

## API

- `Separate.circlesAlongAxis`: moves circles apart across an axis
- `Segments.pointAt`: the position of a value on the axis

## See also

- `separate/separate-03-make-room`
