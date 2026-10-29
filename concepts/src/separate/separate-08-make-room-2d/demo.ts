// @name Make Room in 2-D
// @category Separate

// Demonstrates Separate.circles with an obstacle: bubbles in three
// clusters are moved apart in any direction, and make room for a disc
// that is dragged through them. Thin lines lead from each bubble's own
// position to where it is now. Each drag step starts from the last layout
// ("previous") or from the bubbles' own positions ("fresh"). The bubbles
// follow their new places with Animate.shape.followAll.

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
const discRadius   = 55
const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-make-room-2d-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the disc through the bubbles · switch where each step starts", "instructions")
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
    let placed = false
    Reactive.do([rvg.frame], () => {
        // The sample's -1 to 1 square, centred below the buttons. A new
        // frame size places the bubbles afresh.
        placed = false
        const center = Points.moveDown(Boxes.center(rvg.frame), 40)
        const half   = Math.min(Boxes.width(rvg.frame).value, Boxes.height(rvg.frame).value - 140) / 2
        sample.forEach((b, i) => Circles.circleAt(Points.move(center, b.x * half, b.y * half),
            Values.sqrtScale(b.size, largest, maxRadius), homes[i]))
    })

    // ─── The disc: a handle with a circle around it ───────────────────
    const discVisual = canvas.visuals.circle("disc")
    const disc       = canvas.handles.disk("handle")
    const obstacle   = canvas.shapes.circle()
    Reactive.do([rvg.frame], () => {
        // At the start, the disc waits left of the bubbles.
        Points.move(Boxes.center(rvg.frame), -Boxes.width(rvg.frame).value / 2 + 80, 40, disc)
    })
    Reactive.do([disc], () => {
        Circles.circleAt(disc, discRadius, obstacle)
        Circles.copy(obstacle, discVisual)
    })

    // ─── Separate ─────────────────────────────────────────────────────
    // A drag step starts from the last layout, or, with "fresh", from the
    // homes.
    const modes = ["previous", "fresh"] as const
    const mode  = canvas.values.real(0)
    Reactive.do([rvg.frame, disc, mode], () => {
        const keep = modes[mode.value] === "previous" && placed
        Separate.circles(homes, {
            padding,
            obstacles: [obstacle],
            previous:  keep ? targets : undefined,
        }, targets)
        // The first layout is shown at once; after that the bubbles
        // follow the new places, so a step that rearranges them flows.
        if (!placed) targets.forEach((target, i) => Circles.copy(target, bubbles[i]))
        placed = true
        Animate.shape.followAll(bubbles, targets, { alpha })
    })

    // ─── Buttons: previous / fresh ────────────────────────────────────
    const title   = canvas.text.label("start", "row-title")
    const buttons = modes.map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }))
    const note    = canvas.text.label("", "note")
    const notes = [
        "Each step starts from the last layout: the bubbles move aside and keep their neighbours.",
        "Each step starts from the bubbles' own positions: bubbles can jump around the disc.",
    ]
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 55)
        Points.move(left, 0, buttonHeight / 2, title)
        Points.move(left, 60, buttonHeight + 16, note)
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(left, 60 + i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
    })
    const select = (index: number) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        note.value = notes[index]
        mode.value = index
    }
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    select(0)
}
