// @name City Labels
// @category Declutter

// Demonstrates Declutter.boxes: the places of Europe from Natural Earth,
// drawn as dots in a zoomable map projection, each with a label right of
// its dot. Declutter.boxes computes once, for every label, the smallest
// zoom at which it is shown so that no two shown labels overlap; larger
// places come first. Zooming and panning only compare the zoom with that
// number.

import { VisQuill, Reactive, Boxes, Segments, Points, Circles, Declutter, type Box } from "@visquill/visquill-gdk"
import { places } from "./places"
import "./styles.css"

// ─── Layout ───────────────────────────────────────────────────────────────
const referenceZoom = 3      // the zoom at which the boxes are given
const minZoom       = 3
const maxZoom       = 10
const labelHeight   = 14     // text height of the labels (12px font)
const labelGap      = 5      // from the dot to the start of its label, px
const padding       = 4      // gap between two shown labels; covers the dot left of a box
const dotRadius     = 2.5

// Web Mercator, as in web maps: x and y from 0 to 1. At zoom z the whole
// world is 256 × 2^z pixels wide.
const mercator = (lon: number, lat: number) => {
    const phi = lat * Math.PI / 180
    return { x: (lon + 180) / 360, y: (1 - Math.log(Math.tan(Math.PI / 4 + phi / 2)) / Math.PI) / 2 }
}
const worldSize = (zoom: number) => 256 * 2 ** zoom

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-declutter-city-labels-")
    const canvas = rvg.canvas

    // ─── A dot and a label per place ──────────────────────────────────
    const at     = places.map(([, lon, lat]) => mercator(lon, lat))
    const dots   = places.map(p => canvas.visuals.circle(p[4] ? "capital-dot" : "dot"))
    const labels = places.map(p => canvas.text.label(p[0], p[4] ? "capital" : "label"))

    // ─── A panel over the sea west of Scotland: instructions, zoom, source
    // Created after the places, so it covers them.
    const panel        = canvas.visuals.box("panel")
    const instructions = canvas.text.label("Scroll to zoom · drag to pan", "instructions")
    const zoomLabel    = canvas.text.label("", "zoom")
    const source       = canvas.text.label("Places: Natural Earth (public domain)", "source")
    Reactive.do([rvg.frame], () => {
        Boxes.box(Points.move(Segments.midPoint(Boxes.leftSide(rvg.frame)), 12, -175), 250, 74, panel)
        Points.move(Segments.midPoint(Boxes.leftSide(rvg.frame)), 24, -157, instructions)
        Points.move(Segments.midPoint(Boxes.leftSide(rvg.frame)), 24, -135, zoomLabel)
        Points.move(Segments.midPoint(Boxes.leftSide(rvg.frame)), 24, -115, source)
    })

    // ─── Declutter: once ──────────────────────────────────────────────
    // Each label as a box at the reference zoom, from its dot to the end of
    // its text. At zoom z, positions are scaled by 2^(z - referenceZoom)
    // while the labels keep their size: that is Declutter's scale.
    const boxes: Box[] = places.map((_, i) =>
        Boxes.box({ x: at[i].x * worldSize(referenceZoom), y: at[i].y * worldSize(referenceZoom) - labelHeight / 2 },
            labelGap + Boxes.width(labels[i].extent).value, labelHeight))
    // anchor [0, 0.5]: the middle of the box's left side stays at the dot.
    const minScale  = Declutter.boxes(boxes, places.map(p => p[3]), { padding, anchor: [0, 0.5] })
    const showFrom  = minScale.map(scale => referenceZoom + Math.log2(scale))

    // ─── The view: zoom and the projected point in the middle ─────────
    let zoom   = 4
    let center = mercator(12, 52)
    const screen = (p: { x: number, y: number }) => {
        const mid = Boxes.center(rvg.frame)
        return { x: mid.x + (p.x - center.x) * worldSize(zoom), y: mid.y + (p.y - center.y) * worldSize(zoom) }
    }

    // ─── Draw the view ────────────────────────────────────────────────
    // Places outside the view are taken off at once; a label inside it
    // fades in and out with the zoom.
    const shown = places.map(() => true)
    const show = (i: number, visible: boolean) => {
        if (shown[i] === visible) return
        shown[i] = visible
        labels[i].applyStyleDirective(visible ? "@class-remove hidden" : "@class hidden")
    }
    const draw = () => {
        const frame = rvg.frame
        places.forEach((_, i) => {
            const p      = screen(at[i])
            const inView = p.x > Boxes.left(frame).value - 200 && p.x < Boxes.right(frame).value
                && p.y > Boxes.top(frame).value - 20 && p.y < Boxes.bottom(frame).value + 20
            dots[i].mounted.value   = inView
            labels[i].mounted.value = inView
            if (!inView) return
            Circles.circleAt(p, dotRadius, dots[i])
            Points.move(p, labelGap, 0, labels[i])
            show(i, zoom >= showFrom[i])
        })
        zoomLabel.value = `zoom ${zoom.toFixed(1)}`
    }
    Reactive.do([rvg.frame], draw)

    // ─── Zoom with the wheel, around the pointer; pan by dragging ─────
    // The point under the pointer stays under the pointer.
    const pointer = (event: MouseEvent) => {
        const r = div.getBoundingClientRect()
        return { x: event.clientX - r.left, y: event.clientY - r.top }
    }
    div.addEventListener("wheel", event => {
        event.preventDefault()
        const q   = pointer(event)
        const mid = Boxes.center(rvg.frame)
        const under = { x: center.x + (q.x - mid.x) / worldSize(zoom), y: center.y + (q.y - mid.y) / worldSize(zoom) }
        zoom   = Math.min(maxZoom, Math.max(minZoom, zoom - event.deltaY * 0.002))
        center = { x: under.x - (q.x - mid.x) / worldSize(zoom), y: under.y - (q.y - mid.y) / worldSize(zoom) }
        draw()
    }, { passive: false })
    let last: { x: number, y: number } | null = null
    div.addEventListener("pointerdown", event => { last = pointer(event) })
    window.addEventListener("pointermove", event => {
        if (!last) return
        const q = pointer(event)
        center = { x: center.x - (q.x - last.x) / worldSize(zoom), y: center.y - (q.y - last.y) / worldSize(zoom) }
        last   = q
        draw()
    })
    window.addEventListener("pointerup", () => { last = null })
}
