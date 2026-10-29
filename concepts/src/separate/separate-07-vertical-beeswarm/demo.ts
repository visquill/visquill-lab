// @name Vertical Beeswarm
// @category Separate

// Demonstrates Separate.circles in an animation: blobs rise and sink along
// a vertical axis, and in every frame Separate.circles moves them sideways
// so that they don't overlap. The last frame's layout is passed as
// previous, and the blobs follow their places with Animate.shape.followAll,
// so they flow around each other instead of jumping. Larger blobs are
// placed first and weigh more, so they stay nearer the axis.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Separate, Animate, Svg,
    type Circle, type RvgAnimation,
} from "@visquill/visquill-gdk"
import { generateBlobs } from "./sample"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const axisMargin   = 70      // from the frame top and bottom to the axis ends
const minRadius    = 6
const maxRadius    = 30
const padding      = 2
const alpha        = 0.12    // follow: share of the remaining way per frame
const blobCount    = 32
const loop         = 40000   // ms; one loop of the animation, then it repeats
const buttonWidth  = 70
const buttonHeight = 24

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-vertical-beeswarm-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("The blobs rise and sink · pause and play", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Vertical axis through the middle, from bottom to top ─────────
    const axis = canvas.visuals.segment("axis")
    Reactive.do([rvg.frame], () => {
        const bottom = Points.moveUp(Segments.midPoint(Boxes.bottomSide(rvg.frame)), axisMargin)
        const top    = Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), axisMargin + 30)
        Segments.segment(bottom, top, axis)
    })

    // ─── Blobs ────────────────────────────────────────────────────────
    // Largest first: the circles are placed in list order, so the large
    // blobs get the places near the axis.
    const blobs   = generateBlobs(11, blobCount).sort((a, b) => b.size - a.size)
    const circles = blobs.map(b => canvas.visuals.circle(`blob-${b.color}`))
    const radii   = blobs.map(b => minRadius + (maxRadius - minRadius) * b.size)
    // Weights: a larger blob moves less, so the large ones stay near the axis.
    const weights = radii.map(r => r * r)
    const onAxis: Circle[] = blobs.map(() => canvas.shapes.circle())
    const targets = blobs.map(() => canvas.shapes.circle())
    let placed = false

    // Progress t of the loop (0 to 1): each blob at its height on the axis,
    // then all moved sideways into the targets. From the second frame on,
    // the last layout is the previous one: the blobs keep their order from
    // left to right. The visible blobs follow the targets.
    const place = (t: number) => {
        blobs.forEach((b, i) => {
            const height = b.center + b.swing * Math.sin(2 * Math.PI * (b.turns * t + b.phase))
            Circles.circleAt(Segments.pointAt(axis, height), radii[i], onAxis[i])
        })
        Separate.circlesAlongAxis(onAxis, "y", {
            padding,
            weights,
            previous: placed ? { circles: targets, keep: "order" } : undefined,
        }, targets)
        if (!placed) targets.forEach((target, i) => Circles.copy(target, circles[i]))
        placed = true
        Animate.shape.followAll(circles, targets, { alpha })
    }

    // ─── Animation, with pause and play ───────────────────────────────
    let progress = 0
    let animation: RvgAnimation | null = null
    const play = () => {
        const start = progress
        animation = Animate.progress.repeat(loop, t => {
            progress = (start + t) % 1
            place(progress)
        })
    }
    Reactive.do([axis], () => place(progress))

    const button = canvas.visuals.box("button")
    const label  = canvas.text.label("pause", "button-label")
    Reactive.do([rvg.frame], () => {
        Boxes.box(Points.move(Boxes.topLeft(rvg.frame), 20, 55), buttonWidth, buttonHeight, button)
        Boxes.center(button, label)
    })
    Svg.get(button).addEventListener("click", () => {
        if (animation) {
            animation.cancel()
            animation   = null
            label.value = "play"
        } else {
            play()
            label.value = "pause"
        }
    })
    play()
}
