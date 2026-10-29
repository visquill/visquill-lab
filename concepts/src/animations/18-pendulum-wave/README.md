# Pendulum Wave

Animate anything with a progress from 0 to 1: `Animate.progress.repeat`.

## How it works

`Animate.progress.repeat` runs a progress from 0 to 1 again and again and calls your function with it each frame. The function decides what to change. Here each pendulum is one repeat; one cycle is one swing:

```ts
Animate.progress.repeat(period / 2, t => place(n, t), {
    alternate: true,
    easing:    EasingFunctions.easeInOutSine,
})
```

With `alternate`, every second cycle runs from 1 back to 0, so the bob swings back and forth. `easeInOutSine` is the motion of a real pendulum: fast in the middle, slow at the turning points. `place` turns the progress into the bob's position.

The longest pendulum swings 20 times in 30 s, each next one once more. After 30 s all of them line up again. A second repeat without `alternate` drives the cycle bar; its second argument is the cycle number. Restart cancels all repeats and starts them again.

## API

- `Animate.progress.repeat`: a repeating progress passed to your function
- `RvgRepeatOptions.alternate`: every second cycle runs backwards
- `RvgAnimation.cancel`: stops a repeat

## Notes

- `Animate.progress.eased` runs the progress once.
- Seen from above: each string is drawn from the bar to its bob.

## See also

- `animations/05-breathing`
