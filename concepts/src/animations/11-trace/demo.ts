// @name Trace a Route
// @category Animations

// Demonstrates Animate.shape.trace: a polyline shows a growing, shrinking or
// moving part of a route. The options from and to are the visible intervals
// at the start and at the end, as ratios of the route length.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Polylines, Animate, Svg,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const buttonWidth  = 110
const buttonHeight = 26
const buttonGap    = 8
const buttonTop    = 60
const duration     = 2000

// Control points of the route, relative to the centre of the frame.
// Polylines.smooth rounds the corners.
const controlPoints = [
    [-330,  60], [-230, -110], [-90, 90], [30, -120], [150, 100], [260, -60], [330, 40],
]

// ─── Presets: visible part at the start (from) and at the end (to) ────────
const presets = [
    { name: "Draw",          from: [0, 0],     to: [0, 1] },
    { name: "From the end",  from: [1, 1],     to: [0, 1] },
    { name: "From the middle", from: [0.5, 0.5], to: [0, 1] },
    { name: "Erase",         from: [0, 1],     to: [1, 1] },
    { name: "Run a piece",   from: [0, 0.2],   to: [0.8, 1] },
]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-trace-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Pick a preset to trace the route", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Route and traced line ────────────────────────────────────────
    const route = canvas.visuals.polyline("route")
    const line  = canvas.visuals.polyline("line")
    const code  = canvas.text.label("", "code")

    Reactive.do([rvg.frame], () => {
        const center = Boxes.center(rvg.frame)
        Polylines.smooth(controlPoints.map(([x, y]) => Points.move(center, x, y)), 4, route)
        Points.moveDown(center, 190, code)
    })

    // ─── Buttons ──────────────────────────────────────────────────────
    const buttons = presets.map(preset => ({
        box:   canvas.visuals.box("button"),
        label: canvas.text.label(preset.name, "button-label"),
    }))
    Reactive.do([rvg.frame], () => {
        const rowWidth = presets.length * buttonWidth + (presets.length - 1) * buttonGap
        const start    = Points.move(Segments.midPoint(Boxes.topSide(rvg.frame)), -rowWidth / 2, buttonTop)
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(start, i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
    })

    const select = (index: number) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        const { from, to } = presets[index]
        code.value = `from: [${from.join(", ")}], to: [${to.join(", ")}]`
        // A new trace of the same line replaces the running one.
        Animate.shape.trace(line, route, duration, { from, to })
    }
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    select(0)
}
