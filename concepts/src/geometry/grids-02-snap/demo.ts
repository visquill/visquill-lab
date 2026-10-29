// @name Snap to Ticks
// @category Geometry
// @group Grids

import {
    VisQuill, Reactive, Boxes, Segments, Points, Grids,
    type Grid,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const chartWidth  = 560
const chartHeight = 320
const tickOffset  = 16
const startPoint  = [400, 300]

// ─── Axes ─────────────────────────────────────────────────────────────────
// x on a log scale, so its ticks are unevenly spaced; y linear.
const xTicks = [1, 2, 5, 10, 20, 50, 100]
const yTicks = [0, 25, 50, 75, 100]
const xRatio = (v: number) => Math.log10(v) / 2
const yRatio = (v: number) => v / 100

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-grids-snap-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the handle: it snaps to the nearest pair of ticks", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Grid from the axis ticks ─────────────────────────────────────
    const chart       = canvas.visuals.box("chart")
    const lines       = [...xTicks, ...yTicks].map(() => canvas.visuals.segment("line"))
    const xLabels     = xTicks.map(v => canvas.text.label(String(v), "tick-x"))
    const yLabels     = yTicks.map(v => canvas.text.label(String(v), "tick-y"))
    const grid: Grid  = { x: [], y: [] }

    Reactive.do([rvg.frame], () => {
        Boxes.centeredBox(Boxes.center(rvg.frame), chartWidth, chartHeight, chart)
        const left   = Boxes.left(chart).value
        const bottom = Boxes.bottom(chart).value

        // Any sorted arrays are a grid; y grows downwards, so the y ticks are reversed.
        grid.x = xTicks.map(v => left + xRatio(v) * chartWidth)
        grid.y = yTicks.map(v => bottom - yRatio(v) * chartHeight).reverse()

        Grids.lines(grid, lines)

        grid.x.forEach((x, i) => Points.copy([x, bottom + tickOffset], xLabels[i]))
        grid.y.forEach((y, i) => Points.copy([left - tickOffset, y], yLabels[yTicks.length - 1 - i]))
    })

    // ─── Snapping handle ──────────────────────────────────────────────
    const handle   = canvas.handles.disk("handle", startPoint)
    const readout  = canvas.text.label("", "readout")
    const selected = { column: -1, row: -1 }
    Reactive.do([rvg.frame], () => {
        Points.move(Boxes.topLeft(rvg.frame), 20, 60, readout)
    })

    // Dragging: snap to the nearest crossing and remember its ticks.
    Reactive.do([handle], () => {
        Grids.snap(grid, handle, handle)
        selected.column = Grids.nearestLine(grid.x, handle.x)
        selected.row    = Grids.nearestLine(grid.y, handle.y)
        readout.value = `x = ${xTicks[selected.column]}, y = ${yTicks[yTicks.length - 1 - selected.row]}`
    })

    // Resizing: keep the handle on the same ticks.
    Reactive.do([chart], () => {
        if (selected.column < 0) return
        Points.copy([grid.x[selected.column], grid.y[selected.row]], handle)
    }, false)
}
