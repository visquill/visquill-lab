# Labels Along a Polyline

Place labels along a polyline with `canvas.text.labelAlongPolyline`: at its start, middle or end, at a distance from it.

## How it works

The label is linked to the polyline: it follows every change of the line, without a reaction:

```ts
{ text: "anchor: start",  options: { anchor: "start"  as const, offset: labelOffset } },
// …
{ text: "offset: −20",    options: { anchor: "middle" as const, offset: -20, at: 0.5 } },
// …
canvas.text.labelAlongPolyline(spec.text, line, "label", { ...spec.options, flip: flip.value })))
```

- `anchor`: the point of the text at `at`; without `at` the label sits at the start (0), middle (0.5) or end (1).
- `offset`: distance from the line; positive is to the left of the line's direction.
- `flip`: `"auto"` turns the text where the line runs right to left, `true` always, `false` never (the default along polylines).

A flip turns only the text: the label keeps its place on the line and its side. The style uses `dominant-baseline: central`, so the text turns in place.

Options are fixed at creation, so the demo creates one set of labels per flip setting and shows one with `mounted`.

## API

- `RvgTextFactory.labelAlongPolyline`: a label that follows a polyline
- `RvgLabelOptions.anchor`, `RvgLabelOptions.offset`, `RvgLabelOptions.flip`: position, distance and reading direction

## See also

- `labels/labels-01-anchored`
