# Necklace Map

A necklace map of a generated archipelago. Each island gets a circle sized by its population; the circles sit on a
necklace around the map, near the point closest to their island. The buttons switch the necklace between a ring and
the islands' outline; the populations run from 2000 to 2040 and back.

## How it works

The necklace is a polygon blended between the ring and the hull, vertex by vertex:

```ts
for (let k = 0; k < vertices; k++) Vectors.lerp(ring.at(k), hull.at(k), mix, necklace.at(k))
```

`Pack.circlesAlongPolygon` places the circles on it in every frame:

```ts
Pack.circlesAlongPolygon(homes, necklace, { padding, maxScale: 1, previous: placed ? targets : undefined }, targets)
Animate.shape.followAll(symbols, targets, { alpha })
```

- `previous`: the circles keep the order of the last placement.
- `maxScale: 1`: the circles never grow beyond their given size.
- The hull is `Offsets.convexContour` of all island outlines.

## Notes

The islands and the populations are generated (`islands.ts`).

## API

- `Pack.circlesAlongPolygon`: places circles on a polygon near the points closest to their homes
- `Offsets.convexContour`: convex hull grown outward
- `Animate.shape.followAll`: moves the circles towards their places every frame

## See also

- `pack/pack-07-necklace-coast`
