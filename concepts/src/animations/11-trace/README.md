# Trace a Route

Draw, erase or run along a route with `Animate.shape.trace`.

## How it works

`Animate.shape.trace` makes a polyline show a part of a route. The part changes at constant speed along the route, eased in time:

```ts
Animate.shape.trace(line, route, duration, { from, to })
```

`from` and `to` are the visible intervals at the start and at the end, as ratios of the route length (0 = first point, 1 = last point):

| Preset | `from` | `to` |
|---|---|---|
| Draw | `[0, 0]` | `[0, 1]` |
| From the end | `[1, 1]` | `[0, 1]` |
| From the middle | `[0.5, 0.5]` | `[0, 1]` |
| Erase | `[0, 1]` | `[1, 1]` |
| Run a piece | `[0, 0.2]` | `[0.8, 1]` |

The route is a polyline through a few control points, rounded with `Polylines.smooth`.

## API

- `Animate.shape.trace`: shows a growing, shrinking or moving part of a route
- `Polylines.smooth`: rounds the corners of a polyline (Chaikin)

## Notes

- The line is set to the start state at once. A new trace of the same line replaces the running one.
- The number of vertices of the traced line changes while it is drawn.
- For a polygon, trace `Polygons.toPolyline(polygon)`.

## See also

- `animations/12-pin-along`
