# Lollipop Timeline

400 made-up events as lollipops on a timeline that zooms only horizontally. The more you zoom in, the more
lollipops fit; important events come first.

## How it works

Each bubble sits on a stem, as high as its event is important. A stem must not run through another bubble, so
`Declutter.circlesAlongAxis` compares the bubbles only along x, by their diameters. It returns for every bubble the
smallest zoom at which it is shown:

```ts
Declutter.circlesAlongAxis(atZoom1, "x", priority, { padding }, alongX)
```

- Of two bubbles whose diameters overlap on the axis, the less important one is hidden.

The computation runs once per frame size. Zooming only compares the zoom with each bubble's number:

```ts
const visible = !minZoom || zoom >= minZoom[i]
```

The button "zoom x" compares the bubbles in 2-D instead, with heights:

```ts
Declutter.circles(atZoom1, priority, { padding, zoom: "x" }, in2D)
```

More bubbles fit, but a stem can run through a lower bubble. "off" shows all lollipops at once.

## Notes

The events are generated (`events.ts`). Without `zoom: "x"`, `Declutter.circles` assumes the zoom stretches x and y.

## API

- `Declutter.circlesAlongAxis`: the smallest zoom at which each bubble is shown, compared along x
- `Declutter.circles`: the same, compared in 2-D (`zoom: "x"`: only x scales)

## See also

- `declutter/declutter-01-timeline`
- `declutter/declutter-03-bubbles`
- `declutter/declutter-05-scatter-zoom`
