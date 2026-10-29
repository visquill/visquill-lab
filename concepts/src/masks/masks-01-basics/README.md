# Mask Basics

A dot pattern seen through a mask. The buttons build the mask step by step: a white star, a black circle, a grey
band. Drag the handle to move the circle.

## How it works

Every group has a `mask`. Each region gets a colour: white shows the group's content, black hides it, grey shows
it faintly. Regions are painted in the order they are added, so a later region covers an earlier one:

```ts
content.mask.clear()
regions = {
    star: step >= 1 ? content.mask.polygon("white") : undefined,
    hole: step >= 2 ? content.mask.circle("black") : undefined,
    band: step >= 3 ? content.mask.box("grey") : undefined,
}
```

- A group without regions is not masked.
- Each region is a shape. Changing it reshapes the region:

```ts
if (regions.star) Polygons.copy(star, regions.star)
```

The dashed outlines are in a second group without a mask.

## API

- `RvgMask.polygon`, `RvgMask.circle`, `RvgMask.box`: add a region in a colour
- `RvgMask.clear`: removes all regions
- `Polygons.regular`: the star's outer and inner corners

## See also

- `lenses/01-masked-background`
