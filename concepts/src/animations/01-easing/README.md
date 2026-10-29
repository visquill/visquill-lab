# Easing

An easing function decides how an animated value travels from its start to its target.

## How it works

Each lane has one dot. `Animate.point.eased` moves it to the other end of the lane in 1600 ms, with that lane's easing function. When the move is done, `onComplete` starts the move back:

```ts
const go = (to: number) => {
    if (!div.isConnected) return   // the demo is gone: stop
    Animate.point.eased(dot, [to, y], duration, {
        easing,
        onComplete: () => go(to === laneEnd ? laneStart : laneEnd),
    })
}
```

All moves take the same time, so the dots differ only in how they move, not in when they arrive. `easeIn` starts slowly, `easeOut` ends slowly, `easeInOut` does both; `easeOutBack` overshoots a little.

## Notes

The lanes sit in a layer whose anchor follows `rvg.center`, so they stay in the middle when the frame is resized.

## API

- `Animate.point.eased`: moves a point to a target in a fixed time
- `EasingFunctions.easeOutBack`: one of the eight built-in curves shown here
- `RvgEasedOptions.onComplete`: called when the target is reached

## See also

- `animations/02-state-machine`
- `animations/18-pendulum-wave`
