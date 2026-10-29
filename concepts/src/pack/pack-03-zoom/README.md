# Zoomable Packing

The shop from `pack-02-groups`, packed once inside a viewport. Click a department to zoom into it; its products show
their names and sales. Click the background or "overview" to zoom back out.

## How it works

The products are packed with `groups` in world units around (0, 0). A click fits the department's outline into the
viewport and animates the viewport's origin there:

```ts
const target = Fits.circleInBox(circle, viewport.boundary)
Animate.pin.easedAt(viewport.origin, target, Boxes.center(viewport.boundary), duration)
```

- `Fits.circleInBox`: the origin pin that shows a circle as large as possible in a box.
- `Animate.pin.easedAt`: eases the origin to that pin.

The shop's outline is `Circles.enclosing` of the department outlines, not of the bubbles, so no outline sticks out.
Product labels have a font size in world units and are shown only where the text fits into the bubble.

## Notes

The shop is made up (`shop.ts`). Panning and zooming with the mouse also work.

## API

- `Pack.circlesAround`: packs circles around a point, here with `groups`
- `Circles.enclosing`: outlines of departments and of the shop
- `Fits.circleInBox`, `Animate.pin.easedAt`: the zoom

## See also

- `pack/pack-02-groups`
- `viewport/04-animated-focus`
