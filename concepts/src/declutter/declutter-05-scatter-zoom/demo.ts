// @name Scatter Zoom
// @category Declutter

// Demonstrates Declutter.circles with zoom: "x": made-up readings as a
// scatter plot that zooms only horizontally. The zoom moves the circles
// apart along x but keeps their heights, so circles apart in height never
// hide each other. Declutter computes once, for every circle, the smallest
// zoom at which it is shown; zooming only compares the zoom with that
// number. Heavy readings come first. Switch to "along x" to compare the
// circles along x only, as Declutter.circlesAlongAxis does: circles far
// apart in height hide each other too.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Declutter, Svg,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateReadings } from "./readings"
import "./styles.css"

// ─── Layout ───────────────────────────────────────────────────────────────
const firstYear    = 2000
const lastYear     = 2020
const readingCount = 400
const minValue     = 0
const maxValue     = 100
const marginLeft   = 60      // left of the plot, room for the values, px
const marginRight  = 40
const plotTop      = 70      // below the labels on top, px
const plotBottom   = 130     // above the buttons, px
const padding      = 2       // gap between two shown circles, px
const maxZoom      = 40
const minTickGap   = 70      // px between two year ticks
const tickSteps    = [1 / 12, 1 / 4, 1 / 2, 1, 2, 5]
const tickCount    = 40      // year tick labels kept ready
const valueTicks   = [0, 25, 50, 75, 100]

const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6

const radiusOf = (weight: number) => 3 + 2.5 * weight
const yearText = (year: number) => {
    const month = Math.round((year % 1) * 12)
    return month === 0 ? String(Math.round(year)) : `${Math.floor(year)}/${month + 1}`
}

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-declutter-scatter-zoom-")
    const canvas = rvg.canvas

    // ─── Labels on top: instructions, made-up data, zoom ──────────────
    const instructions = canvas.text.label("Scroll to zoom · drag to pan", "instructions")
    const dataNote     = canvas.text.label("Made-up data: readings from 2000 to 2020", "data-note")
    const zoomLabel    = canvas.text.label("", "zoom")

    // ─── Axes, ticks, readings ────────────────────────────────────────
    const xAxis     = canvas.visuals.segment("axis")
    const yAxis     = canvas.visuals.segment("axis")
    const yearTicks = Array.from({ length: tickCount }, () => canvas.text.label("", "year"))
    const values    = valueTicks.map(v => canvas.text.label(String(v), "value"))
    const readings  = generateReadings(3, readingCount)
    const priority  = readings.map(r => r.weight)
    const dots      = readings.map(() => canvas.visuals.circle("dot"))

    // The smallest zoom of every circle, compared in 2-D and along x
    const in2D:   number[] = []
    const alongX: number[] = []
    let minZoom = in2D

    // The view: the zoom and the year at the left end of the x axis. A
    // year is at left + (year - first) × pixels per year × zoom.
    let zoom   = 1
    let first  = firstYear
    let left   = 0
    let right  = 0
    let top    = 0
    let bottom = 0
    let pixelsPerYear = 1
    const xOf = (year: number) => left + (year - first) * pixelsPerYear * zoom
    const yOf = (value: number) => bottom - (value - minValue) / (maxValue - minValue) * (bottom - top)

    // ─── Draw the view ────────────────────────────────────────────────
    // A circle is shown when the zoom has reached its smallest zoom; it
    // fades in and out. When it leaves the plot, it goes at once.
    const shown = readings.map(() => true)
    const show = (i: number, visible: boolean) => {
        if (shown[i] === visible) return
        shown[i] = visible
        dots[i].applyStyleDirective(visible ? "@class-remove hidden" : "@class hidden")
    }
    const draw = () => {
        let shownCount = 0
        readings.forEach((r, i) => {
            const x      = xOf(r.year)
            const inPlot = x >= left && x <= right
            dots[i].mounted.value = inPlot
            if (!inPlot) return
            Circles.circleAt({ x, y: yOf(r.value) }, radiusOf(r.weight), dots[i])
            const visible = zoom >= minZoom[i]
            show(i, visible)
            if (visible) shownCount++
        })
        // Year ticks: the smallest step that leaves room between them.
        const step = tickSteps.find(s => s * pixelsPerYear * zoom >= minTickGap) ?? 5
        const last = first + (right - left) / (pixelsPerYear * zoom)
        yearTicks.forEach((tick, k) => {
            const year = (Math.ceil(first / step - 1e-9) + k) * step
            tick.value = year <= last ? yearText(year) : ""
            Points.move({ x: xOf(year), y: bottom }, 0, 20, tick)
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
    // Every circle as drawn at zoom 1. The zoom stretches only x: in 2-D
    // the heights stay and count, along x only the diameters count.
    Reactive.do([rvg.frame], () => {
        left   = Boxes.left(rvg.frame).value + marginLeft
        right  = Boxes.right(rvg.frame).value - marginRight
        top    = Boxes.top(rvg.frame).value + plotTop
        bottom = Boxes.bottom(rvg.frame).value - plotBottom
        pixelsPerYear = (right - left) / (lastYear - firstYear)
        zoom  = 1
        first = firstYear
        Segments.segment({ x: left, y: bottom }, { x: right, y: bottom }, xAxis)
        Segments.segment({ x: left, y: bottom }, { x: left, y: top }, yAxis)
        values.forEach((label, k) => Points.move({ x: left, y: yOf(valueTicks[k]) }, -10, 0, label))
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
        Points.move(Boxes.topLeft(rvg.frame), 20, 25, dataNote)
        Points.move(Boxes.topRight(rvg.frame), -20, 25, zoomLabel)
        const atZoom1: Circle[] = readings.map(r =>
            Circles.circleAt({ x: xOf(r.year), y: yOf(r.value) }, radiusOf(r.weight)))
        Declutter.circles(atZoom1, priority, { padding, zoom: "x" }, in2D)
        Declutter.circlesAlongAxis(atZoom1, "x", priority, { padding }, alongX)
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

    // ─── Buttons: zoom x / along x ────────────────────────────────────
    const title   = canvas.text.label("declutter", "row-title")
    const buttons = ["zoom x", "along x"].map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }))
    const note    = canvas.text.label("", "note")
    const notes   = [
        "Heavy readings first: circles compared in 2-D, only x stretches. Circles apart in height never hide each other.",
        "Circles compared along x only: circles far apart in height hide each other too.",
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
        minZoom    = [in2D, alongX][index]
        draw()
    }
    buttons.forEach(({ box }, i) => {
        Svg.get(box).addEventListener("pointerdown", event => event.stopPropagation())
        Svg.get(box).addEventListener("click", () => select(i))
    })
    select(0)
}
