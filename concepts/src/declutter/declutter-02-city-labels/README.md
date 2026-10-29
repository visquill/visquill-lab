# City Labels

The places of Europe as dots, each with a label right of its dot. Scroll to zoom and drag to pan: the further you zoom
in, the more labels fit, and larger places come first.

## How it works

Each label is a box at a reference zoom, from its dot to the end of its text. `Declutter.boxes` returns, for every
label, the smallest scale at which it is shown, with the population as priority:

```ts
const minScale  = Declutter.boxes(boxes, places.map(p => p[3]), { padding, anchor: [0, 0.5] })
const showFrom  = minScale.map(scale => referenceZoom + Math.log2(scale))
```

- `anchor: [0, 0.5]`: the middle of the box's left side stays at the dot.
- One zoom step doubles the distances while the labels keep their size, so a scale turns into a zoom with `log2`.

The computation runs once. Zooming only compares the zoom with each label's number:

```ts
show(i, zoom >= showFrom[i])
```

The dots are always drawn.

## Notes

Places: Natural Earth, "Populated Places (simple)", 1:10m, public domain (`places.ts`), all places between longitude
-25 and 45 and latitude 34 and 72.

## API

- `Declutter.boxes`: the smallest scale at which each label is shown

## See also

- `declutter/declutter-01-timeline`
