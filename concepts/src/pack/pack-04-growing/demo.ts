// @name Growing Packing
// @category Pack

// Demonstrates Pack.circlesAround as bubbles come in one after another:
// each step packs the bubbles shown so far again, in the order they came
// (order "given"). Each newcomer is added on the outside; the bubbles
// placed before it keep their places. The packing is moved so that the
// first bubble stays at the centre, and a new bubble grows at its place
// with Animate.shape.followAll. The loop runs on Animate.progress.repeat.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Shapes, Values, Pack, Animate,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateValues } from "./values"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const bubbleCount = 80
const maxRadius   = 40      // radius of the largest value
const padding     = 2
const alpha       = 0.15    // follow: share of the remaining way per frame
const stepTime    = 150     // ms between two bubbles
const holdTime    = 3000    // ms with all bubbles shown before the loop starts over

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-pack-growing-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Bubbles come in one after another and are packed around the first", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Bubbles: sizes, packed targets, visuals ──────────────────────
    const values  = generateValues(9, bubbleCount)
    const largest = Math.max(...values)
    const sizes: Circle[] = values.map(value => Circles.circleAt([0, 0], Values.sqrtScale(value, largest, maxRadius)))
    const targets = values.map(() => canvas.shapes.circle())
    const bubbles = values.map((_, i) => canvas.visuals.circle(`bubble-${i % 3}`))
    const counter = canvas.text.label("", "counter")
    Reactive.do([rvg.frame], () => {
        Points.move(Boxes.bottomLeft(rvg.frame), 20, -20, counter)
    })

    // ─── One step: pack the first `count` bubbles ─────────────────────
    let shown = 0
    const show = (count: number) => {
        const center = Points.moveDown(Boxes.center(rvg.frame), 20)
        if (count < shown) {
            // The loop starts over: all bubbles shrink to nothing.
            bubbles.forEach(bubble => Circles.circleAt(center, 0, bubble))
            shown = 0
        }
        Pack.circlesAround(sizes.slice(0, count), center, { padding, order: "given" }, targets.slice(0, count))
        // The first bubble stays at the centre: the packing grows around
        // it instead of being re-centred at each step.
        const first  = Circles.center(targets[0])
        const offset = { x: center.x - first.x, y: center.y - first.y }
        targets.slice(0, count).forEach(target => Shapes.moveBy(target, offset, target))
        // A newcomer starts as a dot at its place and grows there.
        for (let i = shown; i < count; i++) Circles.circleAt(Circles.center(targets[i]), 0, bubbles[i])
        shown = count
        Animate.shape.followAll(bubbles.slice(0, count), targets.slice(0, count), { alpha })
        counter.value = `${count} / ${bubbleCount}`
    }

    // ─── Loop: one bubble per step, then hold ─────────────────────────
    const loop = bubbleCount * stepTime + holdTime
    Animate.progress.repeat(loop, t => {
        const count = Math.min(bubbleCount, 1 + Math.floor(t * loop / stepTime))
        if (count !== shown) show(count)
    })
}
