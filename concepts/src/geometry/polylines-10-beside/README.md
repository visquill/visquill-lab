# Lanes Beside a Road

Place points by road coordinates, a ratio along a polyline and an offset beside it, and read a point back into them.

## How it works

The lane lines are parallels of the road's centre line:

```ts
edges.forEach(({ left, line }) => Polylines.parallel(road, 2 * LANE_WIDTH, left, line));
dividers.forEach(({ left, line }) => Polylines.parallel(road, LANE_WIDTH, left, line));
```

A car is a ratio and a lane offset. Each of its four corners is a `Polylines.pointBeside`, half a car length before or after the ratio and half a car width beside the lane:

```ts
Polylines.pointBeside(road, r - half, offset + CAR_WIDTH / 2, true, car.at(0));
```

The offset is signed: positive is left of the direction of travel, negative is right. `Polylines.besideCoordinates` is the inverse. It reads the dragged pointer as ratio and offset, and the offset snaps to the nearest lane:

```ts
const pointer = Polylines.besideCoordinates(road, drag);
carRatio = pointer[0];
carLane  = LANES.reduce((a, b) => Math.abs(b - pointer[1]) < Math.abs(a - pointer[1]) ? b : a);
```

The cars are stored only as ratio and offset, so they keep their place on the road when the road is reshaped. The orange car changes only its ratio.

## API

- `Polylines.parallel`: the line at a fixed offset beside the road
- `Polylines.pointBeside`: the point at a ratio and an offset
- `Polylines.besideCoordinates`: ratio and offset of a point

## Notes

In a tight bend the corners on the outer side spread apart, so a car looks slightly wider at one end.

## See also

- `geometry/polylines-09-convex-hull`
- `plots/curves-05-along-baseline`
