// @name Labels Along Circles and Arcs
// @category Labels

// Demonstrates canvas.text.labelAlongArc and labelAlongCircle: a ring of six
// arcs, each named along its arc, and a title along the outer circle. Turn the
// ring with the handle: labels that pass the bottom flip to stay upright.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Arcs,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const ringRadius  = 150
const titleRadius = 200
const sectorGap   = 0.03      // radians between two arcs
const textShift   = -4        // moves the text down onto the middle of the thick arc

// ─── Data ─────────────────────────────────────────────────────────────────
const sectors = ["Night", "Dawn", "Morning", "Noon", "Afternoon", "Evening"]
const sweep   = 2 * Math.PI / sectors.length

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-labels-along-circle-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the handle around to turn the ring", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Centre, title circle and handle ──────────────────────────────
    const center = canvas.values.point()
    const title  = canvas.visuals.circle("title-circle")
    const handle = canvas.handles.disk("handle")
    let placed = false
    Reactive.do([rvg.frame], () => {
        const next = Points.moveDown(Boxes.center(rvg.frame), 20)
        const dx = next.x - center.x, dy = next.y - center.y
        Points.copy(next, center)
        Circles.circleAt(center, titleRadius, title)
        // The handle keeps its angle when the frame changes.
        if (placed) Points.move(handle, dx, dy, handle)
        else Points.placeOnCircle(center, ringRadius, -Math.PI / 2, handle)
        placed = true
    })

    // labelAlongCircle starts at the circle's first point and runs in its
    // direction; `at` is the ratio of the way round.
    canvas.text.labelAlongCircle("labelAlongCircle · at: 0.75", title, "title", { at: 0.75 })

    // ─── Ring: one arc per sector, named along the arc ────────────────
    // labelAlongArc links the label to the arc: it follows every change of
    // the arc, and flip "auto" (the default) keeps it upright.
    const arcs = sectors.map((name, i) => {
        const arc = canvas.visuals.arc(`sector tone-${i % 3}`)
        canvas.text.labelAlongArc(name, arc, "sector-label", { offset: textShift })
        return arc
    })

    // The handle sets the turn: Points.angleAround gives the angle of the
    // handle around the centre, clockwise on screen like Arcs.arcAt.
    Reactive.do([handle], () => {
        Circles.closestPoint(Circles.circleAt(center, ringRadius), handle, handle)
        const turn = Points.angleAround(center, handle).value
        arcs.forEach((arc, i) => {
            Arcs.arcAt(center, ringRadius, turn + i * sweep + sectorGap / 2, sweep - sectorGap, arc)
        })
    })
}
