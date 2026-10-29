// @name Binning
// @category Plots
// @group Heatmap

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Values, Grids,
    type Grid, type Real, type RvgGraphic, type RvgGroup,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const chartWidth         = 520
const chartHeight        = 320
const chartLift          = 20
const minCellSize        = 16
const maxCellSize        = 80
const startCellSize      = 40
const dotRadius          = 1.6
const sliderHalfWidth    = 120
const sliderBottomOffset = 55

// ─── Data ─────────────────────────────────────────────────────────────────
// Three clusters of points in chart coordinates (0..1), from a fixed seed.
const clusters = [
    { x: 0.25, y: 0.35, spread: 0.08, count: 260 },
    { x: 0.65, y: 0.60, spread: 0.12, count: 240 },
    { x: 0.85, y: 0.20, spread: 0.05, count: 100 },
]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-heatmap-binning-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the slider to change the cell size", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Cells (one box per cell, created for the smallest cell size) ─
    const maxCells = Math.ceil(chartWidth / minCellSize) * Math.ceil(chartHeight / minCellSize)
    const chart    = canvas.visuals.box("chart")
    const cells    = Array.from({ length: maxCells }, () => canvas.visuals.box("cell"))

    // ─── Points ───────────────────────────────────────────────────────
    // Plain [x, y] arrays: Grids.counts doesn't need reactive points.
    const data   = samplePoints()
    const points = data.map((): [number, number] => [0, 0])
    const dots   = data.map(() => canvas.visuals.circle("dot"))

    Reactive.do([rvg.frame], () => {
        const center = Points.moveUp(Boxes.center(rvg.frame), chartLift)
        Boxes.centeredBox(center, chartWidth, chartHeight, chart)
        const topLeft = Boxes.topLeft(chart)
        data.forEach(([u, v], i) => {
            points[i][0] = topLeft.x + u * chartWidth
            points[i][1] = topLeft.y + v * chartHeight
            Circles.circleAt(points[i], dotRadius, dots[i])
        })
    })

    // ─── Binning ──────────────────────────────────────────────────────
    const cellSize = canvas.values.real(startCellSize)
    const readout  = canvas.text.label("", "readout")
    const grid: Grid = { x: [], y: [] }

    Reactive.do([chart, cellSize], () => {
        Grids.uniform(chart, cellSize, grid)
        const counts = Grids.counts(grid, points)
        const max    = Math.max(...counts.flat())

        let i = 0
        counts.forEach((countsInRow, row) => {
            countsInRow.forEach((count, column) => {
                const cell = cells[i++]
                Grids.cell(grid, { row, column }, cell)
                cell.applyStyleDirective(`@style fill-opacity: ${count / max}`)
                cell.visible.value = true
            })
        })
        for (; i < maxCells; i++) cells[i].visible.value = false

        Points.moveDown(Boxes.bottomLeft(chart), 22, readout)
        readout.value = `${Grids.columns(grid)} × ${Grids.rows(grid)} cells · up to ${max} points per cell`
    })

    buildSlider(canvas, rvg, cellSize, minCellSize, maxCellSize)
}

/** Points around the cluster centres, normal distribution, fixed seed; clipped to 0..1. */
function samplePoints(): [number, number][] {
    let seed = 7
    const random = () => {
        seed = (seed * 16807) % 2147483647
        return seed / 2147483647
    }
    const normal = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random())

    const result: [number, number][] = []
    for (const c of clusters) {
        for (let i = 0; i < c.count; i++) {
            const u = c.x + normal() * c.spread
            const v = c.y + normal() * c.spread
            if (u >= 0 && u <= 1 && v >= 0 && v <= 1) result.push([u, v])
        }
    }
    return result
}

function buildSlider(
    canvas: RvgGroup,
    rvg:    RvgGraphic,
    value:  Real,
    min:    number,
    max:    number,
) {
    const track = canvas.visuals.segment("slider-track")

    Reactive.do([rvg.frame], () => {
        const bottom = Boxes.bottomSide(rvg.frame)
        const mid    = Points.moveUp(Segments.midPoint(bottom), sliderBottomOffset)
        Points.moveLeft(mid,  sliderHalfWidth, track.at(0))
        Points.moveRight(mid, sliderHalfWidth, track.at(1))
    })

    const trackLabel = canvas.text.label("Cell size", "slider-label")
    Reactive.do([rvg.frame], () => {
        Points.moveUp(Segments.midPoint(track), 18, trackLabel)
    })

    const handle = canvas.handles.disk("slider-handle")
    Reactive.do([rvg.frame], () => {
        Points.placeOnSegment(track.at(0), track.at(1), (value.value - min) / (max - min), handle)
    })

    Reactive.do([handle], () => {
        Points.closestPointOnSegment(handle, track, handle)
        const t = Points.relativePositionOnSegment(handle, track)
        value.value = Math.round(Values.lerp(min, max, t).value)
    })
}
