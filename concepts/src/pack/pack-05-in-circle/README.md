# Packed into a Circle

Bubbles packed into a circle. Drag the handle on the rim to resize the circle: the packing grows and shrinks evenly,
and the bubbles keep their arrangement.

## How it works

`Pack.circlesInCircle` packs the circles and scales the whole packing, positions, radii and padding, so that it fits
into the circle:

```ts
Pack.circlesInCircle(sizes, area, { padding }, bubbles)
```

- `padding`: in the units of the input radii, so it is scaled with the packing; a resize never changes the arrangement.
- `bubbles`: the result is written straight into the visuals, no animation needed.

The label shows the common scale factor, the radius of a bubble divided by its input radius.

## Notes

The values are generated (`values.ts`).

## API

- `Pack.circlesInCircle`: packs circles and scales the packing into a circle
- `Values.sqrtScale`: area proportional to the value

## See also

- `pack/pack-01-bubbles`
