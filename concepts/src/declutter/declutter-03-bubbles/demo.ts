// @name Bubbles on Zoom
// @category Declutter

// Demonstrates Declutter.circles: 600 made-up towns as bubbles in a
// zoomable view. The bubbles keep their size on screen while the positions
// scale. Declutter.circles computes once, for every bubble, the smallest
// zoom at which it is shown so that no two shown bubbles overlap; larger
// towns come first. Zooming and panning only compare the zoom with that
// number. Switch declutter off to see all bubbles at once.

import { VisQuill, Reactive, Boxes, Points, Circles, Declutter, Svg, type Circle } from "@visquill/visquill-gdk"
import { generateTowns } from "./towns"
import "./styles.css"

// ─── Layout ───────────────────────────────────────────────────────────────
const regionSize = 560     // the region's size on screen at zoom 1, px
const maxZoom    = 32
const minRadius  = 4
const maxRadius  = 22
const padding    = 2       // gap between two shown bubbles, px

const buttonWidth  = 70
const buttonHeight = 24
const buttonGap    = 6

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-declutter-bubbles-")
    const canvas = rvg.canvas

    // ─── A bubble per town, area by population ────────────────────────
    const towns   = generateTowns()
    const largest = Math.max(...towns.map(t => t.population))
    const radii   = towns.map(t => minRadius + (maxRadius - minRadius) * Math.sqrt(t.population / largest))
    const bubbles = towns.map(() => canvas.visuals.circle("bubble"))

    // ─── A panel on top: instructions and zoom ────────────────────────
    // Created after the bubbles, so it covers them.
    const panel        = canvas.visuals.box("panel")
    const instructions = canvas.text.label("Scroll to zoom · drag to pan", "instructions")
    const zoomLabel    = canvas.text.label("", "zoom")
    Reactive.do([rvg.frame], () => {
        Boxes.box(Points.move(Boxes.topLeft(rvg.frame), 12, 12), 250, 54, panel)
        Points.move(Boxes.topLeft(rvg.frame), 24, 30, instructions)
        Points.move(Boxes.topLeft(rvg.frame), 24, 52, zoomLabel)
    })

    // ─── Declutter: once ──────────────────────────────────────────────
    // Each bubble as drawn at zoom 1. At zoom z, positions are scaled by z
    // while the bubbles keep their size: that is Declutter's scale.
    const atZoom1: Circle[] = towns.map((t, i) =>
        Circles.circleAt({ x: t.x * regionSize, y: t.y * regionSize }, radii[i]))
    const showFrom = Declutter.circles(atZoom1, towns.map(t => t.population), { padding })

    // ─── Buttons: declutter on / off ──────────────────────────────────
    let declutter = true
    const title   = canvas.text.label("declutter", "row-title")
    const buttons = ["on", "off"].map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }))
    const note    = canvas.text.label("", "note")
    const notes   = [
        "Larger towns first: a bubble is shown from the zoom at which it no longer overlaps a larger one.",
        `All ${towns.length} bubbles at once.`,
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

    // ─── The view: zoom and the region point in the middle ────────────
    let zoom   = 1
    let center = { x: 0.5, y: 0.5 }
    const screen = (p: { x: number, y: number }) => {
        const mid = Boxes.center(rvg.frame)
        return { x: mid.x + (p.x - center.x) * regionSize * zoom, y: mid.y + (p.y - center.y) * regionSize * zoom }
    }

    // ─── Draw the view ────────────────────────────────────────────────
    // Bubbles outside the view are taken off at once; a bubble inside it
    // fades in and out with the zoom.
    const shown = towns.map(() => true)
    const show = (i: number, visible: boolean) => {
        if (shown[i] === visible) return
        shown[i] = visible
        bubbles[i].applyStyleDirective(visible ? "@class-remove hidden" : "@class hidden")
    }
    const draw = () => {
        const frame = rvg.frame
        let inViewCount = 0
        let shownCount  = 0
        towns.forEach((_, i) => {
            const p      = screen(towns[i])
            const inView = p.x > Boxes.left(frame).value - maxRadius && p.x < Boxes.right(frame).value + maxRadius
                && p.y > Boxes.top(frame).value - maxRadius && p.y < Boxes.bottom(frame).value + maxRadius
            bubbles[i].mounted.value = inView
            if (!inView) return
            Circles.circleAt(p, radii[i], bubbles[i])
            const visible = !declutter || zoom >= showFrom[i]
            show(i, visible)
            inViewCount++
            if (visible) shownCount++
        })
        zoomLabel.value = `zoom ${zoom.toFixed(1)}× · ${shownCount} of ${inViewCount} shown`
    }
    Reactive.do([rvg.frame], draw)

    const select = (index: number) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        note.value = notes[index]
        declutter  = index === 0
        draw()
    }
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    select(0)

    // ─── Zoom with the wheel, around the pointer; pan by dragging ─────
    // The point under the pointer stays under the pointer.
    const pointer = (event: MouseEvent) => {
        const r = div.getBoundingClientRect()
        return { x: event.clientX - r.left, y: event.clientY - r.top }
    }
    div.addEventListener("wheel", event => {
        event.preventDefault()
        const q     = pointer(event)
        const mid   = Boxes.center(rvg.frame)
        const under = { x: center.x + (q.x - mid.x) / (regionSize * zoom), y: center.y + (q.y - mid.y) / (regionSize * zoom) }
        zoom   = Math.min(maxZoom, Math.max(1, zoom * Math.exp(-event.deltaY * 0.002)))
        center = { x: under.x - (q.x - mid.x) / (regionSize * zoom), y: under.y - (q.y - mid.y) / (regionSize * zoom) }
        draw()
    }, { passive: false })
    let last: { x: number, y: number } | null = null
    div.addEventListener("pointerdown", event => { last = pointer(event) })
    window.addEventListener("pointermove", event => {
        if (!last) return
        const q = pointer(event)
        center = { x: center.x - (q.x - last.x) / (regionSize * zoom), y: center.y - (q.y - last.y) / (regionSize * zoom) }
        last   = q
        draw()
    })
    window.addEventListener("pointerup", () => { last = null })
}
