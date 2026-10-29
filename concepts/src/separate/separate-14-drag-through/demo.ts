// @name Drag Through a Crowd
// @category Separate

// Demonstrates Separate.circles with previous while one circle moves:
// bubbles in three clusters are moved apart in any direction. Drag a
// bubble into another cluster: its own position moves with the pointer,
// and on its way it passes the other bubbles instead of pushing them
// ahead. Thin lines lead from each bubble's own position to where it is
// now. The bubbles follow their new places with Animate.shape.followAll.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Values, Separate, Animate, Svg,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateSample } from "./sample"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const maxRadius    = 22      // radius of the largest size
const padding      = 1
const alpha        = 0.15    // follow: share of the remaining way per frame
const buttonWidth  = 70
const buttonHeight = 24

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-drag-through-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag a bubble into another cluster", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Bubbles: own positions (homes) and separated visuals ─────────
    const sample  = generateSample(3)
    const largest = Math.max(...sample.map(b => b.size))
    const homes: Circle[] = sample.map(() => canvas.shapes.circle())
    const lines   = sample.map(() => canvas.visuals.segment("home-line"))
    const bubbles = sample.map(b => canvas.visuals.circle(["bubble-a", "bubble-b", "bubble-c"][b.group]))
    const targets = sample.map(() => canvas.shapes.circle())
    bubbles.forEach((bubble, i) => Reactive.do([homes[i], bubble], () => {
        Segments.segment(Circles.center(homes[i]), Circles.center(bubble), lines[i])
    }))

    // ─── Separate ─────────────────────────────────────────────────────
    // Every step starts from the last layout: the bubbles keep their
    // arrangement where nothing pushes, and pass each other where the
    // homes ask for it.
    // The bubble being dragged weighs far more than the others: it stays
    // under the pointer, and the others make room for it.
    let placed  = false
    let dragged = -1
    const place = () => {
        const weights = homes.map((_, i) => i === dragged ? Infinity : 1)
        Separate.circles(homes, { padding, weights, previous: placed ? targets : undefined }, targets)
        // The first layout is shown at once; after that the bubbles
        // follow their new places.
        if (!placed) targets.forEach((target, i) => Circles.copy(target, bubbles[i]))
        placed = true
        Animate.shape.followAll(bubbles, targets, { alpha })
    }

    // The sample's -1 to 1 square, centred below the button. A new frame
    // size or a reset puts every bubble back to its own position.
    const reset = () => {
        placed = false
        const center = Points.moveDown(Boxes.center(rvg.frame), 30)
        const half   = Math.min(Boxes.width(rvg.frame).value, Boxes.height(rvg.frame).value - 120) / 2
        sample.forEach((b, i) => Circles.circleAt(Points.move(center, b.x * half, b.y * half),
            Values.sqrtScale(b.size, largest, maxRadius), homes[i]))
        place()
    }
    Reactive.do([rvg.frame], reset)

    // ─── Drag: one hidden handle for all bubbles ──────────────────────
    // A press on a bubble starts the drag; the handle's position becomes
    // that bubble's own position.
    const drag  = canvas.handles.disk("drag")
    bubbles.forEach((bubble, i) => Svg.get(bubble).addEventListener("pointerdown", () => {
        dragged = i
        bubble.applyStyleDirective("@class active")
        drag.active.value = true
    }))
    Reactive.do([drag], () => {
        if (dragged < 0 || !drag.active.value) return
        Circles.circleAt(drag, Circles.radius(homes[dragged]), homes[dragged])
        place()
    })
    window.addEventListener("pointerup", () => {
        if (dragged >= 0) bubbles[dragged].applyStyleDirective("@class-remove active")
        dragged = -1
    })

    // ─── Button: reset ────────────────────────────────────────────────
    const button = canvas.visuals.box("button")
    const label  = canvas.text.label("reset", "button-label")
    Reactive.do([rvg.frame], () => {
        Boxes.box(Points.move(Boxes.topLeft(rvg.frame), 20, 55), buttonWidth, buttonHeight, button)
        Boxes.center(button, label)
    })
    Svg.get(button).addEventListener("click", reset)
}
