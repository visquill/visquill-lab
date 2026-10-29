// @name Packed Bubbles
// @category Pack

// Demonstrates Pack.circlesAround: bubbles sized by a value are packed
// tightly around the middle of the stage, without overlap, and
// Circles.enclosing draws the smallest circle around them. "new values"
// changes the sizes; each call packs from scratch, so the bubbles follow
// their new places with Animate.shape.followAll. The order buttons pack
// the large bubbles first ("size") or keep the order of the list ("given").

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Values, Pack, Animate, Svg,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateValues, nextValues } from "./values"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const bubbleCount  = 40
const maxRadius    = 48      // radius of the largest value
const padding      = 2
const alpha        = 0.12    // follow: share of the remaining way per frame
const buttonWidth  = 90
const buttonHeight = 24
const buttonGap    = 6

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-pack-bubbles-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Click \"new values\" to change the sizes · switch the packing order", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Bubbles: sizes from the values, packed targets, visuals ──────
    let values    = generateValues(3, bubbleCount)
    const sizes: Circle[] = values.map(() => canvas.shapes.circle())
    const targets = values.map(() => canvas.shapes.circle())
    const outline = canvas.visuals.circle("outline")
    const bubbles = values.map((_, i) => canvas.visuals.circle(`bubble-${i % 3}`))
    Reactive.do(bubbles, () => {
        Circles.enclosing(bubbles, outline)
    })

    // ─── Pack ─────────────────────────────────────────────────────────
    const orders = ["size", "given"] as const
    const order  = canvas.values.real(0)
    let placed   = false
    const pack = () => {
        // Only the radii of the input circles count.
        const largest = Math.max(...values)
        values.forEach((value, i) => Circles.circleAt([0, 0], Values.sqrtScale(value, largest, maxRadius), sizes[i]))
        Pack.circlesAround(sizes, Points.moveDown(Boxes.center(rvg.frame), 40), {
            padding,
            order: orders[order.value],
        }, targets)
        // The first packing is shown at once; after that the bubbles
        // follow their new places.
        if (!placed) targets.forEach((target, i) => Circles.copy(target, bubbles[i]))
        placed = true
        Animate.shape.followAll(bubbles, targets, { alpha })
    }
    Reactive.do([rvg.frame, order], () => {
        pack()
    })

    // ─── Buttons: new values, order ───────────────────────────────────
    const next      = { box: canvas.visuals.box("button"), label: canvas.text.label("new values", "button-label") }
    const title     = canvas.text.label("order", "row-title")
    const orderButtons = orders.map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }))
    const note  = canvas.text.label("", "note")
    const notes = [
        "The large bubbles are packed first and end up in the middle.",
        "The bubbles are packed in the order of the list: large and small mix.",
    ]
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 55)
        Boxes.box(left, buttonWidth, buttonHeight, next.box)
        Boxes.center(next.box, next.label)
        const row = Points.moveDown(left, buttonHeight + 12)
        Points.move(row, 0, buttonHeight / 2, title)
        orderButtons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(row, 60 + i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
        Points.move(row, 60, buttonHeight + 16, note)
    })
    Svg.get(next.box).addEventListener("click", () => {
        values = nextValues(values)
        pack()
    })
    const select = (index: number) => {
        orderButtons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        note.value  = notes[index]
        order.value = index
    }
    orderButtons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    select(0)
}
