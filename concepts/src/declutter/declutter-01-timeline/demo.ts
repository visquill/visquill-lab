// @name Zoomable Timeline
// @category Declutter

// Demonstrates Declutter.boxesAlongAxis: events in the made-up history of
// a town on a timeline that zooms only horizontally. The labels rise
// diagonally from their dots and keep their size while the years spread
// out, so the more you zoom in, the more labels fit. Declutter computes
// once, for every label, the smallest zoom at which it is shown; zooming
// only compares the zoom with that number. Important events come first.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Pins, Circles, Declutter, Svg,
    type Box,
} from "@visquill/visquill-gdk"
import { generateEvents } from "./events"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const firstYear    = 1820
const lastYear     = 2020
const eventCount   = 150
const margin       = 40      // left of the axis, px
const roomRight    = 160     // right of the axis: the labels of the last dots rise into it, px
const labelHeight  = 16      // text height of the labels (13px font)
const labelLift    = 8       // from the axis up to the foot of a label, px
const padding      = 2       // gap between two shown labels, px
const maxZoom      = 20
const minTickGap   = 70      // px between two year ticks
const tickSteps    = [1, 2, 5, 10, 20, 50]
const tickCount    = 40      // year tick labels kept ready
const buttonWidth  = 70
const buttonHeight = 24

// The labels rise at 45°. A band of height h at angle θ cuts a horizontal
// line in an interval of h / sin θ: that is all a label needs along the
// axis, however long its text.
const direction = { x: Math.SQRT1_2, y: -Math.SQRT1_2 }
const footprint = labelHeight / Math.SQRT1_2

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-declutter-timeline-")
    const canvas = rvg.canvas

    // ─── Labels on top: instructions, made-up data, zoom ──────────────
    const instructions = canvas.text.label("Scroll to zoom · drag to pan", "instructions")
    const dataNote     = canvas.text.label("Made-up data: events in the history of a fictional town", "data-note")
    const zoomLabel    = canvas.text.label("", "zoom")

    // ─── Axis, year ticks, events ─────────────────────────────────────
    const axis      = canvas.visuals.segment("axis")
    const yearTicks = Array.from({ length: tickCount }, () => canvas.text.label("", "year"))
    const events    = generateEvents(7, eventCount)
    const dots      = events.map(e => canvas.visuals.circle(`dot-${e.importance}`))
    const pins      = events.map(() => canvas.values.pin())
    const labels    = events.map((e, i) => canvas.text.labelAt(e.name, pins[i],
        e.importance >= 4 ? "label-major" : "label", { anchor: "start", flip: false }))
    const minZoom: number[] = []

    // The view: the zoom and the year at the left end of the axis. A year
    // is at left + (year - first) × pixels per year × zoom.
    let zoom  = 1
    let first = firstYear
    let left  = 0
    let right = 0
    let axisY = 0
    let pixelsPerYear = 1
    const xOf = (year: number) => left + (year - first) * pixelsPerYear * zoom

    // ─── Draw the view ────────────────────────────────────────────────
    // A label is shown when the zoom has reached its smallest zoom; it
    // fades in and out. When its dot leaves the axis, it goes at once.
    const shown = events.map(() => true)
    const show = (i: number, visible: boolean) => {
        if (shown[i] === visible) return
        shown[i] = visible
        labels[i].applyStyleDirective(visible ? "@class-remove hidden" : "@class hidden")
    }
    const draw = () => {
        events.forEach((e, i) => {
            const x      = xOf(e.year)
            const onAxis = x >= left && x <= right
            Circles.circleAt({ x, y: axisY }, onAxis ? 2 + e.importance : 0, dots[i])
            // The pin runs through the middle of the text: half its height
            // to the left of the foot, so that the text's lower left corner
            // is at the foot, above the dot.
            Pins.withOrientation({ x, y: axisY - labelLift }, direction, pins[i])
            Pins.moveLeft(pins[i], labelHeight / 2, pins[i])
            labels[i].mounted.value = onAxis
            show(i, zoom >= minZoom[i])
        })
        // Year ticks: the smallest step that leaves room between them.
        const step = tickSteps.find(s => s * pixelsPerYear * zoom >= minTickGap) ?? 50
        const last = first + (right - left) / (pixelsPerYear * zoom)
        yearTicks.forEach((tick, k) => {
            const year = (Math.ceil(first / step) + k) * step
            tick.value = year <= last ? String(year) : ""
            Points.move({ x: xOf(year), y: axisY }, 0, 20, tick)
        })
        zoomLabel.value = `zoom ×${zoom.toFixed(1)}`
    }

    // The view stays inside the years of the data.
    const setView = (newZoom: number, newFirst: number) => {
        zoom  = Math.min(maxZoom, Math.max(1, newZoom))
        const span = (lastYear - firstYear) / zoom
        first = Math.min(lastYear - span, Math.max(firstYear, newFirst))
        draw()
    }

    // ─── Declutter: once per frame size ───────────────────────────────
    // Every label as its footprint on the axis at zoom 1, ending at its
    // dot ("end" stays with the year while the years spread).
    Reactive.do([rvg.frame], () => {
        left  = Boxes.left(rvg.frame).value + margin
        right = Boxes.right(rvg.frame).value - roomRight
        axisY = Boxes.center(rvg.frame).y + 120
        pixelsPerYear = (right - left) / (lastYear - firstYear)
        zoom  = 1
        first = firstYear
        Segments.segment({ x: left, y: axisY }, { x: right, y: axisY }, axis)
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
        Points.move(Boxes.bottomLeft(rvg.frame), 20, -40, dataNote)
        Points.move(Boxes.topRight(rvg.frame), -20, 67, zoomLabel)

        const boxes: Box[] = events.map(e =>
            Boxes.box({ x: xOf(e.year) - footprint, y: axisY - 3 }, footprint, 6))
        Declutter.boxesAlongAxis(boxes, "x", events.map(e => e.importance), { padding, anchor: "end" }, minZoom)
        draw()
    })

    // ─── Zoom with the wheel, around the pointer; pan by dragging ─────
    const pointerX = (event: MouseEvent) => event.clientX - div.getBoundingClientRect().left
    div.addEventListener("wheel", event => {
        event.preventDefault()
        const x    = pointerX(event)
        const year = first + (x - left) / (pixelsPerYear * zoom)
        const newZoom = Math.min(maxZoom, Math.max(1, zoom * Math.exp(-event.deltaY * 0.002)))
        setView(newZoom, year - (x - left) / (pixelsPerYear * newZoom))
    }, { passive: false })
    let dragX: number | null = null
    div.addEventListener("pointerdown", event => { dragX = pointerX(event) })
    window.addEventListener("pointermove", event => {
        if (dragX === null) return
        const x = pointerX(event)
        setView(zoom, first - (x - dragX) / (pixelsPerYear * zoom))
        dragX = x
    })
    window.addEventListener("pointerup", () => { dragX = null })

    // ─── Button: reset ────────────────────────────────────────────────
    const button = canvas.visuals.box("button")
    const label  = canvas.text.label("reset", "button-label")
    Reactive.do([rvg.frame], () => {
        Boxes.box(Points.move(Boxes.topLeft(rvg.frame), 20, 55), buttonWidth, buttonHeight, button)
        Boxes.center(button, label)
    })
    Svg.get(button).addEventListener("pointerdown", event => event.stopPropagation())
    Svg.get(button).addEventListener("click", () => setView(1, firstYear))
}
