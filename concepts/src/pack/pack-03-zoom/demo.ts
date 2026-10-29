// @name Zoomable Packing
// @category Pack

// Demonstrates Pack.circlesAround with groups inside a viewport: the
// products of a made-up shop are packed once, one cluster per department.
// Click a department to zoom into it (Fits.circleInBox on its outline,
// animated with Animate.pin.easedAt); its product names and sales appear.
// Click the background or "overview" to zoom back out.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Values, Pack, Fits, Animate, Svg,
    type Circle,
} from "@visquill/visquill-gdk"
import { departments, generateProducts } from "./shop"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const maxRadius     = 30      // radius of the best-selling product (world units)
const padding       = 2
const groupPadding  = 36      // between two departments
const viewportInset = 20
const viewportTop   = 70      // room for the buttons above the viewport
const zoomDuration  = 700     // ms
const buttonWidth   = 90
const buttonHeight  = 24
const charWidth     = 2.5     // average character width of a product label (font size 5, world units)

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-pack-zoom-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Click a department to zoom in · click the background or \"overview\" to zoom out", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Viewport ─────────────────────────────────────────────────────
    const viewport = canvas.viewports.box({ panning: true, zooming: true })
    const content  = viewport.content
    const rim      = viewport.frame.visuals.box("rim")

    // ─── Pack once, in world units around (0, 0) ──────────────────────
    const products = generateProducts(2)
    const largest  = Math.max(...products.map(p => p.sales))
    const sizes: Circle[] = products.map(p => Circles.circleAt([0, 0], Values.sqrtScale(p.sales, largest, maxRadius)))
    const groups   = products.map(p => p.department)
    const shop     = content.visuals.circle("shop")
    const outlines = departments.map(() => content.visuals.circle("outline"))
    const bubbles  = products.map(p => content.visuals.circle(`bubble-${p.department}`))
    Pack.circlesAround(sizes, [0, 0], { padding, groups, groupPadding }, bubbles)

    // Outline and name per department; product names inside the bubbles,
    // shown only while their department is in focus and only where the
    // text fits into the bubble.
    const texts         = products.map(p => `${p.name}\u00a0${Math.round(p.sales)}`)
    const fits          = texts.map((text, i) => text.length * charWidth <= 1.8 * Circles.radius(bubbles[i]).value)
    const productLabels = texts.map((text, i) => {
        const label = content.text.label(text, "product")
        Points.copy(Circles.center(bubbles[i]), label)
        return label
    })
    const names = departments.map((d, k) => {
        Circles.enclosing(bubbles.filter((_, i) => groups[i] === k), outlines[k])
        const name = content.text.label(d.name, "name")
        Points.moveUp(Circles.center(outlines[k]), Circles.radius(outlines[k]).value + 10, name)
        return name
    })
    // The shop around the department outlines (not the bubbles, else
    // outlines at the edge stick out), half a group padding apart.
    Circles.enclosing(outlines, shop)
    Circles.circleAt(Circles.center(shop), Circles.radius(shop).value + groupPadding / 2, shop)

    // ─── Zoom: fit a circle into the viewport, animated ───────────────
    let focus = -1
    const zoomTo = (circle: Circle, department: number, duration: number) => {
        focus = department
        const target = Fits.circleInBox(circle, viewport.boundary)
        Animate.pin.easedAt(viewport.origin, target, Boxes.center(viewport.boundary), duration)
        productLabels.forEach((label, i) => label.applyStyleDirective(
            groups[i] === department && fits[i] ? "@class-remove hidden" : "@class hidden"))
        // Department names only in the overview; zoomed in they would be huge.
        names.forEach(name => name.applyStyleDirective(department === -1 ? "@class-remove hidden" : "@class hidden"))
    }
    Reactive.do([rvg.frame], () => {
        Boxes.box(Points.move(Boxes.topLeft(rvg.frame), viewportInset, viewportTop),
            Boxes.width(rvg.frame).value - 2 * viewportInset,
            Boxes.height(rvg.frame).value - viewportTop - viewportInset, viewport.boundary)
        Boxes.copy(viewport.boundary, rim)
        // A new frame size shows the whole shop again.
        zoomTo(shop, -1, 0)
    })
    outlines.forEach((outline, k) => Svg.get(outline).addEventListener("click", () => zoomTo(outline, k, zoomDuration)))
    bubbles.forEach((bubble, i) => Svg.get(bubble).addEventListener("click", () => zoomTo(outlines[groups[i]], groups[i], zoomDuration)))
    Svg.get(shop).addEventListener("click", () => zoomTo(shop, -1, zoomDuration))

    // ─── Button: overview ─────────────────────────────────────────────
    const overview = { box: canvas.visuals.box("button"), label: canvas.text.label("overview", "button-label") }
    Reactive.do([rvg.frame], () => {
        Boxes.box(Points.move(Boxes.topLeft(rvg.frame), viewportInset, 35), buttonWidth, buttonHeight, overview.box)
        Boxes.center(overview.box, overview.label)
    })
    Svg.get(overview.box).addEventListener("click", () => { if (focus !== -1) zoomTo(shop, -1, zoomDuration) })
}
