# Necklace along a Coast

A necklace map along an open line out at sea. Each town on a generated coast gets a circle sized by its population,
near the point of the line closest to its town. Drag the three handles to bend the line or move its ends.

## How it works

`Pack.circlesAlongPolyline` places the circles on the line after every drag step:

```ts
Pack.circlesAlongPolyline(homes, necklace, { padding, maxScale: 1 }, targets)
```

The drawn circles follow their places along the line, as a position from 0 to 1 and a radius:

```ts
const position = Polylines.closestPosition(necklace, Circles.center(target))
Animate.real.follow(along[i], position, { alpha })
Circles.circleAt(Polylines.pointAt(necklace, along[i]), radius[i], symbol)
```

- When the order changes, circles move along the line to their new places, never across the sea.
- Towns beyond an end of the line get places next to that end.
- `maxScale: 1`: the circles never grow beyond their given size.

## Notes

The coast, the towns and the populations are generated (`towns.ts`).

## API

- `Pack.circlesAlongPolyline`: places circles on a polyline near the points closest to their homes
- `Polylines.closestPosition`: position of the closest point, 0 to 1
- `Animate.real.follow`: moves a value towards a target every frame

## See also

- `pack/pack-06-necklace-map`
