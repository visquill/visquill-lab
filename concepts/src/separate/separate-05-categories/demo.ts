// @name Categories
// @category Separate

// Demonstrates Separate.circles with animated changes: a beeswarm of five
// groups, each of which can be switched on and off. After a switch, the
// shown dots are placed again, and Animate.shape.morphAll moves every dot
// to its new place; hidden dots shrink away, shown ones grow.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Separate, Animate, EasingFunctions, Svg,
    type Circle, type RvgAnimation,
} from "@visquill/visquill-gdk"
import { generateSample, groupCount } from "./sample"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const axisMargin  = 60
const dotRadius   = 6
const dotPadding  = 1
const duration    = 700     // ms
const chipWidth   = 90
const chipHeight  = 26
const chipGap     = 8
const groupNames  = ["Group A", "Group B", "Group C", "Group D", "Group E"]
const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-categories-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Switch the groups on and off · switch what the dots keep", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Axis across the frame ────────────────────────────────────────
    const axis = canvas.visuals.segment("axis")
    const zero = canvas.text.label("0", "end-label")
    const full = canvas.text.label("100", "end-label")
    Reactive.do([rvg.frame], () => {
        const center = Points.moveDown(Boxes.center(rvg.frame), 40)
        const half   = Boxes.width(rvg.frame).value / 2 - axisMargin
        Segments.segment(Points.moveLeft(center, half), Points.moveRight(center, half), axis)
        Points.moveLeft(Segments.pointAt(axis, 0), 18, zero)
        Points.moveRight(Segments.pointAt(axis, 1), 18, full)
    })

    // ─── Dots ─────────────────────────────────────────────────────────
    const sample  = generateSample(4)
    const shown   = Array.from({ length: groupCount }, () => true)
    const dots    = sample.map(v => canvas.visuals.circle(`dot-${v.group}`))
    const targets = sample.map(() => canvas.shapes.circle())
    let animation: RvgAnimation | null = null

    // How the dots follow the last layout: keep their order across the
    // axis, keep only their sides, or none (placed fresh).
    const modes = ["order", "sides", "fresh"] as const
    let mode = 0

    // Each shown dot's offset from the axis in the last layout (null: not
    // shown then).
    const offsets: (number | null)[] = sample.map(() => null)

    // The targets: shown dots at their place in the swarm, hidden dots
    // with radius 0 where they are now.
    const layout = () => {
        const visible = sample.map((_, i) => i).filter(i => shown[sample[i].group])
        const onAxis: Circle[] = visible.map(i =>
            Circles.circleAt(Segments.pointAt(axis, sample[i].value / 100), dotRadius))
        // The last layout: dots shown again (null) are placed around the
        // others.
        const previous = visible.map((i, k) => {
            const offset = offsets[i]
            return offset === null ? null
                : Circles.circleAt(Points.moveDown(Circles.center(onAxis[k]), offset), dotRadius)
        })
        const keep   = modes[mode]
        const placed = Separate.circlesAlongAxis(onAxis, "x", {
            padding:  dotPadding,
            previous: keep !== "fresh" ? { circles: previous, keep } : undefined,
        })
        const axisY  = Segments.midPoint(axis).y
        sample.forEach((_, i) => {
            Circles.circleAt(Circles.center(dots[i]), 0, targets[i])
            offsets[i] = null
        })
        visible.forEach((i, k) => {
            Circles.copy(placed[k], targets[i])
            offsets[i] = Circles.center(placed[k]).y - axisY
        })
    }

    // A new frame size places the dots at once.
    Reactive.do([axis], () => {
        animation?.cancel()
        layout()
        sample.forEach((_, i) => Circles.copy(targets[i], dots[i]))
    })

    // A switch moves every dot to its new target in one animation.
    const toggle = (group: number) => {
        shown[group] = !shown[group]
        layout()
        // Dots that appear grow from their new place, not from the old one.
        if (shown[group]) sample.forEach((v, i) => {
            if (v.group === group) Circles.circleAt(Circles.center(targets[i]), 0, dots[i])
        })
        animation = Animate.shape.morphAll(dots, targets, duration, {
            easing: EasingFunctions.easeInOutCubic,
        })
    }

    // ─── Legend chips: one per group, click to switch ─────────────────
    const chips = groupNames.map((name, group) => ({
        box:    canvas.visuals.box("chip"),
        swatch: canvas.visuals.circle(`dot-${group}`),
        label:  canvas.text.label(name, "chip-label"),
    }))
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 55)
        chips.forEach(({ box, swatch, label }, group) => {
            const topLeft = Points.moveRight(left, group * (chipWidth + chipGap))
            Boxes.box(topLeft, chipWidth, chipHeight, box)
            const middle = Points.move(topLeft, 14, chipHeight / 2)
            Circles.circleAt(middle, dotRadius, swatch)
            Points.moveRight(middle, 12, label)
        })
    })
    chips.forEach(({ box, swatch, label }, group) => {
        const click = () => {
            toggle(group)
            const directive = shown[group] ? "@class-remove off" : "@class off"
            box.applyStyleDirective(directive)
            swatch.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        }
        Svg.get(box).addEventListener("click", click)
        Svg.get(swatch).addEventListener("click", click)
    })

    // ─── Buttons: order / sides / fresh ───────────────────────────────
    const title   = canvas.text.label("keep", "row-title")
    const buttons = modes.map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }))
    const note    = canvas.text.label("", "note")
    const notes = [
        "Each dot keeps its order across the axis: no dot passes another.",
        "Each dot stays on its side of the axis and moves back when there is room.",
        "Every change places all dots anew, so dots can jump to the other side.",
    ]
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 55 + chipHeight + 12)
        Points.move(left, 0, buttonHeight / 2, title)
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(left, 60 + i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
        Points.move(left, 60, buttonHeight + 16, note)
    })
    // The mode applies from the next switch on.
    const select = (index: number) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        note.value = notes[index]
        mode = index
    }
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    select(0)
}
