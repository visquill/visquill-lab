// @name Await a Sequence
// @category Animations

// Demonstrates the RvgAnimation handle: a sequence of four animations
// written with await animation.done instead of nested onComplete callbacks.
// done resolves with true when an animation completed and with false when
// it was cancelled, so Stop ends the sequence where it is.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Pins, Polylines, Animate, Svg,
    type RvgAnimation,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const buttonWidth  = 90
const buttonHeight = 26
const buttonGap    = 8
const buttonTop    = 60
const targetSmall  = 6
const targetLarge  = 36
const rowHeight    = 24

// Control points of the route, relative to the centre of the frame.
const controlPoints = [[-300, 0], [-180, -110], [-40, 30], [100, -100], [260, -30]]

// The arrow, drawn around the layer origin and pointing right (+x).
const arrow = [[14, 0], [-10, -10], [-4, 0], [-10, 10]]

const stepNames = ["Draw the route", "Move the arrow", "Grow the target", "Erase the route"]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-await-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Play the sequence · Stop cancels the running step", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Scene: route, line, target, arrow ────────────────────────────
    const route  = canvas.visuals.polyline("route")
    const line   = canvas.visuals.polyline("line")
    const traveller = canvas.layer()
    traveller.visuals.polygon("arrow", arrow)
    // Created after the arrow, so it grows over the arrow when it arrives.
    const target = canvas.visuals.box("target")

    // The target box around the end of the route, at a given size.
    const end = canvas.values.point()
    const targetAt = (size: number) => Boxes.centeredBox(end, size, size)

    Reactive.do([rvg.frame], () => {
        const center = Points.moveUp(Boxes.center(rvg.frame), 40)
        const controls = controlPoints.map(([x, y]) => Points.move(center, x, y))
        Polylines.smooth(controls, 4, route)
        Points.copy(controls[controls.length - 1], end)
        Boxes.copy(targetAt(targetSmall), target)
        Pins.withOrientation(route.at(0), [1, 0], traveller.anchor)
    })

    // ─── Step list: one row per step with its state ───────────────────
    const rows = stepNames.map(name => ({
        name:  canvas.text.label(name, "step-name"),
        state: canvas.text.label("", "step-state"),
    }))
    Reactive.do([rvg.frame], () => {
        const top = Points.move(Boxes.center(rvg.frame), -110, 110)
        rows.forEach(({ name, state }, i) => {
            Points.moveDown(top, i * rowHeight, name)
            Points.move(top, 160, i * rowHeight, state)
        })
    })
    const states = ["pending", "running", "completed", "cancelled"]
    const setState = (i: number, state: string) => {
        rows[i].state.value = state
        for (const s of states) {
            const directive = s === state ? `@class ${s}` : `@class-remove ${s}`
            rows[i].name.applyStyleDirective(directive)
            rows[i].state.applyStyleDirective(directive)
        }
    }
    rows.forEach((_, i) => setState(i, "pending"))

    // ─── The sequence ─────────────────────────────────────────────────
    const steps: (() => RvgAnimation)[] = [
        () => Animate.shape.trace(line, route, 1500),
        () => Animate.pin.along(traveller.anchor, route, 2000),
        () => Animate.shape.morph(target, targetAt(targetLarge), 600),
        () => Animate.shape.trace(line, route, 1000, { from: [0, 1], to: [1, 1] }),
    ]

    let current: RvgAnimation | null = null
    let run = 0

    const play = async () => {
        // A running sequence stops: its step is cancelled, so its await gives false.
        current?.cancel()
        const id = ++run
        Polylines.copy([], line)
        Boxes.copy(targetAt(targetSmall), target)
        Pins.withOrientation(route.at(0), [1, 0], traveller.anchor)
        rows.forEach((_, i) => setState(i, "pending"))

        for (let i = 0; i < steps.length; i++) {
            const animation = steps[i]()
            current = animation
            setState(i, "running")
            const completed = await animation.done
            // done resolves later: if Play started a new run meanwhile, leave its rows alone.
            if (id !== run) return
            setState(i, completed ? "completed" : "cancelled")
            if (!completed) return
        }
    }

    // ─── Buttons ──────────────────────────────────────────────────────
    const actions = [
        { name: "Play", run: play },
        { name: "Stop", run: () => current?.cancel() },
    ]
    const buttons = actions.map(a => ({
        box:   canvas.visuals.box("button"),
        label: canvas.text.label(a.name, "button-label"),
    }))
    Reactive.do([rvg.frame], () => {
        const rowWidth = actions.length * buttonWidth + (actions.length - 1) * buttonGap
        const start    = Points.move(Segments.midPoint(Boxes.topSide(rvg.frame)), -rowWidth / 2, buttonTop)
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(start, i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
    })
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => actions[i].run()))

    play()
}
