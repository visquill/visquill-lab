// @name Follow as a Group
// @category Animations

// Demonstrates Animate.point.followAll: eight dots follow their slots in a
// formation around a handle, as one animation. Each move of the handle
// starts the group again; onComplete is called once, when all dots have
// caught up.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Animate, Svg, type Point,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const dotCount     = 8
const ringRadius   = 80
const lineSpacing  = 36
const slotRadius   = 9
const alpha        = 0.08
const buttonWidth  = 90
const buttonHeight = 26
const buttonGap    = 8
const buttonTop    = 60

// Slot i of a formation, relative to the handle.
const formations = [
    { name: "Ring", offset: (i: number) => Points.placeOnCircle([0, 0], ringRadius, i / dotCount * 2 * Math.PI) },
    { name: "Line", offset: (i: number) => Points.move([0, 0], (i - (dotCount - 1) / 2) * lineSpacing, 0) },
]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-follow-all-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the handle · switch the formation", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Handle: placed once at the centre, moves with the frame ──────
    const handle = canvas.handles.disk("handle")
    let center: Point | null = null
    Reactive.do([rvg.frame], () => {
        const next = Boxes.center(rvg.frame)
        if (center) Points.move(handle, next.x - center.x, next.y - center.y, handle)
        else Points.copy(next, handle)
        center = next
    })

    // ─── Slots (targets) and dots (followers) ─────────────────────────
    const formation = canvas.values.real(0)
    const slots     = Array.from({ length: dotCount }, () => canvas.values.point())
    const outlines  = slots.map(() => canvas.visuals.circle("slot"))
    const dots      = slots.map(() => canvas.visuals.point("dot", handle))
    const status    = canvas.text.label("", "status")

    Reactive.do([rvg.frame], () => {
        Points.moveUp(Segments.midPoint(Boxes.bottomSide(rvg.frame)), 50, status)
    })

    // ─── One followAll for the whole group ────────────────────────────
    // Each change of the handle or the formation moves the slots and starts
    // the group again; the dots carry on from where they are.
    let arrivals = 0
    Reactive.do([handle, formation], () => {
        const offset = formations[formation.value].offset
        slots.forEach((slot, i) => {
            const o = offset(i)
            Points.move(handle, o.x, o.y, slot)
            Circles.circleAt(slot, slotRadius, outlines[i])
        })
        status.value = `following …  (onComplete called ${arrivals}×)`
        Animate.point.followAll(dots, slots, {
            alpha,
            onComplete: () => {
                arrivals += 1
                status.value = `all ${dotCount} caught up  (onComplete called ${arrivals}×)`
            },
        })
    })

    // ─── Buttons ──────────────────────────────────────────────────────
    const buttons = formations.map(f => ({
        box:   canvas.visuals.box("button"),
        label: canvas.text.label(f.name, "button-label"),
    }))
    Reactive.do([rvg.frame], () => {
        const rowWidth = formations.length * buttonWidth + (formations.length - 1) * buttonGap
        const start    = Points.move(Segments.midPoint(Boxes.topSide(rvg.frame)), -rowWidth / 2, buttonTop)
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(start, i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
    })
    const select = (index: number) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        formation.value = index
    }
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    select(0)
}
