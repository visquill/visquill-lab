# Line Chart Reveal

Draw a line chart with `Animate.shape.trace` and keep a dot at its tip with `Animate.pin.along`.

## How it works

The data points are a polyline, the route. Both animations get the same route, duration and easing:

```ts
Animate.shape.trace(line, route, duration, { easing })
Animate.pin.along(tip, route, duration, { easing })
```

Both move at constant speed along the route, eased in time, so the pin stays at the tip of the line in every frame.

A reaction draws the dot at the pin and shows the year under it, with the value from the data:

```ts
Reactive.do([tip], () => {
    Circles.circleAt(tip, 5, dot)
    // …
    value.value = `${year} · ${visitors[year - firstYear].toFixed(1)}k`
})
```

## API

- `Animate.shape.trace`: shows a growing part of a route
- `Animate.pin.along`: moves a pin along a route
- `Circles.circleAt`: a circle around a point

## Notes

- Speed is constant along the route, not along the x axis: years with a steep rise take longer.
- Data: made up (yearly visitors to an invented lake), generated with a fixed seed in `sample-series.ts`.

## See also

- `animations/11-trace`
- `animations/12-pin-along`
