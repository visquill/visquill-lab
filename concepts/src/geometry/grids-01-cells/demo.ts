// @name Cells
// @category Geometry
// @group Grids

import {
    VisQuill, Reactive, Boxes, Segments, Points, Grids,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const columns          = 6
const rows             = 4
const startTopLeft     = [180, 130]
const startBottomRight = [720, 450]
const startPoint       = [400, 260]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-grids-cells-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label(
        "Drag the dark handle through the grid · drag the corners to resize it",
        "instructions"
    )
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Box and grid ─────────────────────────────────────────────────
    const hTL   = canvas.handles.disk("corner", startTopLeft)
    const hBR   = canvas.handles.disk("corner", startBottomRight)
    const probe = canvas.handles.disk("probe", startPoint)

    const box     = canvas.visuals.box("box")
    const hovered = canvas.visuals.box("cell")

    // One segment per grid line: columns + 1 vertical, rows + 1 horizontal.
    const lines = Array.from({ length: columns + rows + 2 }, () => canvas.visuals.segment("line"))

    // A grid is plain data: compute it from the box inside the block.
    const grid = Grids.divided(box, columns, rows)
    Reactive.do([hTL, hBR], () => {
        Boxes.spannedBox(hTL, hBR, box)
        Grids.divided(box, columns, rows, grid)
        Grids.lines(grid, lines)
    })

    // ─── Cell under the probe ─────────────────────────────────────────
    const readout = canvas.text.label("", "readout")
    Reactive.do([rvg.frame], () => {
        Points.move(Boxes.topLeft(rvg.frame), 20, 60, readout)
    })

    Reactive.do([probe, box], () => {
        const inside = Grids.containsPoint(grid, probe)
        const cell   = Grids.cellOf(grid, probe)
        hovered.visible.value = inside
        if (inside) Grids.cell(grid, cell, hovered)
        readout.value = inside
            ? `row ${cell.row}, column ${cell.column}`
            : "outside the grid"
    })
}
