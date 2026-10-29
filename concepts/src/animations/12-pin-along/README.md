# Move a Pin Along a Route

Move a pin along a route with `Animate.pin.along`, facing the direction of travel.

## How it works

The arrow is a layer drawn around its origin, pointing right. The layer's anchor is a pin, so moving and turning the pin moves and turns the arrow. `Animate.pin.along` moves the pin along the route at constant speed, eased in time:

```ts
Animate.pin.along(traveller.anchor, route, duration, {
    from: forward ? 0 : 1,
    to:   forward ? 1 : 0,
    onComplete: () => travel(!forward),
})
```

`from` and `to` are ratios of the route length. With `from` greater than `to` the pin moves backwards and faces the other way.

The route is read every frame. Dragging a handle changes the route, and the arrow follows the new route at once.

## API

- `Animate.pin.along`: moves a pin along a route, facing the direction of travel
- `Polylines.smooth`: rounds the corners of a polyline (Chaikin)
- `Polylines.copy`: copies vertices into a polyline

## Notes

- The pin is set to the start position at once.
- With `Animate.shape.trace` and the same duration and easing, the pin stays at the tip of a drawn line.

## See also

- `animations/11-trace`
- `animations/09-card-deals`
