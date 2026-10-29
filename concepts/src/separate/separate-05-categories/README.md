# Categories

A beeswarm of five groups that can be switched on and off; `Animate.shape.morphAll` moves the dots to their new places.

## How it works

The last layout is passed as `previous`; dots that are shown again have no last place (`null`) and are placed around
the others:

```ts
const placed = Separate.circlesAlongAxis(onAxis, "x", {
    padding:  dotPadding,
    previous: keep !== "fresh" ? { circles: previous, keep } : undefined,
})
```

A switch starts one animation for all dots:

```ts
animation = Animate.shape.morphAll(dots, targets, duration, {
    easing: EasingFunctions.easeInOutCubic,
})
```

Hidden dots shrink where they are, shown ones grow at their new place, and all others move.

## Notes

The buttons choose `keep`, from the next switch on:

- `order`: few dots change side.
- `sides`: each dot stays on its side and moves back when there is room.
- `fresh`: many dots move to the other side.

The sample is generated (`sample.ts`).

## API

- `Separate.circlesAlongAxis`: moves circles apart across an axis
- `Animate.shape.morphAll`: animates the dots to their targets

## See also

- `separate/separate-02-beeswarm`
- `animations/17-box-layouts`
