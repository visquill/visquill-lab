// @name Line Chart Reveal
// @category Animations

// Demonstrates Animate.shape.trace and Animate.pin.along together: a line
// chart draws itself, and a dot at the tip of the line shows the year and
// the value. Both animations get the same route, duration and easing, so the
// dot stays at the tip.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Animate, EasingFunctions, Svg,
} from "@visquill/visquill-gdk"
import { visitors, firstYear } from "./sample-series"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const chartWidth   = 680
const chartHeight  = 380
const yMin         = 40
const yMax         = 240
const yStep        = 40
const xStep        = 10
const duration     = 5000
const easing       = EasingFunctions.easeInOutSine
const lastYear     = firstYear + visitors.length - 1

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-line-reveal-")
    const canvas = rvg.canvas

    // ─── Titles ───────────────────────────────────────────────────────
    const title  = canvas.text.label("Visitors to Harrow Lake per year (thousands)", "title")
    const credit = canvas.text.label(`Sample data: made up, ${firstYear}–${lastYear}`, "credit")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 30, title)
        Points.moveUp(Segments.midPoint(Boxes.bottomSide(rvg.frame)), 30, credit)
    })

    // ─── Chart box and axes ───────────────────────────────────────────
    const chart  = canvas.shapes.box()
    const xAxis  = canvas.visuals.segment("axis")
    const yTicks = Array.from({ length: (yMax - yMin) / yStep + 1 }, (_, i) => yMin + i * yStep)
    const xTicks = Array.from({ length: Math.floor((lastYear - 1960) / xStep) + 1 }, (_, i) => 1960 + i * xStep)
    const gridLines  = yTicks.map(() => canvas.visuals.segment("gridline"))
    const yLabels    = yTicks.map(v => canvas.text.label(`${v}`, "y-label"))
    const xLabels    = xTicks.map(year => canvas.text.label(`${year}`, "x-label"))

    // Data coordinates (year, visitors) to the screen.
    const toScreen = (year: number, count: number): [number, number] => {
        const left = Boxes.topLeft(chart), right = Boxes.bottomRight(chart)
        return [
            left.x + (year - firstYear) / (lastYear - firstYear) * (right.x - left.x),
            right.y - (count - yMin) / (yMax - yMin) * (right.y - left.y),
        ]
    }
    // The screen x back to a year.
    const toYear = (x: number) => {
        const left = Boxes.topLeft(chart), right = Boxes.bottomRight(chart)
        return firstYear + (x - left.x) / (right.x - left.x) * (lastYear - firstYear)
    }

    // ─── Data as a route, the drawn line, and the tip ─────────────────
    const route = canvas.shapes.polyline(visitors.length)
    const line  = canvas.visuals.polyline("line")
    const tip   = canvas.values.pin()
    const dot   = canvas.visuals.circle("dot")
    const value = canvas.text.label("", "value")

    Reactive.do([rvg.frame], () => {
        Boxes.centeredBox(Boxes.center(rvg.frame), chartWidth, chartHeight, chart)
        Segments.segment(Boxes.bottomLeft(chart), Boxes.bottomRight(chart), xAxis)
        yTicks.forEach((v, i) => {
            const [, y] = toScreen(firstYear, v)
            Segments.segment([Boxes.topLeft(chart).x, y], [Boxes.bottomRight(chart).x, y], gridLines[i])
            Points.move(gridLines[i].at(0), -10, 0, yLabels[i])
        })
        xTicks.forEach((year, i) => Points.move(toScreen(year, yMin), 0, 18, xLabels[i]))
        visitors.forEach((count, i) => Points.copy(toScreen(firstYear + i, count), route.at(i)))
    })

    Reactive.do([tip], () => {
        Circles.circleAt(tip, 5, dot)
        Points.moveUp(tip, 18, value)
        // Clamped: before the first frame the tip is not on the route yet.
        const year = Math.min(lastYear, Math.max(firstYear, Math.round(toYear(tip.x))))
        value.value = `${year} · ${visitors[year - firstYear].toFixed(1)}k`
    })

    // ─── Reveal: same route, duration and easing for line and tip ─────
    const reveal = () => {
        Animate.shape.trace(line, route, duration, { easing })
        Animate.pin.along(tip, route, duration, { easing })
    }

    // ─── Replay button ────────────────────────────────────────────────
    const button = canvas.visuals.box("button")
    const label  = canvas.text.label("Replay", "button-label")
    Reactive.do([chart], () => {
        Boxes.box(Points.moveUp(Boxes.topLeft(chart), 46), 90, 26, button)
        Boxes.center(button, label)
    })
    Svg.get(button).addEventListener("click", reveal)

    reveal()
}
