// @name Beeswarm
// @category Separate

// Demonstrates Separate.circles: dots at their value on an axis are moved
// off the axis, as little as possible, until they don't overlap. The axis
// can be tilted: the dots move along its normal.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Vectors, Circles, Separate, Svg,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateSample } from "./sample"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const axisMargin   = 80      // from the frame sides to the axis ends
const dotRadius    = 5
const dotPadding   = 1
const endLabelGap  = 22      // from the axis ends to the "0" and "100" labels
const buttonWidth  = 80
const buttonHeight = 24
const buttonGap    = 6

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-beeswarm-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the axis ends to tilt the axis · switch the side and what the dots keep", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Axis between two handles ─────────────────────────────────────
    const start = canvas.handles.disk("handle")
    const end   = canvas.handles.disk("handle")
    const axis  = canvas.visuals.segment("axis")
    const zero  = canvas.text.label("0", "end-label")
    const full  = canvas.text.label("100", "end-label")

    let center: { x: number, y: number } | null = null
    Reactive.do([rvg.frame], () => {
        // On resize, move the axis with the centre of the frame.
        const next = Points.moveDown(Boxes.center(rvg.frame), 40)
        if (center) {
            Points.move(start, next.x - center.x, next.y - center.y, start)
            Points.move(end,   next.x - center.x, next.y - center.y, end)
        } else {
            const half = Boxes.width(rvg.frame).value / 2 - axisMargin
            Points.moveLeft(next, half, start)
            Points.moveRight(next, half, end)
        }
        center = next
    })
    Reactive.do([start, end], () => {
        Segments.segment(start, end, axis)
        const direction = Vectors.normalize(Vectors.direction(start, end))
        Points.translate(start, Vectors.scale(direction, -endLabelGap), zero)
        Points.translate(end,   Vectors.scale(direction,  endLabelGap), full)
    })

    // ─── Dots: at their value on the axis, then separated ─────────────
    const seed   = canvas.values.real(3)
    const side   = canvas.values.bool(true)   // true: both sides
    let sample   = generateSample(seed.value)
    const onAxis: Circle[] = sample.map(() => canvas.shapes.circle())
    const dots   = sample.map(v => canvas.visuals.circle(v.group === 0 ? "dot-a" : "dot-b"))

    // How the dots follow the last layout: keep their order across the
    // axis, keep only their sides, or none (placed fresh). At the start
    // there is no last layout.
    const modes = ["order", "sides", "fresh"] as const
    const mode  = canvas.values.real(0)
    let placed = false
    Reactive.do([start, end, seed, side, mode], () => {
        sample.forEach((v, i) => {
            Circles.circleAt(Segments.pointAt(axis, v.value / 100), dotRadius, onAxis[i])
        })
        // The dots move across the axis; "left" is the left of its
        // direction (up for an axis from left to right).
        const keep = modes[mode.value]
        Separate.circlesAlongAxis(onAxis, Vectors.direction(start, end), {
            padding:  dotPadding,
            side:     side.value ? "both" : "left",
            previous: keep !== "fresh" && placed ? { circles: dots, keep } : undefined,
        }, dots)
        placed = true
    })

    // ─── Buttons: side, new sample ────────────────────────────────────
    const title   = canvas.text.label("side", "row-title")
    const buttons = [
        { name: "both",       box: canvas.visuals.box("button"), label: canvas.text.label("both",       "button-label") },
        { name: "one side",   box: canvas.visuals.box("button"), label: canvas.text.label("one side",   "button-label") },
        { name: "new sample", box: canvas.visuals.box("button"), label: canvas.text.label("new sample", "button-label") },
    ]
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 55)
        Points.move(left, 0, buttonHeight / 2, title)
        buttons.forEach(({ box, label }, i) => {
            const x = 60 + i * (buttonWidth + buttonGap) + (i === 2 ? 3 * buttonGap : 0)
            Boxes.box(Points.moveRight(left, x), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
    })
    const select = (both: boolean) => {
        buttons.slice(0, 2).forEach(({ box, label }, i) => {
            const directive = (i === 0) === both ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        side.value = both
    }
    Svg.get(buttons[0].box).addEventListener("click", () => select(true))
    Svg.get(buttons[1].box).addEventListener("click", () => select(false))
    Svg.get(buttons[2].box).addEventListener("click", () => {
        // Same number of values per group, so the dots can stay.
        sample = generateSample(seed.value + 1)
        seed.value = seed.value + 1
    })
    select(true)

    // ─── Buttons: order / sides / fresh ───────────────────────────────
    const keepTitle   = canvas.text.label("keep", "row-title")
    const keepButtons = modes.map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }))
    const note        = canvas.text.label("", "note")
    const notes = [
        "Each dot keeps its order across the axis: no dot passes another.",
        "Each dot stays on its side of the axis and moves back when there is room.",
        "Every change places all dots anew, so dots can jump to the other side.",
    ]
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 55 + buttonHeight + 10)
        Points.move(left, 0, buttonHeight / 2, keepTitle)
        keepButtons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(left, 60 + i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
        Points.move(left, 60, buttonHeight + 16, note)
    })
    const selectMode = (index: number) => {
        keepButtons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        note.value = notes[index]
        mode.value = index
    }
    keepButtons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => selectMode(i)))
    selectMode(0)
}
