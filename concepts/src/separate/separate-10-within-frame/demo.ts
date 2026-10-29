// @name Within a Frame
// @category Separate

// Demonstrates the area option of Separate.circles: bubbles are moved
// apart and kept inside a box, a circle, a triangle or a hexagon. Drag the handle to
// resize the area. When the bubbles don't fit, they keep their size and
// overlap where they press on each other. Thin lines lead from each
// bubble's own position to where it is now. The bubbles follow their new places with
// Animate.shape.followAll.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Polygons, Pins, Values, Separate, Animate, Svg,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateSample } from "./sample"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const bubbleCount  = 60
const maxRadius    = 28      // radius of the largest size
const padding      = 1
const alpha        = 0.15    // follow: share of the remaining way per frame
const minHalf      = 30      // smallest half width and height of the area
const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-within-frame-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the handle to resize the area · switch its shape", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── The area: centred, its corner at the handle ──────────────────
    const center      = canvas.values.point()
    const corner      = canvas.handles.disk("handle")
    const areaPolygon = canvas.visuals.polygon("area")
    const areaCircle  = canvas.visuals.circle("area")
    let placed = false
    Reactive.do([rvg.frame], () => {
        // A new frame size places the bubbles afresh.
        placed = false
        Points.moveDown(Boxes.center(rvg.frame), 60, center)
        Points.move(center, 120, 80, corner)
    })

    // ─── Bubbles: own positions (homes) and separated visuals ─────────
    const sample  = generateSample(8, bubbleCount)
    const largest = Math.max(...sample.map(b => b.size))
    const homes: Circle[] = sample.map(() => canvas.shapes.circle())
    const lines   = sample.map(() => canvas.visuals.segment("home-line"))
    const bubbles = sample.map(b => canvas.visuals.circle(["bubble-a", "bubble-b", "bubble-c"][b.group]))
    const targets = sample.map(() => canvas.shapes.circle())
    bubbles.forEach((bubble, i) => Reactive.do([homes[i], bubble], () => {
        Segments.segment(Circles.center(homes[i]), Circles.center(bubble), lines[i])
    }))

    // ─── Separate inside the area ─────────────────────────────────────
    const shapes = ["box", "circle", "triangle", "hexagon"] as const
    const shape  = canvas.values.real(0)
    Reactive.do([center, corner, shape], () => {
        // The handle sets the half width and height of the box and the
        // triangle (it sits on their lower right corner), the radius of
        // the circle (it sits on its rim) and a corner of the hexagon.
        const halfW = Math.max(minHalf, Math.abs(corner.x - center.x))
        const halfH = Math.max(minHalf, Math.abs(corner.y - center.y))
        const left = center.x - halfW, right = center.x + halfW, top = center.y - halfH, bottom = center.y + halfH
        const kind   = shapes[shape.value]
        const radius = Math.max(minHalf, Points.distanceToPoint(center, corner).value)
        if (kind === "circle") Circles.circleAt(center, radius, areaCircle)
        // The hexagon has a corner at the handle and turns with it.
        else if (kind === "hexagon") Polygons.regular(Pins.withLength(Pins.fromSegment(center, corner), radius), 6, areaPolygon)
        else Polygons.polygon(kind === "box"
            ? [{ x: left, y: top }, { x: right, y: top }, { x: right, y: bottom }, { x: left, y: bottom }]
            : [{ x: center.x, y: top }, { x: right, y: bottom }, { x: left, y: bottom }], areaPolygon)
        areaCircle.applyStyleDirective(kind === "circle" ? "@class-remove hidden" : "@class hidden")
        areaPolygon.applyStyleDirective(kind === "circle" ? "@class hidden" : "@class-remove hidden")

        // The homes spread wider than the area, so the area pulls them in.
        const spread = Math.min(Boxes.width(rvg.frame).value / 2 - 40, Boxes.height(rvg.frame).value / 2 - 80)
        sample.forEach((b, i) => Circles.circleAt(Points.move(center, b.x * spread, b.y * spread),
            Values.sqrtScale(b.size, largest, maxRadius), homes[i]))
        Separate.circles(homes, {
            padding,
            within:   kind === "circle" ? { circle: areaCircle } : { polygon: areaPolygon },
            previous: placed ? targets : undefined,
        }, targets)
        // The first layout is shown at once; after that the bubbles
        // follow the new places, so a step that rearranges them flows.
        if (!placed) targets.forEach((target, i) => Circles.copy(target, bubbles[i]))
        placed = true
        Animate.shape.followAll(bubbles, targets, { alpha })
    })

    // ─── Buttons: area shape ──────────────────────────────────────────
    const title   = canvas.text.label("area", "row-title")
    const buttons = shapes.map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }))
    const note    = canvas.text.label("When the bubbles don't fit, they keep their size and overlap.", "note")
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 55)
        Points.move(left, 0, buttonHeight / 2, title)
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(left, 80 + i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
        Points.move(left, 80, buttonHeight + 16, note)
    })
    const select = (index: number) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        shape.value = index
    }
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    select(0)
}
