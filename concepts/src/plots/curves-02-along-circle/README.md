# Curve Along Circle

A polar (radar) chart plotted against a circular baseline.

## How it works

Twelve values are spread evenly around a fixed circle. Each value moves its point outward from the circle by that many pixels. `Curves.filledAlongCircle` returns the band between the circle and these points, `Curves.alongCircleUniform` the outline on top:

```ts
Curves.filledAlongCircle(circle, values, angleOffset, true, filledArea)
Curves.alongCircleUniform(circle, values, angleOffset, true, curveOutline)
```

`true` puts the points to the left of the travel direction, which on a circle is outward; `false` would point them inward.

The handle sets `angleOffset`, the angle of the first value. Its own reaction keeps it on the circle and reads its angle around the centre:

```ts
Circles.closestPoint(circle, rotHandle, rotHandle)
Points.angleAround([0, 0], rotHandle, angleOffset)
```

## API

- `Curves.filledAlongCircle`: the band between a circle and its offset curve
- `Curves.alongCircleUniform`: the offset curve, values spread evenly around the circle
- `Circles.circleAt`: the baseline from centre and radius
- `Circles.closestPoint`: keeps the handle on the circle
- `Points.angleAround`: the handle's angle, written into `angleOffset`

## See also

- `plots/curves-01-along-polyline`
- `animations/07-radar-charts`
