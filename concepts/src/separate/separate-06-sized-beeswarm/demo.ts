// @name Sized Beeswarm
// @category Separate

// Demonstrates Separate.circles with circles of different sizes: each
// circle sits at its value on the axis and is moved up or down until it
// doesn't overlap. A circle can be dragged to another value; the swarm
// makes room while it moves. The circles are placed one after the other,
// in list order; the order decides which circles stay near the axis.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Polylines, Values, Separate, Animate, EasingFunctions, Svg,
    type Circle, type RvgAnimation,
} from "@visquill/visquill-gdk"
import { generateItems } from "./items"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const axisMargin   = 60
const maxRadius    = 20      // radius of the largest size
const padding      = 1
const duration     = 700     // ms
const buttonWidth  = 100
const buttonHeight = 24
const buttonGap    = 6

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-sized-beeswarm-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag a circle along the axis · switch the order in which the circles are placed", "instructions")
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

    // ─── Circles ──────────────────────────────────────────────────────
    let seed  = 7
    let items = generateItems(seed)
    const circles = items.map(() => canvas.visuals.circle("circle"))
    const targets = items.map(() => canvas.shapes.circle())
    let largestFirst = true
    let animation: RvgAnimation | null = null

    // The targets: each circle at its value on the axis, its area
    // proportional to its size, then separated in the chosen order. While
    // a circle is dragged, the last layout is passed as previous, so that
    // the other circles keep their order and only make room.
    const layout = (keep: boolean) => {
        const largest = Math.max(...items.map(item => item.size))
        const order   = items.map((_, i) => i)
        order.sort(largestFirst
            ? (a, b) => items[b].size - items[a].size
            : (a, b) => items[a].value - items[b].value)
        const onAxis: Circle[] = order.map(i => Circles.circleAt(
            Segments.pointAt(axis, items[i].value / 100), Values.sqrtScale(items[i].size, largest, maxRadius)))
        const placed = Separate.circlesAlongAxis(onAxis, "x", {
            padding,
            previous: keep ? { circles: order.map(i => circles[i]), keep: "order" } : undefined,
        })
        order.forEach((i, k) => Circles.copy(placed[k], targets[i]))
    }

    // A new frame size places the circles at once; a switch animates.
    Reactive.do([axis], () => {
        animation?.cancel()
        layout(false)
        targets.forEach((target, i) => Circles.copy(target, circles[i]))
    })
    const update = () => {
        animation?.cancel()
        layout(false)
        animation = Animate.shape.morphAll(circles, targets, duration, {
            easing: EasingFunctions.easeInOutCubic,
        })
    }

    // ─── Drag: one hidden handle for all circles ──────────────────────
    // A press on a circle starts the drag; the handle's position along the
    // axis becomes the circle's value.
    const drag   = canvas.handles.disk("drag")
    let dragged  = 0
    circles.forEach((circle, i) => Svg.get(circle).addEventListener("pointerdown", () => {
        animation?.cancel()
        dragged = i
        drag.active.value = true
    }))
    Reactive.do([drag], () => {
        if (!drag.active.value) return
        items[dragged].value = Polylines.closestPosition(axis, drag).value * 100
        layout(true)
        targets.forEach((target, i) => Circles.copy(target, circles[i]))
    })

    // ─── Buttons: largest first / left to right, new sample ───────────
    const title   = canvas.text.label("place", "row-title")
    const buttons = ["largest first", "left to right", "new sample"].map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }))
    const note    = canvas.text.label("", "note")
    const notes   = [
        "The largest circles are placed first and stay near the axis; the small ones fill the gaps.",
        "The circles are placed by value, from left to right; large ones that come late end up far from the axis.",
    ]
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 55)
        Points.move(left, 0, buttonHeight / 2, title)
        buttons.forEach(({ box, label }, i) => {
            const x = 60 + i * (buttonWidth + buttonGap) + (i === 2 ? 3 * buttonGap : 0)
            Boxes.box(Points.moveRight(left, x), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
        Points.move(left, 60, buttonHeight + 16, note)
    })
    const select = (first: boolean) => {
        buttons.slice(0, 2).forEach(({ box, label }, i) => {
            const directive = (i === 0) === first ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        note.value   = notes[first ? 0 : 1]
        largestFirst = first
    }
    Svg.get(buttons[0].box).addEventListener("click", () => { select(true);  update() })
    Svg.get(buttons[1].box).addEventListener("click", () => { select(false); update() })
    Svg.get(buttons[2].box).addEventListener("click", () => {
        // Same number of items, so the circles can stay.
        seed  = seed + 1
        items = generateItems(seed)
        update()
    })
    select(true)
}
