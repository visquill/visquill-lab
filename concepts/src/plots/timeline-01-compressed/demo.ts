// @name Compressed Timeline
// @category Plots
// @group Timeline

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Grids,
    type Grid, type GridTrack,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const firstYear    = 2000
const lastYear     = 2025
const years        = lastYear - firstYear + 1
const startWidth   = 800
const height       = 60
const baselineDrop = 70   // compressed baseline below the frame centre
const rowGap       = 120  // even baseline above the compressed one
const frameMargin  = 110
const minWidth     = 200
const dotRadius    = 3
const dotSpacing   = 8
const yearLabelMin = 28   // years at least this wide always get a label
const labelGap     = 34   // other labels (every fifth year) need this much room

// ─── Data (sample) ────────────────────────────────────────────────────────
// Events with a date (year + fraction of the year); busy and quiet stretches.
function sampleEvents(): number[] {
    let seed = 5
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const bursts = [{ at: 2003.4, spread: 0.6, count: 14 }, { at: 2011.8, spread: 1.0, count: 26 },
                    { at: 2020.5, spread: 0.7, count: 22 }, { at: 2016.2, spread: 0.3, count: 6 }]
    const events = bursts.flatMap(b => Array.from({ length: b.count }, () => b.at + (random() - 0.5) * 2 * b.spread))
    for (let i = 0; i < 10; i++) events.push(firstYear + random() * years)   // a few scattered ones
    return events.filter(t => t >= firstYear && t < lastYear + 1).sort((a, b) => a - b)
}

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-timeline-compressed-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the end of the timeline: quiet years shrink first", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Tracks from the event counts ─────────────────────────────────
    // Busy years prefer more space and get more of any extra; every year keeps 6 px.
    const events = sampleEvents()
    const counts = Array.from({ length: years }, (_, y) => events.filter(t => Math.floor(t) === firstYear + y).length)
    const tracks: GridTrack[] = counts.map(n => ({ preferred: 8 + 10 * n, min: 6, grow: n }))

    // ─── Visuals ──────────────────────────────────────────────────────
    const lines  = Array.from({ length: years + 1 }, () => canvas.visuals.segment("year-line"))
    const labels = Array.from({ length: years }, (_, y) => canvas.text.label(String(firstYear + y), "year-label"))
    const dots   = events.map(() => canvas.visuals.circle("event"))
    const axis   = canvas.visuals.segment("axis")

    // The same events on an even timeline, for comparison.
    const evenLines = Array.from({ length: years + 1 }, () => canvas.visuals.segment("year-line"))
    const evenDots  = events.map(() => canvas.visuals.circle("event"))
    const evenAxis  = canvas.visuals.segment("axis")
    const evenName  = canvas.text.label("even", "row-name")
    const fitName   = canvas.text.label("compressed", "row-name")
    const end    = canvas.handles.disk("end")
    const start  = canvas.values.point()

    // On a frame change the timeline is centred and kept inside the frame (with room for the row names).
    let width = startWidth
    Reactive.do([rvg.frame], () => {
        width = Math.max(minWidth, Math.min(width, Boxes.width(rvg.frame).value - 2 * frameMargin))
        Points.move(Boxes.center(rvg.frame), -width / 2, baselineDrop, start)
        Points.moveRight(start, width, end)
    })

    const box  = canvas.shapes.box()
    const even:   Grid = { x: [], y: [] }
    const fitted: Grid = { x: [], y: [] }
    const evenRow: Grid = { x: [], y: [] }   // the even grid of the comparison row

    Reactive.do([end, start], () => {
        end.x = Math.max(end.x, start.x + minWidth)
        end.y = start.y
        width = end.x - start.x
        Boxes.spannedBox(start, Points.moveUp(end, height), box)
        Points.copy(start, axis.at(0))
        Points.copy(end, axis.at(1))
        Points.moveUp(start, rowGap, evenAxis.at(0))
        Points.moveUp(end, rowGap, evenAxis.at(1))
        Points.move(start, -12, -10, fitName)
        Points.move(start, -12, -10 - rowGap, evenName)

        Grids.divided(box, years, 1, even)      // one column per year, all the same width
        Grids.fit(box, tracks, [{ preferred: height }], fitted)
        Grids.verticalLines(fitted, lines)
        Grids.divided(Boxes.translate(box, [0, -rowGap]), years, 1, evenRow)
        Grids.verticalLines(evenRow, evenLines)

        // An event sits in the even grid at its date; map carries it into the fitted grid.
        // Events in the same month stack up.
        const stacked = new Map<number, number>()
        events.forEach((t, i) => {
            const month = Math.floor(t * 12)
            stacked.set(month, (stacked.get(month) ?? 0) + 1)
            const x     = Boxes.left(box).value + (month / 12 + 1 / 24 - firstYear) / years * Boxes.width(box).value
            const y     = start.y - dotSpacing * stacked.get(month)!
            const point = Grids.map(even, fitted, [x, y])
            Circles.circleAt(point, dotRadius, dots[i])
            Circles.circleAt([x, y - rowGap], dotRadius, evenDots[i])
        })

        // Labels for wide years first, then every fifth year where there is room.
        const centers = labels.map((_, y) => (fitted.x[y] + fitted.x[y + 1]) / 2)
        const shown   = labels.map((_, y) => fitted.x[y + 1] - fitted.x[y] >= yearLabelMin)
        labels.forEach((_, y) => {
            if (shown[y] || (firstYear + y) % 5 !== 0) return
            shown[y] = centers.every((c, o) => !shown[o] || Math.abs(c - centers[y]) >= labelGap)
        })
        labels.forEach((label, y) => {
            label.visible.value = shown[y]
            Points.copy([centers[y], start.y + 8], label)
        })
    })
}
