// @name Polygon Lens
// @category Masks

// Demonstrates a mask polygon on draggable corners: 600 made-up readings
// are drawn twice, small and grey for all of them, large and coloured by
// group in a second layer. That layer is masked by a polygon whose
// corners follow the handles, so it shows only inside the polygon. Drag
// the corners to reshape the lens.

import { VisQuill, Reactive, Boxes, Points, Circles, Pins, Polygons } from "@visquill/visquill-gdk"
import { generateSample } from "./sample"
import "./styles.css"

// ─── Layout ───────────────────────────────────────────────────────────────
const regionSize   = 520    // the sample's square on screen, px
const lensRadius   = 120    // the lens's corners at the start
const cornerCount  = 5
const plainRadius  = 2
const detailRadius = 5

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-masks-polygon-lens-")
    const canvas = rvg.canvas

    // ─── The readings, twice: plain for all, coloured in the lens ─────
    const sample = generateSample()
    const plain  = canvas.layer()
    const detail = canvas.layer()
    const plainDots  = sample.map(() => plain.visuals.circle("plain"))
    const detailDots = sample.map(r => detail.visuals.circle(`group-${r.group}`))

    // ─── The corners: handles, set around the middle at the start ─────
    const corners = Array.from({ length: cornerCount }, () => canvas.handles.disk("handle"))
    Reactive.do([rvg.frame], () => {
        const center  = Boxes.center(rvg.frame)
        const topLeft = Points.move(center, -regionSize / 2, -regionSize / 2)
        sample.forEach((r, i) => {
            const p = Points.move(topLeft, r.x * regionSize, r.y * regionSize)
            Circles.circleAt(p, plainRadius, plainDots[i])
            Circles.circleAt(p, detailRadius, detailDots[i])
        })
        const start = Polygons.regular(Pins.fromSegment(center, Points.moveUp(center, lensRadius)), cornerCount)
        corners.forEach((corner, i) => Points.copy(start.at(i), corner))
    })

    // ─── The lens: a mask polygon on the handles ──────────────────────
    // The handles belong to another group than the mask, so the region
    // takes their positions in a reaction. The dashed outline is drawn
    // without a mask.
    const lens    = detail.mask.polygon("white")
    const outline = canvas.visuals.polygon("outline")
    Reactive.do(corners, () => {
        Polygons.polygon(corners, lens)
        Polygons.copy(lens, outline)
    })

    // ─── How many readings lie inside ─────────────────────────────────
    const readout      = canvas.text.label("", "readout")
    const instructions = canvas.text.label("Drag the corners to reshape the lens", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.move(Boxes.topLeft(rvg.frame), Boxes.width(rvg.frame).value / 2, 24, instructions)
        Points.move(Boxes.bottomLeft(rvg.frame), 20, -30, readout)
    })
    Reactive.do([lens], () => {
        const inside = detailDots.filter(dot => Polygons.containsPoint(lens, Circles.center(dot)).value).length
        readout.value = `${inside} of ${sample.length} readings inside the lens`
    })
}
