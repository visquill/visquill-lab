// @name Fit
// @category Geometry
// @group Grids

import {
    VisQuill, Reactive, Boxes, Segments, Points, Grids,
    type Grid, type GridTrack,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const topLeft     = [140, 120]
const startCorner = [760, 440]
const minWidth    = 120
const minHeight   = 100
const ruleWidth   = 100   // narrower columns hide their labels
const sizeWidth   = 44

// ─── Size wishes, like CSS flex items ─────────────────────────────────────
const columns: { rule: string, track: GridTrack }[] = [
    { rule: "fixed 80",        track: { preferred: 80, grow: 0, shrink: 0 } },
    { rule: "grows, min 60",   track: { preferred: 120, min: 60 } },
    { rule: "grows, max 160",  track: { preferred: 100, max: 160 } },
    { rule: "grows twice",     track: { preferred: 100, grow: 2 } },
]
const rows: { rule: string, track: GridTrack }[] = [
    { rule: "header, fixed 40", track: { preferred: 40, grow: 0, shrink: 0 } },
    { rule: "body, grows",      track: { preferred: 200 } },
    { rule: "footer, min 30",   track: { preferred: 60, min: 30 } },
]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-grids-fit-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the corner to resize the layout", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Box, cells and labels ────────────────────────────────────────
    const cells  = Array.from({ length: columns.length * rows.length },
        (_, i) => canvas.visuals.box(`cell-row-${Math.floor(i / columns.length)}`))
    // The box outline on top: when the minimum sizes don't fit, the grid runs past it.
    const box    = canvas.visuals.box("box")
    const columnLabels = columns.map(c => canvas.text.label(c.rule, "column-rule"))
    const widthLabels  = columns.map(() => canvas.text.label("", "size"))
    const rowLabels    = rows.map(() => canvas.text.label("", "row-rule"))
    const corner       = canvas.handles.disk("corner", startCorner)

    const grid: Grid = { x: [], y: [] }
    const columnTracks = columns.map(c => c.track)
    const rowTracks    = rows.map(r => r.track)

    Reactive.do([corner], () => {
        corner.x = Math.max(corner.x, topLeft[0] + minWidth)
        corner.y = Math.max(corner.y, topLeft[1] + minHeight)
        Boxes.spannedBox(topLeft, corner, box)
        Grids.fit(box, columnTracks, rowTracks, grid)
        Grids.cells(grid, cells)

        columns.forEach((_, c) => {
            const header = Grids.cell(grid, { row: 0, column: c })
            const body   = Grids.cell(grid, { row: 1, column: c })
            const width  = grid.x[c + 1] - grid.x[c]
            Boxes.center(header, columnLabels[c])
            Boxes.center(body, widthLabels[c])
            columnLabels[c].visible.value = width >= ruleWidth
            widthLabels[c].visible.value  = width >= sizeWidth
            widthLabels[c].value = `${Math.round(width)} px`
        })
        rows.forEach((row, r) => {
            const height = Math.round(grid.y[r + 1] - grid.y[r])
            Points.copy([grid.x[0] - 12, (grid.y[r] + grid.y[r + 1]) / 2], rowLabels[r])
            rowLabels[r].value = `${row.rule}: ${height} px`
        })
    })
}
