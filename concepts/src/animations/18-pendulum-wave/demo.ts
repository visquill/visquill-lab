// @name Pendulum Wave
// @category Animations

// Demonstrates Animate.progress.repeat: fifteen pendulums, seen from above,
// swing with slightly different periods. Each is one repeat with alternate
// and easeInOutSine, which is exactly the motion of a pendulum. They drift
// into waves and line up again after one full cycle.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Values, Animate, EasingFunctions, Svg,
    type RvgAnimation,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const pendulumCount = 15
const spacing       = 40
const swing         = 120     // largest distance of a bob from its rest line
const bobRadius     = 11
const buttonWidth   = 100
const buttonHeight  = 26
const buttonTop     = 60
const barBottom     = 60      // distance of the cycle bar from the bottom

// ─── Periods ──────────────────────────────────────────────────────────────
// In one cycle the longest pendulum swings 20 times, each next one once more.
// After the cycle all of them are back where they started.
const cycle   = 30000
const periods = Array.from({ length: pendulumCount }, (_, n) => cycle / (20 + n))

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-pendulum-wave-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Fifteen pendulums seen from above · they line up again every 30 s", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Rest positions: the bar the pendulums hang from ──────────────
    const rests = Array.from({ length: pendulumCount }, () => canvas.values.point())
    const bar = canvas.visuals.segment("bar")
    Reactive.do([rvg.frame], () => {
        const center = Points.moveDown(Boxes.center(rvg.frame), 10)
        const half   = (pendulumCount - 1) / 2 * spacing
        rests.forEach((rest, n) => Points.move(center, (n - (pendulumCount - 1) / 2) * spacing, 0, rest))
        Segments.segment(Points.moveLeft(center, half + spacing), Points.moveRight(center, half + spacing), bar)
    })

    // ─── Pendulums: a string from the bar and a bob ───────────────────
    const strings = rests.map(() => canvas.visuals.segment("string"))
    const bobs    = rests.map(() => canvas.visuals.circle("bob"))

    // Progress 0 … 1 of one swing → the bob from one side to the other.
    const place = (n: number, progress: number) => {
        const bob = Points.moveDown(rests[n], Values.lerp(-swing, swing, progress).value)
        Segments.segment(rests[n], bob, strings[n])
        Circles.circleAt(bob, bobRadius, bobs[n])
    }

    // ─── Cycle bar: how far the 30 s cycle has run ────────────────────
    const track    = canvas.visuals.segment("track")
    const progress = canvas.visuals.segment("progress")
    const cycleLabel = canvas.text.label("", "cycle-label")
    Reactive.do([rvg.frame], () => {
        const mid  = Points.moveUp(Segments.midPoint(Boxes.bottomSide(rvg.frame)), barBottom)
        const half = (pendulumCount - 1) / 2 * spacing
        Segments.segment(Points.moveLeft(mid, half), Points.moveRight(mid, half), track)
        Points.moveUp(mid, 22, cycleLabel)
    })
    const showCycle = (t: number, count: number) => {
        Segments.segment(track.at(0), Points.placeOnSegment(track.at(0), track.at(1), t), progress)
        cycleLabel.value = `cycle ${count + 1} · ${(t * cycle / 1000).toFixed(1)} s of 30 s`
    }

    // ─── Start: one repeat per pendulum, one for the cycle bar ────────
    let animations: RvgAnimation[] = []
    const start = () => {
        animations.forEach(a => a.cancel())
        animations = periods.map((period, n) =>
            // One cycle of the repeat is one swing: half a period, back and forth.
            Animate.progress.repeat(period / 2, t => place(n, t), {
                alternate: true,
                easing:    EasingFunctions.easeInOutSine,
            }))
        animations.push(Animate.progress.repeat(cycle, showCycle))
    }

    // ─── Restart button ───────────────────────────────────────────────
    const button = canvas.visuals.box("button")
    const label  = canvas.text.label("Restart", "button-label")
    Reactive.do([rvg.frame], () => {
        const topMid = Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), buttonTop)
        Boxes.box(Points.moveLeft(topMid, buttonWidth / 2), buttonWidth, buttonHeight, button)
        Boxes.center(button, label)
    })
    Svg.get(button).addEventListener("click", start)

    start()
}
