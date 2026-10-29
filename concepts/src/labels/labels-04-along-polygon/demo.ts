// @name Labels Along a Polygon
// @category Labels

// Demonstrates canvas.text.labelAlongPolygon with the side option: labels
// along the outline of a region, outside or inside it whatever the winding of
// the polygon. Drag the corners; switch side and winding to compare.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Svg,
    type RvgTextPath,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
// Corners relative to the centre of the stage, clockwise on screen.
const startShape: [number, number][] = [[-170, -100], [130, -140], [200, 50], [20, 140], [-190, 80]]
const labelOffset  = 14
const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6
const rowGap       = 8
const rowTitleWidth = 80
const controlsTop  = 55

// ─── Labels and options to switch ─────────────────────────────────────────
// Middle of each edge of the start shape, as a ratio of the outline (clockwise).
const positions = [0.14, 0.36, 0.55, 0.74, 0.92]
const sides     = [
    { name: "outside", value: "outside" as const },
    { name: "inside",  value: "inside" as const },
    { name: "none",    value: undefined },
]
const windings  = ["cw", "ccw"]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-labels-along-polygon-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the corners · switch side and winding", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Region with one handle per corner ────────────────────────────
    // Two polygons on the same corners: the visible one clockwise, a
    // non-visual one in reverse order (counter-clockwise), from the same first corner.
    const region   = canvas.visuals.polygon("region", startShape.map(() => [0, 0]))
    const reversed = canvas.shapes.polygon(startShape.length)
    const handles  = startShape.map(() => canvas.handles.disk("handle"))

    // Place the handles once around the centre; later frame changes move them along.
    let center: { x: number, y: number } | null = null
    Reactive.do([rvg.frame], () => {
        const next = Points.moveDown(Boxes.center(rvg.frame), 40)
        handles.forEach((handle, i) => {
            if (center) Points.move(handle, next.x - center.x, next.y - center.y, handle)
            else Points.move(next, ...startShape[i], handle)
        })
        center = next
    })
    handles.forEach((handle, i) => Reactive.do([handle], () => {
        Points.copy(handle, region.at(i))
        Points.copy(handle, reversed.at((startShape.length - i) % startShape.length))
    }))

    // ─── Labels: one set per side and winding, one set shown ──────────
    // labelAlongPolygon links the label to the polygon. With `side`, the
    // label goes to that side of the outline and `offset` is the distance;
    // without it, the offset is on the left of the outline's direction.
    const sets = new Map<string, RvgTextPath[]>()
    const key = (s: number, w: number) => `${s}-${w}`
    sides.forEach((side, s) => [region, reversed].forEach((polygon, w) => {
        // The reversed outline runs the other way: 1 - at is the same spot.
        sets.set(key(s, w), positions.map((at, i) =>
            canvas.text.labelAlongPolygon(`edge ${i + 1}`, polygon, "label", {
                at:     w === 0 ? at : 1 - at,
                side:   side.value,
                offset: labelOffset,
                flip:   "auto",
            })))
    }))

    const selected = { side: 0, winding: 0 }
    const showSelected = () => sets.forEach((set, k) => {
        set.forEach(label => { label.mounted.value = k === key(selected.side, selected.winding) })
    })

    // ─── Option buttons: one row per option ───────────────────────────
    const rows = [
        { title: "side",    names: sides.map(s => s.name), pick: (i: number) => { selected.side = i } },
        { title: "winding", names: windings,               pick: (i: number) => { selected.winding = i } },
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
