// @name Pinned Bubbles
// @category Separate

// Demonstrates weights in Separate.circles: a bubble with weight Infinity
// stays at its own position, the others are moved apart around it. Click
// a bubble to pin it, click again to release it. The three largest
// bubbles start pinned. Thin lines lead from each bubble's own position
// to where it is now. The bubbles follow their new places with
// Animate.shape.followAll.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Values, Separate, Animate, Svg,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateSample } from "./sample"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const maxRadius   = 32      // radius of the largest size
const padding     = 1
const alpha       = 0.15    // follow: share of the remaining way per frame
const pinnedFirst = 3       // the largest bubbles that start pinned

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-pinned-")
    const canvas = rvg.canvas

    // ─── Instruction label and note ───────────────────────────────────
    const instructions = canvas.text.label("Click a bubble to pin it to its own position · click again to release it", "instructions")
    const note         = canvas.text.label("Pinned bubbles (dark ring) have weight Infinity and stay put; the others make room.", "note")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
        Points.move(Boxes.topLeft(rvg.frame), 20, 60, note)
    })

    // ─── Bubbles: own positions (homes) and separated visuals ─────────
    const sample  = generateSample(7)
    const largest = Math.max(...sample.map(b => b.size))
    const homes: Circle[] = sample.map(() => canvas.shapes.circle())
    const lines   = sample.map(() => canvas.visuals.segment("home-line"))
    const bubbles = sample.map(b => canvas.visuals.circle(["bubble-a", "bubble-b", "bubble-c"][b.group]))
    const targets = sample.map(() => canvas.shapes.circle())
    bubbles.forEach((bubble, i) => Reactive.do([homes[i], bubble], () => {
        Segments.segment(Circles.center(homes[i]), Circles.center(bubble), lines[i])
    }))

    // ─── Pinned: weight Infinity, all others weight 1 ─────────────────
    const weights = sample.map(() => 1)
    sample.map((b, i) => ({ size: b.size, i }))
        .sort((a, b) => b.size - a.size)
        .slice(0, pinnedFirst)
        .forEach(({ i }) => weights[i] = Infinity)

    // ─── Separate ─────────────────────────────────────────────────────
    // Each change is computed from the homes; the first layout is shown
    // at once, after that the bubbles follow their new places.
    let placed = false
    const separate = () => {
        Separate.circles(homes, { padding, weights }, targets)
        if (!placed) targets.forEach((target, i) => Circles.copy(target, bubbles[i]))
        placed = true
        Animate.shape.followAll(bubbles, targets, { alpha })
        bubbles.forEach((bubble, i) =>
            bubble.applyStyleDirective(weights[i] === Infinity ? "@class pinned" : "@class-remove pinned"))
    }
    Reactive.do([rvg.frame], () => {
        // The sample's -1 to 1 square, centred below the note. A new frame
        // size places the bubbles afresh.
        placed = false
        const center = Points.moveDown(Boxes.center(rvg.frame), 30)
        const half   = Math.min(Boxes.width(rvg.frame).value, Boxes.height(rvg.frame).value - 120) / 2
        sample.forEach((b, i) => Circles.circleAt(Points.move(center, b.x * half, b.y * half),
            Values.sqrtScale(b.size, largest, maxRadius), homes[i]))
        separate()
    })

    // ─── Click: pin or release ────────────────────────────────────────
    bubbles.forEach((bubble, i) => Svg.get(bubble).addEventListener("click", () => {
        weights[i] = weights[i] === Infinity ? 1 : Infinity
        separate()
    }))
}
