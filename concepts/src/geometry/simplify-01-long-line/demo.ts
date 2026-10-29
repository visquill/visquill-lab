// @name Simplifying a Long Line
// @category Geometry
// @group Simplify

// Demonstrates Simplify: one elevation profile of 5 000 points, drawn in
// full and simplified four ways. Each method returns the indices of the
// points it keeps; Polylines.pick draws the line through them. The faint
// line under each row is the full profile.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Polylines, Simplify,
    type Real, type RvgGraphic, type RvgGroup,
} from "@visquill/visquill-gdk"
import { generateProfile } from "./profile"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const samples      = 5000
const top          = 50      // space for the instructions
const bottom       = 110     // space for the sliders
const side         = 30
const labelHeight  = 18      // row label above each line
const rowGap       = 8
const minN         = 8
const maxN         = 4000    // minMax looks like the full line from 4 × width
const maxTolerance = 20      // px
const sliderWidth  = 220

type Method = (points: [number, number][], n: number, tolerance: number, width: number) => number[]

const rows: { cls: string, method: Method | null, label: (n: number, tolerance: number, width: number) => string }[] = [
    { cls: "full",     method: null,
      label: () => "full line" },
    { cls: "lttb",     method: (p, n) => Simplify.lttb(p, n),
      label: n => `Simplify.lttb(points, ${n})` },
    { cls: "minmax",   method: (p, n) => Simplify.minMax(p, n),
      label: n => `Simplify.minMax(points, ${n})` },
    { cls: "dp",       method: (p, _, tolerance) => Simplify.douglasPeucker(p, tolerance),
      label: (_, tolerance) => `Simplify.douglasPeucker(points, ${tolerance.toFixed(1)})` },
    // n columns across the width; the line keeps each column's highest point and
    // the points needed between them so that no point lies above it.
    { cls: "envelope", method: (p, n, _, width) => Simplify.envelope(p, width / n),
      label: (n, _, width) => `Simplify.envelope(points, ${(width / n).toFixed(1)})` },
]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-simplify-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the sliders to keep more or fewer points", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── One row per method: faint full line, simplified line, label ──
    const heights = generateProfile(7, samples)
    const all     = heights.map((_, i) => i)
    const shadows = rows.map(row => row.method ? canvas.visuals.polyline("shadow") : null)
    const lines   = rows.map(row => canvas.visuals.polyline(`line-${row.cls}`))
    const labels  = rows.map(() => canvas.text.label("", "row-label"))

    const n         = canvas.values.real(100)
    const tolerance = canvas.values.real(2)

    Reactive.do([rvg.frame, n, tolerance], () => {
        const left   = Boxes.left(rvg.frame).value + side
        const width  = Boxes.width(rvg.frame).value - 2 * side
        const rowTop = Boxes.top(rvg.frame).value + top
        const rowH   = (Boxes.height(rvg.frame).value - top - bottom) / rows.length

        rows.forEach((row, r) => {
            // The profile in this row's pixels (y grows downwards).
            const y0 = rowTop + r * rowH + labelHeight
            const h  = rowH - labelHeight - rowGap
            const points = heights.map((v, i): [number, number] =>
                [left + width * i / (samples - 1), y0 + h * (1 - v)])

            const kept = row.method ? row.method(points, n.value, tolerance.value, width) : all
            Polylines.pick(points, kept, lines[r])
            const shadow = shadows[r]
            if (shadow) Polylines.pick(points, all, shadow)

            labels[r].value = `${row.label(n.value, tolerance.value, width)}: ${kept.length.toLocaleString("en")} points`
            Points.move(Boxes.topLeft(rvg.frame), side, top + r * rowH + 12, labels[r])
        })
    })

    // ─── Sliders: n (logarithmic) and tolerance ───────────────────────
    slider(canvas, rvg, "n (lttb, minMax, envelope)", -1, n,
        t => Math.round(minN * (maxN / minN) ** t), v => Math.log(v / minN) / Math.log(maxN / minN))
    slider(canvas, rvg, "tolerance in px (douglasPeucker)", 1, tolerance,
        t => Math.round(10 * maxTolerance * t) / 10, v => v / maxTolerance)
}

// A horizontal slider left (-1) or right (1) of the bottom centre.
function slider(
    canvas: RvgGroup, rvg: RvgGraphic, text: string, at: -1 | 1, value: Real,
    fromT: (t: number) => number, toT: (value: number) => number,
) {
    const track  = canvas.visuals.segment("slider-track")
    const label  = canvas.text.label(text, "slider-label")
    const handle = canvas.handles.disk("slider-handle")
    const start  = toT(value.value)

    Reactive.do([rvg.frame], () => {
        const mid = Points.move(Segments.midPoint(Boxes.bottomSide(rvg.frame)), at * (sliderWidth / 2 + 40), -50)
        Points.moveLeft(mid,  sliderWidth / 2, track.at(0))
        Points.moveRight(mid, sliderWidth / 2, track.at(1))
        Points.moveUp(mid, 18, label)
        Points.placeOnSegment(track.at(0), track.at(1), toT(value.value), handle)
    })
    Points.placeOnSegment(track.at(0), track.at(1), start, handle)

    Reactive.do([handle], () => {
        Points.closestPointOnSegment(handle, track, handle)
        value.value = fromT(Points.relativePositionOnSegment(handle, track).value)
    })
}
