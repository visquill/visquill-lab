# Card Deal

Animate a layer's anchor pin to move and turn everything in the layer.

## How it works

Each card is a layer drawn around its origin; its anchor is a pin (position and orientation). `Animate.pin.easedAll` animates all anchors with one call, so every card moves and turns. `stagger` starts them one after another, in array order:

```ts
animation?.cancel()
animation = Animate.pin.easedAll(
    dealOrder.map(i => cards[i]),
    dealOrder.map(i => fanPin(i)),
    520,
    {stagger: 130, easing: EasingFunctions.easeOutCubic},
)
```

Dealing starts with the last card created, which is drawn on top of the deck. Collecting starts with the two outer cards and ends with the middle one. A click during a move cancels the running animation, including cards that have not started yet; the cards turn around where they are.

The fan positions come from `Pins.placeAndAlignOnCircle`: a pin on a large circle below the cards, turned along the circle's tangent.

## API

- `Animate.pin.easedAll`: animates many pins (position and orientation), one handle for all
- `RvgEasedOptions.stagger`: delay between the starts of consecutive pins
- `RvgAnimation.cancel`: stops the animation where it is
- `Pins.placeAndAlignOnCircle`: a pin on a circle at an angle, turned along the tangent

## Notes

- Angles start at 3 o'clock, so `-Math.PI / 2` is the top of the circle.

## See also

- `animations/02-state-machine`
- `animations/14-stagger`
