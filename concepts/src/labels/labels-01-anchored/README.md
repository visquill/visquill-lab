# Labels on a Pin

Anchor a label at a pin with `canvas.text.labelAt`: it follows the pin's position and direction.

## How it works

The label is linked to the pin: it moves and turns with it, without a reaction:

```ts
const label = canvas.text.labelAt("Label on a pin", pin, "label", {
    anchor,
    flip:     flip.value,
    oriented: oriented.value,
    offset:   labelOffset,
})
```

- `anchor`: the point of the text at the pin: `"start"`, `"middle"` or `"end"`.
- `offset`: distance from the pin; positive is to the left of the pin's direction.
- `oriented`: the text follows the pin's direction (default `true`) or stays horizontal.
- `flip`: `"auto"` turns the text by 180° when it would be upside down.

A flip turns only the text: `"start"` stays in front of the pin, the offset on the same side.

Options are fixed at creation, so the demo creates one label per combination and shows one with `mounted`.

## Notes

The text turns around its baseline: with `dominant-baseline: central` it turns in place, otherwise it shifts by about its height.

## API

- `RvgTextFactory.labelAt`: a label at a point or pin, with options
- `RvgLabelOptions.anchor`: which point of the text sits at the anchor
- `RvgLabelOptions.flip`: keeps the text upright
- `Pins.alignToSegment`: turns a pin towards a point (it does not move it)

## See also

- `geometry/pins-02-movement`
