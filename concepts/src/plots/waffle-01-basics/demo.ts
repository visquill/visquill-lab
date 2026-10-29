// @name Waffle Chart
// @category Plots
// @group Waffle

import {
    VisQuill, Reactive, Boxes, Segments, Points, Values, Grids,
    type Grid, type Real, type RvgGraphic, type RvgGroup,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const columns            = 10
const rows               = 10
const chartSize          = 340
const chartLift          = 30
const startValue         = 37
const sliderHalfWidth    = 120
const sliderBottomOffset = 55

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-waffle-basics-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the slider to change the value", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Cells ────────────────────────────────────────────────────────
    // Two boxes per cell: an empty one below and a filled one on top.
    // Grids.cells writes into the boxes passed as result, so the visuals follow.
    const empty  = Array.from({ length: columns * rows }, () => canvas.visuals.box("cell"))
    const filled = Array.from({ length: columns * rows }, () => canvas.visuals.box("cell-filled"))

    const value = canvas.values.real(startValue)
    const label = canvas.text.label("", "value-label")
    const grid: Grid = { x: [], y: [] }

    Reactive.do([rvg.frame], () => {
        const center = Points.moveUp(Boxes.center(rvg.frame), chartLift)
        const chart  = Boxes.centeredBox(center, chartSize, chartSize)
        Grids.divided(chart, columns, rows, grid)
        Grids.cells(grid, empty)
        Grids.cells(grid, filled)
        Points.moveRight(Boxes.topRight(chart), 24, label)
    })

    // Cells come row by row from the top left; the chart fills from the bottom left.
    Reactive.do([value], () => {
        const n = Math.round(value.value)
        filled.forEach((box, i) => {
            const cell = Grids.cellAt(grid, i)
            cell.row = rows - 1 - cell.row
            box.visible.value = Grids.index(grid, cell) < n
        })
        label.value = `${n} of ${columns * rows}`
    })

    buildSlider(canvas, rvg, value, 0, columns * rows)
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
