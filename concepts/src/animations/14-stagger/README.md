# Staggered Bars

Move many shapes with one call and one handle: `Animate.shape.morphAll` with `stagger`.

## How it works

`Animate.shape.morphAll` morphs each shape into its target. `stagger` delays each start: the first shape starts at once, the second after `stagger` milliseconds, the third after twice that, and so on. `onComplete` is called once, after the last shape has arrived:

```ts
animation = Animate.shape.morphAll(shapes, targets, duration, {
    stagger:    stagger.value,
    easing:     EasingFunctions.easeInOutCubic,
    onComplete: () => {
        // …
    },
})
```

The shapes start in the order of the array. Here the bars are listed in the order of their new slots, so the wave runs from left to right:

```ts
const shapes  = order.map(i => bars[i])
const targets = order.map((i, slot) => barAt(i, slot))
```

The call returns one `RvgAnimation` for all bars. A new click replaces the running animation; the cancelled one does not call `onComplete`. When the frame changes size, `animation.cancel()` stops it and the bars are placed at once.

## API

- `Animate.shape.morphAll`: morphs many shapes, one handle for all
- `RvgEasedOptions.stagger`: delay between the starts of consecutive shapes
- `RvgAnimation.cancel`: stops the animation where it is

## Notes

- `Animate.point.easedAll` does the same for points.
- With `stagger` 0 all bars move together: 600 ms. With 60 ms: 11 × 60 + 600 = 1260 ms.
- Data: sample values.

## See also

- `animations/09-card-deals`
