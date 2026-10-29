// @name Labels on a Pin
// @category Labels

// Demonstrates canvas.text.labelAt with RvgLabelOptions: a label anchored at
// a pin follows its position and direction. The buttons switch anchor, flip
// and oriented; turn the pin to see when the text flips.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Pins, Circles, Svg,
    type RvgAnchoredText,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const arrowLength  = 150
const labelOffset  = 18
const dotRadius    = 4
const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6
const rowGap       = 8
const rowTitleWidth = 80
const controlsTop  = 55

// ─── Options to switch ────────────────────────────────────────────────────
const anchors  = ["start", "middle", "end"] as const
const flips    = [{ name: "auto", value: "auto" as const }, { name: "off", value: false }]
const orients  = [{ name: "on", value: true }, { name: "off", value: false }]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-labels-anchored-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the arrow tip to turn the pin · switch the options", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Pin: at the centre, turned towards the tip handle ────────────
    const pin = canvas.values.pin()
    const tip = canvas.handles.disk("handle")
    let center: { x: number, y: number } | null = null
    Reactive.do([rvg.frame], () => {
        const next = Points.moveDown(Boxes.center(rvg.frame), 40)
        if (center) Points.move(tip, next.x - center.x, next.y - center.y, tip)
        else Points.move(next, arrowLength * 0.7, -arrowLength * 0.7, tip)
        center = next
    })

    const guide = canvas.visuals.circle("guide")
    const shaft = canvas.visuals.segment("arrow")
    const dot   = canvas.visuals.circle("anchor-dot")
    Reactive.do([rvg.frame, tip], () => {
        if (!center) return
        // alignToSegment only turns the pin: place it first.
        Points.copy(center, pin)
        Pins.alignToSegment(pin, center, tip, pin)
        Circles.circleAt(center, arrowLength, guide)
        Segments.segment(center, tip, shaft)
        Circles.circleAt(center, dotRadius, dot)
    })

    // ─── Labels: one per combination of options, one shown ────────────
    // labelAt with a pin links the label to it: it moves and turns with the
    // pin, no reaction needed.
    const labels = new Map<string, RvgAnchoredText>()
    const key = (a: number, f: number, o: number) => `${a}-${f}-${o}`
    anchors.forEach((anchor, a) => flips.forEach((flip, f) => orients.forEach((oriented, o) => {
        const label = canvas.text.labelAt("Label on a pin", pin, "label", {
            anchor,
            flip:     flip.value,
            oriented: oriented.value,
            offset:   labelOffset,
        })
        label.mounted.value = false
        labels.set(key(a, f, o), label)
    })))

    const selected = { anchor: 0, flip: 0, oriented: 0 }
    const showSelected = () => labels.forEach((label, k) => {
        label.mounted.value = k === key(selected.anchor, selected.flip, selected.oriented)
    })

    // ─── Option buttons: one row per option ───────────────────────────
    const rows = [
        { title: "anchor",   names: [...anchors],            pick: (i: number) => { selected.anchor = i } },
        { title: "flip",     names: flips.map(f => f.name),   pick: (i: number) => { selected.flip = i } },
        { title: "oriented", names: orients.map(o => o.name), pick: (i: number) => { selected.oriented = i } },
    ]
    rows.forEach((row, r) => {
        const title   = canvas.text.label(row.title, "row-title")
        const buttons = row.names.map(name => ({
            box:   canvas.visuals.box("button"),
            label: canvas.text.label(name, "button-label"),
        }))
        Reactive.do([rvg.frame], () => {
            const top   = controlsTop + r * (buttonHeight + rowGap)
            const left  = Points.move(Boxes.topLeft(rvg.frame), 20, top)
            Points.move(left, 0, buttonHeight / 2, title)
            buttons.forEach(({ box, label }, i) => {
                Boxes.box(Points.moveRight(left, rowTitleWidth + i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
                Boxes.center(box, label)
            })
        })
        const select = (index: number) => {
            buttons.forEach(({ box, label }, i) => {
                const directive = i === index ? "@class active" : "@class-remove active"
                box.applyStyleDirective(directive)
                label.applyStyleDirective(directive)
            })
            row.pick(index)
            showSelected()
        }
        buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
        select(0)
    })
}
