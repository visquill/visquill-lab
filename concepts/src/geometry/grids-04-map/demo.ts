// @name Map
// @category Geometry
// @group Grids

import {
    VisQuill, Reactive, Boxes, Segments, Points, Grids,
    type Grid,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const columns     = 20
const rows        = 6
const chartWidth  = 640
const chartHeight = 300
const focusFactor = 5
const falloff     = 2
const samples     = 400
const axisOffset  = 24

// ─── Data ─────────────────────────────────────────────────────────────────
// A wavy series with fast detail, in chart coordinates (0..1), from a fixed seed.
function series(): [number, number][] {
    let seed = 11
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    return Array.from({ length: samples }, (_, i) => {
        const u = i / (samples - 1)
        const v = 0.5 + 0.25 * Math.sin(u * 9) + 0.12 * Math.sin(u * 70) + 0.04 * (random() - 0.5)
        return [u, v]
    })
}

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-grids-map-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the handle along the axis to widen the chart there", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── The chart on an even grid ────────────────────────────────────
    const data  = series()
    const chart = canvas.shapes.box()
    const base:    Grid = { x: [], y: [] }
    const focused: Grid = { x: [], y: [] }
    const line  = canvas.shapes.polyline(samples)   // the line in the even grid

    const lines  = Array.from({ length: columns + rows + 2 }, () => canvas.visuals.segment("grid-line"))
    const shown  = canvas.visuals.polyline("series", samples)   // the line in the focused grid
    const axis   = canvas.visuals.segment("axis")
    const handle = canvas.handles.disk("handle")
    let handleRatio = 0.3   // kept, so a resize doesn't move the focus

    Reactive.do([rvg.frame], () => {
        Boxes.centeredBox(Boxes.center(rvg.frame), chartWidth, chartHeight, chart)
        Grids.divided(chart, columns, rows, base)
        const topLeft = Boxes.topLeft(chart)
        data.forEach(([u, v], i) => Points.move(topLeft, u * chartWidth, (1 - v) * chartHeight, line.at(i)))

        const bottom = Points.moveDown(Boxes.bottomLeft(chart), axisOffset)
        Points.copy(bottom, axis.at(0))
        Points.moveRight(bottom, chartWidth, axis.at(1))
        Points.placeOnSegment(axis.at(0), axis.at(1), handleRatio, handle)
    })

    // ─── Focus a column and carry the line along ──────────────────────
    Reactive.do([handle, chart], () => {
        Points.closestPointOnSegment(handle, axis, handle)
        handleRatio = Points.relativePositionOnSegment(handle, axis).value
        // focusAt widens the column that is under the handle after focusing. The
        // handle sits below the chart, outside its rows, so the rows stay as they are.
        Grids.focusAt(base, handle, focusFactor, falloff, focused)
        Grids.lines(focused, lines)
        Grids.mapShape(base, focused, line, shown)
    })
}
