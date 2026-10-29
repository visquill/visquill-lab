// @name Shrink to Fit
// @category Separate

// Demonstrates shrink in Separate.circlesAlongAxis: bubbles on a timeline are
// stacked inside a band. When the band gets too narrow for them, they are
// either all made smaller by one factor (shrink) or overlap evenly.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Values, Separate, Svg,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateEvents } from "./events"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const axisMargin   = 60
const maxRadius    = 22      // radius of the largest value
const padding      = 1
const minHalfBand  = maxRadius + padding   // the largest bubble fits the band
const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-shrink-to-fit-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the edge of the band · switch what happens when the bubbles don't fit", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Axis, and a band around it with a handle on its top edge ─────
    const axis   = canvas.visuals.segment("axis")
    const band   = canvas.visuals.box("band")
    const handle = canvas.handles.disk("handle")
    const half   = canvas.values.real(140)   // half the height of the band

    Reactive.do([rvg.frame], () => {
        const center = Points.moveDown(Boxes.center(rvg.frame), 40)
        const width  = Boxes.width(rvg.frame).value / 2 - axisMargin
        Segments.segment(Points.moveLeft(center, width), Points.moveRight(center, width), axis)
        Points.moveUp(center, half, handle)
    })
    // On drag: the handle moves only up and down, at least minHalfBand
    // above the axis; its distance to the axis is half the band.
    Reactive.do([handle], () => {
        const center = Segments.midPoint(axis)
        half.value   = Math.max(minHalfBand, center.y - handle.y)
        Points.moveUp(center, half, handle)
    })
    Reactive.do([axis, half], () => {
        const width = Boxes.width(rvg.frame).value - 2 * axisMargin
        Boxes.box(Points.moveUp(Segments.pointAt(axis, 0), half), width, 2 * half.value, band)
    })

    // ─── Bubbles: at their time on the axis, then separated ───────────
    const events  = generateEvents(2)
    const largest = Math.max(...events.map(e => e.value))
    const onAxis: Circle[] = events.map(() => canvas.shapes.circle())
    const bubbles = events.map(() => canvas.visuals.circle("bubble"))
    const shrink  = canvas.values.bool(true)
    const scale   = canvas.text.label("", "scale")

    Reactive.do([axis, half, shrink], () => {
        events.forEach((e, i) => {
            // Values.sqrtScale: the area of a bubble is proportional to its value.
            const radius = Values.sqrtScale(e.value, largest, maxRadius)
            Circles.circleAt(Segments.pointAt(axis, e.time), radius, onAxis[i])
        })
        const center = Segments.midPoint(axis)
        const placed = Separate.circlesAlongAxis(onAxis, "x", {
            padding,
            min:     center.y - half.value,
            max:     center.y + half.value,
            shrink:  shrink.value,
        })
        placed.forEach((c, i) => Circles.copy(c, bubbles[i]))

        // All radii are scaled by the same factor: read it off one bubble.
        const factor = Circles.radius(placed[0]).value / Circles.radius(onAxis[0]).value
        scale.value  = shrink.value ? `bubbles at ${Math.round(factor * 100)} %` : ""
        Points.moveDown(Segments.pointAt(axis, 1), half.value + 20, scale)
    })

    // ─── Buttons: shrink / overlap ────────────────────────────────────
    const title   = canvas.text.label("too narrow", "row-title")
    const buttons = [
        { box: canvas.visuals.box("button"), label: canvas.text.label("shrink",  "button-label") },
        { box: canvas.visuals.box("button"), label: canvas.text.label("overlap", "button-label") },
    ]
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 55)
        Points.move(left, 0, buttonHeight / 2, title)
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(left, 100 + i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
    })
    const select = (on: boolean) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = (i === 0) === on ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        shrink.value = on
    }
    Svg.get(buttons[0].box).addEventListener("click", () => select(true))
    Svg.get(buttons[1].box).addEventListener("click", () => select(false))
    select(true)
}
