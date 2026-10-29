# Await a Sequence

Run animations one after another with `await animation.done`, and stop them with `cancel()`.

## How it works

Every animator returns an `RvgAnimation`. Its `done` is a Promise that resolves with `true` when the animation completed and with `false` when it was cancelled. A sequence is a plain loop in an `async` function:

```ts
for (let i = 0; i < steps.length; i++) {
    const animation = steps[i]()
    current = animation
    setState(i, "running")
    const completed = await animation.done
    // …
    setState(i, completed ? "completed" : "cancelled")
    if (!completed) return
}
```

Stop calls `current?.cancel()`: the running step stops where it is, its `done` gives `false`, and the loop ends. Play during a run cancels the current step too, then starts again.

`done` resolves after the new run has started, so each run gets a number, and an older run leaves the rows alone:

```ts
if (id !== run) return
```

## API

- `RvgAnimation.done`: Promise, `true` when completed, `false` when cancelled
- `RvgAnimation.cancel`: stops the animation where it is
- `Animate.shape.trace`, `Animate.pin.along`, `Animate.shape.morph`: the four steps

## Notes

- `done` never rejects. `onComplete` is only called when an animation completes.
- An animation also counts as cancelled when `Animate.cancel` stops it or a new animation of the same object replaces it.
- `whenDone(callback)` is the same as `done` with a callback.

## See also

- `animations/11-trace`
- `animations/14-stagger`
