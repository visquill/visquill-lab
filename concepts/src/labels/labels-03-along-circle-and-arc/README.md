# Labels Along Circles and Arcs

Name arcs and circles with `canvas.text.labelAlongArc` and `labelAlongCircle`: the text follows the curve and stays upright.

## How it works

Each label is linked to its arc: when the arc changes, the label follows, without a reaction. `flip: "auto"` is the default along arcs and circles, so labels that pass the bottom turn to stay readable:

```ts
const arc = canvas.visuals.arc(`sector tone-${i % 3}`)
canvas.text.labelAlongArc(name, arc, "sector-label", { offset: textShift })
```

The handle turns the ring. `Points.angleAround` gives its angle around the centre, clockwise on screen like `Arcs.arcAt`, so each arc starts from there:

```ts
const turn = Points.angleAround(center, handle).value
arcs.forEach((arc, i) => {
    Arcs.arcAt(center, ringRadius, turn + i * sweep + sectorGap / 2, sweep - sectorGap, arc)
})
```

Along a circle, `at` is the ratio of the way round from the circle's first point.

## Notes

`flip: "auto"` looks at the label's own direction. Inside a turned layer it does not see the turn yet, so compute the arcs instead of turning a layer.

## API

- `RvgTextFactory.labelAlongArc`: a label that follows an arc
- `RvgTextFactory.labelAlongCircle`: a label that follows a circle
- `Points.angleAround`: angle of a point around a centre, clockwise on screen
- `Arcs.arcAt`: an arc from centre, radius, start angle and sweep
- `Circles.closestPoint`: keeps the handle on the ring

## See also

- `labels/labels-01-anchored`
