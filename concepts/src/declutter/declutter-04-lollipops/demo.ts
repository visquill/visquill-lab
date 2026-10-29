// @name Lollipop Timeline
// @category Declutter

// Demonstrates Declutter.circlesAlongAxis: made-up events as lollipops on a
// timeline that zooms only horizontally. Each bubble sits on a stem, as
// high as the event is important. Compared along x, two bubbles touch when
// their diameters overlap on the axis, whatever their heights: so no stem
// runs through another bubble. Declutter computes once, for every bubble,
// the smallest zoom at which it is shown; zooming only compares the zoom
// with that number. Important events come first. Switch to "zoom x"
// (Declutter.circles with zoom: "x") to compare the bubbles in 2-D: more
// of them fit, but stems run through lower bubbles. Switch declutter off
// to see all lollipops at once.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Declutter, Svg,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateEvents } from "./events"
import "./styles.css"

// ─── Layout ───────────────────────────────────────────────────────────────
const firstYear    = 1820
const lastYear     = 2020
const eventCount   = 400
const margin       = 40      // left and right of the axis, px
const minHeight    = 40      // stem of the least important event, px
const maxHeight    = 260     // stem of the most important event, px
const padding      = 2       // gap between two shown bubbles, px
const maxZoom      = 40
const minTickGap   = 70      // px between two year ticks
const tickSteps    = [1, 2, 5, 10, 20, 50]
const tickCount    = 40      // year tick labels kept ready

const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6

const radiusOf = (importance: number) => 3 + 2.5 * importance
const heightOf = (importance: number) => minHeight + (maxHeight - minHeight) * (importance - 1) / 4

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-declutter-lollipops-")
    const canvas = rvg.canvas

    // ─── Labels on top: instructions, made-up data, zoom ──────────────
    const instructions = canvas.text.label("Scroll to zoom · drag to pan", "instructions")
    const dataNote     = canvas.text.label("Made-up data: events from 1820 to 2020", "data-note")
    const zoomLabel    = canvas.text.label("", "zoom")

    // ─── Axis, year ticks, lollipops ──────────────────────────────────
    const axis      = canvas.visuals.segment("axis")
    const yearTicks = Array.from({ length: tickCount }, () => canvas.text.label("", "year"))
    const events    = generateEvents(7, eventCount)
    const priority  = events.map(e => e.importance)
    const stems     = events.map(() => canvas.visuals.segment("stem"))
    const bubbles   = events.map(() => canvas.visuals.circle("bubble"))

    // The smallest zoom of every bubble, compared along x and in 2-D
    const alongX: number[] = []
    const in2D:   number[] = []
    let minZoom: number[] | null = alongX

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
    // A lollipop is shown when the zoom has reached its smallest zoom; it
    // fades in and out. When it leaves the axis, it goes at once.
    const shown = events.map(() => true)
    const show = (i: number, visible: boolean) => {
        if (shown[i] === visible) return
        shown[i] = visible
        const directive = visible ? "@class-remove hidden" : "@class hidden"
        stems[i].applyStyleDirective(directive)
        bubbles[i].applyStyleDirective(directive)
    }
    const draw = () => {
        let shownCount = 0
        events.forEach((e, i) => {
            const x      = xOf(e.year)
            const onAxis = x >= left && x <= right
            stems[i].mounted.value   = onAxis
            bubbles[i].mounted.value = onAxis
            if (!onAxis) return
            const top = { x, y: axisY - heightOf(e.importance) }
            Segments.segment({ x, y: axisY }, top, stems[i])
            Circles.circleAt(top, radiusOf(e.importance), bubbles[i])
            const visible = !minZoom || zoom >= minZoom[i]
            show(i, visible)
            if (visible) shownCount++
        })
        // Year ticks: the smallest step that leaves room between them.
        const step = tickSteps.find(s => s * pixelsPerYear * zoom >= minTickGap) ?? 50
        const last = first + (right - left) / (pixelsPerYear * zoom)
        yearTicks.forEach((tick, k) => {
            const year = (Math.ceil(first / step) + k) * step
            tick.value = year <= last ? String(year) : ""
            Points.move({ x: xOf(year), y: axisY }, 0, 20, tick)
        })
        zoomLabel.value = `zoom ×${zoom.toFixed(1)} · ${shownCount} shown`
    }

    // The view stays inside the years of the data.
    const setView = (newZoom: number, newFirst: number) => {
        zoom  = Math.min(maxZoom, Math.max(1, newZoom))
        const span = (lastYear - firstYear) / zoom
        first = Math.min(lastYear - span, Math.max(firstYear, newFirst))
        draw()
    }

    // ─── Declutter: once per frame size ───────────────────────────────
    // Every bubble as drawn at zoom 1. Along x, only the diameters on the
    // axis count; in 2-D the heights count too. The zoom stretches only x.
    Reactive.do([rvg.frame], () => {
        left  = Boxes.left(rvg.frame).value + margin
        right = Boxes.right(rvg.frame).value - margin
        axisY = Boxes.bottom(rvg.frame).value - 130
        pixelsPerYear = (right - left) / (lastYear - firstYear)
        zoom  = 1
        first = firstYear
        Segments.segment({ x: left, y: axisY }, { x: right, y: axisY }, axis)
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
        Points.move(Boxes.topLeft(rvg.frame), 20, 25, dataNote)
        Points.move(Boxes.topRight(rvg.frame), -20, 25, zoomLabel)
        const atZoom1: Circle[] = events.map(e =>
            Circles.circleAt({ x: xOf(e.year), y: axisY - heightOf(e.importance) }, radiusOf(e.importance)))
        Declutter.circlesAlongAxis(atZoom1, "x", priority, { padding }, alongX)
        Declutter.circles(atZoom1, priority, { padding, zoom: "x" }, in2D)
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

    // ─── Buttons: along x / zoom x / off ──────────────────────────────
    const title   = canvas.text.label("declutter", "row-title")
    const buttons = ["along x", "zoom x", "off"].map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }))
    const note    = canvas.text.label("", "note")
    const notes   = [
        "Important events first: bubbles whose diameters overlap on the axis hide each other, so no stem runs through a bubble.",
        "Bubbles compared in 2-D: more fit, but stems run through lower bubbles.",
        `All ${eventCount} lollipops at once.`,
    ]
    Reactive.do([rvg.frame], () => {
        const rowLeft = Points.move(Boxes.bottomLeft(rvg.frame), 20, -70)
        Points.move(rowLeft, 0, buttonHeight / 2, title)
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(rowLeft, 70 + i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
        Points.move(rowLeft, 70, buttonHeight + 16, note)
    })
    const select = (index: number) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        note.value = notes[index]
        minZoom    = [alongX, in2D, null][index]
        draw()
    }
    buttons.forEach(({ box }, i) => {
        Svg.get(box).addEventListener("pointerdown", event => event.stopPropagation())
        Svg.get(box).addEventListener("click", () => select(i))
    })
    select(0)
}
