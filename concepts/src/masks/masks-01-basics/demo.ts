// @name Mask Basics
// @category Masks

// Demonstrates the mask of a group: a white region shows the group's
// content, black hides it, grey shows it faintly. Regions are painted in
// the order they are added, so a later region covers an earlier one. The
// buttons build the mask step by step: each step clears it and adds the
// regions again. Dashed outlines show where the regions lie.

import {
    VisQuill, Reactive, Boxes, Points, Circles, Pins, Polygons, Svg,
    type Box, type Circle, type Polygon,
} from "@visquill/visquill-gdk"
import "./styles.css"

// ─── Layout ───────────────────────────────────────────────────────────────
const dotSpacing  = 22
const columns     = 64
const rows        = 40
const dotRadius   = 4
const starRadius  = 170
const starInner   = 0.45    // inner corners of the star, as a share of its radius
const holeRadius  = 60
const bandHeight  = 70

const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-masks-basics-")
    const canvas = rvg.canvas

    // ─── The masked group: a tinted background with dots ──────────────
    const content    = canvas.layer()
    const background = content.visuals.box("background")
    const dots       = Array.from({ length: columns * rows }, (_, i) =>
        content.visuals.circle(Math.floor(i / columns) % 2 === 0 ? "dot-a" : "dot-b"))
    Reactive.do([rvg.frame], () => {
        Boxes.copy(rvg.frame, background)
        const topLeft = Points.move(Boxes.center(rvg.frame), -columns * dotSpacing / 2, -rows * dotSpacing / 2)
        dots.forEach((dot, i) =>
            Circles.circleAt(Points.move(topLeft, (i % columns) * dotSpacing, Math.floor(i / columns) * dotSpacing), dotRadius, dot))
    })

    // ─── The regions' shapes: a star, a circle on a handle, a band ────
    const star   = canvas.shapes.polygon()
    const hole   = canvas.shapes.circle()
    const band   = canvas.shapes.box()
    const handle = canvas.handles.disk("handle")
    Reactive.do([rvg.frame], () => {
        const center = Boxes.center(rvg.frame)
        // Outer corners from a pin pointing up, inner corners from a
        // shorter pin turned by half a corner.
        const tip   = Pins.fromSegment(center, Points.moveUp(center, starRadius))
        const outer = Polygons.regular(tip, 5)
        const inner = Polygons.regular(Pins.rotateBy(Pins.scaleBy(tip, starInner), Math.PI / 5), 5)
        Polygons.polygon(outer.elements.flatMap((p, i) => [p, inner.at(i)]), star)
        Boxes.box(Points.move(Boxes.topLeft(rvg.frame), 0, center.y + 60), Boxes.width(rvg.frame), bandHeight, band)
        Points.move(center, 70, 50, handle)
    })
    Reactive.do([handle], () => {
        Circles.circleAt(handle, holeRadius, hole)
    })

    // ─── Outlines and names of the regions, not masked ────────────────
    const outlines    = canvas.layer()
    const starOutline = outlines.visuals.polygon("outline")
    const holeOutline = outlines.visuals.circle("outline")
    const bandOutline = outlines.visuals.box("outline")
    const starName    = outlines.text.label("white", "region-name")
    const holeName    = outlines.text.label("black", "region-name")
    const bandName    = outlines.text.label("grey", "region-name")

    // ─── The mask ─────────────────────────────────────────────────────
    // The regions of the current step; one reaction copies the shapes
    // into whichever regions exist.
    let regions: { star?: Polygon, hole?: Circle, band?: Box } = {}
    const update = () => {
        if (regions.star) Polygons.copy(star, regions.star)
        if (regions.hole) Circles.copy(hole, regions.hole)
        if (regions.band) Boxes.copy(band, regions.band)
        Polygons.copy(star, starOutline)
        Circles.copy(hole, holeOutline)
        Boxes.copy(band, bandOutline)
        Points.moveUp(Polygons.pointAt(star, 0), 14, starName)
        Points.moveDown(Circles.center(hole), holeRadius + 14, holeName)
        Points.move(Boxes.topLeft(band), 20, bandHeight / 2, bandName)
    }
    Reactive.do([star, hole, band], update)

    // ─── Buttons: the mask step by step ───────────────────────────────
    const steps   = ["none", "white", "+ black", "+ grey"]
    const notes   = [
        "No regions: the group is not masked, all of it is shown.",
        "A white star: only the part inside the star is shown.",
        "A black circle on top: it hides what lies inside it, also inside the star.",
        "A grey band on top: under it, everything shows faintly, outside the star and inside the black circle too.",
    ]
    const title   = canvas.text.label("mask", "row-title")
    const buttons = steps.map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }))
    const note    = canvas.text.label("", "note")
    const instructions = canvas.text.label("Drag the handle to move the circle", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.move(Boxes.topLeft(rvg.frame), Boxes.width(rvg.frame).value / 2, 24, instructions)
        const rowLeft = Points.move(Boxes.bottomLeft(rvg.frame), 20, -70)
        Points.move(rowLeft, 0, buttonHeight / 2, title)
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(rowLeft, 50 + i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
        Points.move(rowLeft, 50, buttonHeight + 16, note)
    })

    const select = (step: number) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = i === step ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        note.value = notes[step]
        // Start over and add the regions in order: the last one is on top.
        content.mask.clear()
        regions = {
            star: step >= 1 ? content.mask.polygon("white") : undefined,
            hole: step >= 2 ? content.mask.circle("black") : undefined,
            band: step >= 3 ? content.mask.box("grey") : undefined,
        }
        starOutline.mounted.value = starName.mounted.value = step >= 1
        holeOutline.mounted.value = holeName.mounted.value = step >= 2
        bandOutline.mounted.value = bandName.mounted.value = step >= 3
        update()
    }
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    select(1)
}
