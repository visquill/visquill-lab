# Follow as a Group

Let many points chase their targets as one animation: `Animate.point.followAll`.

## How it works

Eight slots sit in a formation around the handle (a ring or a line). Each dot follows its slot. When the handle or the formation changes, the reaction moves the slots and starts the group again:

```ts
Reactive.do([handle, formation], () => {
    // … move the slots
    Animate.point.followAll(dots, slots, {
        alpha,
        onComplete: () => {
            // …
        },
    })
})
```

A new call replaces the running group. The dots carry on from where they are, so a drag looks like one smooth chase. The replaced group is cancelled: it does not call `onComplete`, and its `done` resolves with `false`. `onComplete` is called once, when all eight dots have reached their slots. The status line counts the calls: one per drag or switch, not one per drag step.

## API

- `Animate.point.followAll`: many points follow their targets, one handle for all
- `RvgFollowOptions.alpha`: how fast the points catch up
- `Points.placeOnCircle`: the slots of the ring

## Notes

- `Animate.shape.followAll` does the same for shapes.

## See also

- `animations/10-swarm`
