# Necklace on an Arc

A necklace map of a generated archipelago on a full circle or on part of one. Each island gets a circle sized by its
population, near the point of the necklace closest to the island. Drag the ends of the arc: the circles stay between
them and shrink together once they no longer fit.

## How it works

The buttons switch between the circle and the arc. The arc runs clockwise from one end handle to the other:

```ts
Pack.circlesAlongCircle(homes, ring, { padding, maxScale: 1 }, targets)
```

```ts
Arcs.arcFromPoints(middle, hStart, hEnd, true, arc)
Pack.circlesAlongArc(homes, arc, { padding, maxScale: 1 }, targets)
```

Circle and arc lie on the same circle line, so each circle follows its target's angle around the middle, the short
way round. The circles move along the line, also when they change order:

```ts
const to   = Points.angleAround(middle, Circles.center(target)).value
const turn = Math.round((angles[i].value - to) / (2 * Math.PI))
```

## Notes

The islands and the populations are generated (`islands.ts`). Hover a circle or an island to see which belong together.

## API

- `Pack.circlesAlongCircle`: places circles on a circle near the points closest to their homes
- `Pack.circlesAlongArc`: the same on an arc, between its ends
- `Arcs.arcFromPoints`: the arc from its centre and two end handles

## See also

- `pack/pack-06-necklace-map`
- `pack/pack-07-necklace-coast`
