# Scatter Zoom

400 made-up readings as a scatter plot that zooms only horizontally. Scroll to zoom and drag to pan: the more you
zoom in, the more circles fit, and the heavy readings come first.

## How it works

The zoom moves the circles apart along x but keeps their heights. `Declutter.circles` with `zoom: "x"` compares the
circles in 2-D and lets only x scale. It returns for every circle the smallest zoom at which it is shown:

```ts
Declutter.circles(atZoom1, priority, { padding, zoom: "x" }, in2D)
```

- Of two circles that overlap, the lighter one is hidden.
- Circles apart in height never hide each other.

The computation runs once per frame size. Zooming only compares the zoom with each circle's number:

```ts
const visible = zoom >= minZoom[i]
```

The button "along x" compares the circles along x only, by their diameters:

```ts
Declutter.circlesAlongAxis(atZoom1, "x", priority, { padding }, alongX)
```

Circles far apart in height then hide each other too, so fewer are shown.

## Notes

The readings are generated (`readings.ts`). Without `zoom: "x"`, `Declutter.circles` assumes the zoom stretches x and y.

## API

- `Declutter.circles`: the smallest zoom at which each circle is shown (`zoom: "x"`: only x scales)
- `Declutter.circlesAlongAxis`: the same, compared along x only

## See also

- `declutter/declutter-03-bubbles`
- `declutter/declutter-04-lollipops`
