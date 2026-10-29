// @name Above a Line
// @category Masks

// Demonstrates a mask polygon cut by a line: an area chart is drawn twice,
// plain and highlighted. The highlighted copy is masked by the polygon
// above a line whose ends you drag, so the chart changes colour where it
// rises above the line. No intersections are computed.

import { VisQuill, Reactive, Boxes, Points, Polygons, Polylines, Segments } from "@visquill/visquill-gdk"
import { generateSeries } from "./series"
import "./styles.css"

// ─── Layout ───────────────────────────────────────────────────────────────
const margin = { left: 60, right: 60, top: 70, bottom: 90 }

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-masks-above-threshold-")
    const canvas = rvg.canvas

    // ─── The chart, twice: plain, and highlighted in a masked layer ───
    const series    = generateSeries()
    const plain     = canvas.layer()
    const highlight = canvas.layer()
    const plainArea = plain.visuals.polygon("area")
    const plainLine = plain.visuals.polyline("line")
    const highArea  = highlight.visuals.polygon("area-high")
    const highLine  = highlight.visuals.polyline("line-high")

    const chart = canvas.shapes.box()
    let values: { x: number, y: number }[] = []
    Reactive.do([rvg.frame], () => {
        Boxes.box(Points.move(Boxes.topLeft(rvg.frame), margin.left, margin.top),
            Boxes.width(rvg.frame).value - margin.left - margin.right,
            Boxes.height(rvg.frame).value - margin.top - margin.bottom, chart)
        const left   = Boxes.left(chart).value
        const bottom = Boxes.bottom(chart).value
        const width  = Boxes.width(chart).value
        const height = Boxes.height(chart).value
        values = series.map((v, i) => ({ x: left + width * i / (series.length - 1), y: bottom - height * v }))
        const area = [...values, Boxes.bottomRight(chart), Boxes.bottomLeft(chart)]
        Polygons.polygon(area, plainArea)
        Polygons.polygon(area, highArea)
        Polylines.polyline(values, plainLine)
        Polylines.polyline(values, highLine)
    })

    // ─── The line: two ends, each on a side of the chart ──────────────
    const leftEnd  = canvas.handles.disk("handle")
    const rightEnd = canvas.handles.disk("handle")
    Reactive.do([chart], () => {
        Points.move(Boxes.bottomLeft(chart), 0, -0.55 * Boxes.height(chart).value, leftEnd)
        Points.move(Boxes.bottomRight(chart), 0, -0.43 * Boxes.height(chart).value, rightEnd)
    })
    // The ends stay on their side, like a slider on its track
    Reactive.do([leftEnd], () => {
        Points.closestPointOnSegment(leftEnd, Segments.segment(Boxes.topLeft(chart), Boxes.bottomLeft(chart)), leftEnd)
    })
    Reactive.do([rightEnd], () => {
        Points.closestPointOnSegment(rightEnd, Segments.segment(Boxes.topRight(chart), Boxes.bottomRight(chart)), rightEnd)
    })
    const threshold = canvas.visuals.segment("threshold")

    // ─── The mask: the polygon above the line ─────────────────────────
    // Its four corners: the two ends and the chart's top corners.
    const above = highlight.mask.polygon("white")
    Reactive.do([leftEnd, rightEnd], () => {
        Polygons.polygon([leftEnd, rightEnd, Boxes.topRight(chart), Boxes.topLeft(chart)], above)
        Segments.segment(leftEnd, rightEnd, threshold)
    })

    // ─── How many values lie above the line ───────────────────────────
    const readout      = canvas.text.label("", "readout")
    const instructions = canvas.text.label("Drag the ends of the line", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.move(Boxes.topLeft(rvg.frame), Boxes.width(rvg.frame).value / 2, 24, instructions)
        Points.move(Boxes.bottomLeft(rvg.frame), margin.left, -40, readout)
    })
    Reactive.do([leftEnd, rightEnd], () => {
        const count = values.filter(p => Points.isLeftOf(p, leftEnd, rightEnd).value).length
        readout.value = `${count} of ${series.length} values above the line`
    })
}
