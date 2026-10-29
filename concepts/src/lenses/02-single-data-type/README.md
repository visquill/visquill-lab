# One Data Type

A lens that counts the points inside it per category and shows the counts as bars around its rim.

## How it works

The lens is a layer attached to a drag handle. A polyline with 5 points is laid along the ring with `Attach.polylineToCircle`; the buttons animate its span and rotation.

```ts
const baseline = lens.visuals.polyline("hedgehog-path", 5)
Attach.polylineToCircle(baseline, ring, span, {distance: 10, angle: rotation})
```

Each of its 4 segments gets a bar: a pin on the segment, moved out by the offset, and a rectangle standing on it.

```ts
Attach.pointToShapeSegment(foot, baseline, i, {distance: barOffset})
const bar = group.visuals.rectangle("bar-" + name)
Attach.rectangleToPoint(bar, foot, {width: barWidth, height, anchorY: "bottom"})
```

Whenever the lens moves or its radius changes, the points of each category inside the circle are counted. `Animate.real.follow` moves each bar height towards the new count.

```ts
Reactive.do([lens.anchor, radius], () => {
    for (let i = 0; i < dataTypes.length; i++) {
        const count = countPoints(points[i])
        Animate.real.follow(heights[i], count / numberOfDataPoints * 400)
        valueLabels[i].value = count.toString()
    }
})
```

A point counts when `Points.distanceToPoint` to the lens centre is less than the radius.

## API

- `Attach.polylineToCircle`: lays a polyline along a circle, with a span, a distance and a start angle
- `Attach.circleRadiusToValue`: the ring's radius
- `Attach.pointToShapeSegment`: a bar's foot and caption on a segment
- `Attach.rectangleToPoint`: stands a bar on its foot
- `Attach.pointToRectangleEdge`: puts the count on top of the bar
- `Attach.pointToPoint`: moves the lens layer with the handle
- `Animate.real.follow`: eases a value towards a target
- `Points.distanceToPoint`: the membership test

## See also

- `lenses/03-two-data-types`
