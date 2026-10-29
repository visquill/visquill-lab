// @name Labels Along a Polyline
// @category Labels

// Demonstrates canvas.text.labelAlongPolyline with RvgLabelOptions: labels
// follow a polyline at its start, middle and end (anchor), above and below it
// (offset). Drag the handles to reshape the line; the flip buttons decide what
// happens when the line runs from right to left.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Svg,
    type RvgTextPath,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
// Vertices relative to the centre of the stage.
// Three segments of equal length, so the middle of the line is on a straight piece.
const startShape: [number, number][] = [[-300, 40], [-100, -40], [100, 40], [300, -40]]
const labelOffset  = 16
const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6
const rowTitleWidth = 50
const controlsTop  = 55

// ─── Labels: text and options ─────────────────────────────────────────────
const labelSpecs = [
    { text: "anchor: start",  options: { anchor: "start"  as const, offset: labelOffset } },
    { text: "anchor: middle", options: { anchor: "middle" as const, offset: labelOffset } },
    { text: "anchor: end",    options: { anchor: "end"    as const, offset: labelOffset } },
    { text: "offset: −20",    options: { anchor: "middle" as const, offset: -20, at: 0.5 } },
]
const flips = [
    { name: "auto", value: "auto" as const },
    { name: "off",  value: false },
    { name: "on",   value: true },
]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-labels-along-polyline-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the handles · move the last one to the left of the first", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Polyline with one handle per vertex ──────────────────────────
    const line    = canvas.visuals.polyline("line", startShape.map(() => [0, 0]))
    const handles = startShape.map(() => canvas.handles.disk("handle"))

    // Place the handles once around the centre; later frame changes move them along.
    let center: { x: number, y: number } | null = null
    Reactive.do([rvg.frame], () => {
        const next = Points.moveDown(Boxes.center(rvg.frame), 30)
        handles.forEach((handle, i) => {
            if (center) Points.move(handle, next.x - center.x, next.y - center.y, handle)
            else Points.move(next, ...startShape[i], handle)
        })
        center = next
    })
    handles.forEach((handle, i) => Reactive.do([handle], () => Points.copy(handle, line.at(i))))

    // ─── Labels: one set per flip setting, one set shown ──────────────
    // labelAlongPolyline links the label to the polyline: it follows every
    // change of the line, no reaction needed.
    const sets: RvgTextPath[][] = flips.map(flip =>
        labelSpecs.map(spec =>
            canvas.text.labelAlongPolyline(spec.text, line, "label", { ...spec.options, flip: flip.value })))

    // ─── Flip buttons ─────────────────────────────────────────────────
    const title   = canvas.text.label("flip", "row-title")
    const buttons = flips.map(f => ({
        box:   canvas.visuals.box("button"),
        label: canvas.text.label(f.name, "button-label"),
    }))
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, controlsTop)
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
        sets.forEach((set, i) => set.forEach(label => { label.mounted.value = i === index }))
    }
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    select(0)
}
