// @name Packed into a Circle
// @category Pack

// Demonstrates Pack.circlesInCircle: bubbles are packed and the whole
// packing, positions, radii and padding, is scaled so that it fits into a
// circle. Drag the handle on the rim to resize the circle: the packing
// grows and shrinks evenly, the bubbles keep their arrangement.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Values, Pack,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateValues } from "./values"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const bubbleCount = 60
const maxRadius   = 40      // radius of the largest value before scaling
const padding     = 2       // in the units of maxRadius: scaled with the packing
const minRadius   = 40      // smallest radius of the circle

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-pack-in-circle-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the handle on the rim to resize the circle", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── The circle: centred, its rim at the handle ───────────────────
    const center = canvas.values.point()
    const rim    = canvas.handles.disk("handle")
    const area   = canvas.visuals.circle("area")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Boxes.center(rvg.frame), 20, center)
        Points.move(center, 200, 120, rim)
    })

    // ─── Bubbles: only the radii of the input circles count ───────────
    const values  = generateValues(5, bubbleCount)
    const largest = Math.max(...values)
    const sizes: Circle[] = values.map(value => Circles.circleAt([0, 0], Values.sqrtScale(value, largest, maxRadius)))
    const bubbles = values.map((_, i) => canvas.visuals.circle(`bubble-${i % 3}`))
    const scale   = canvas.text.label("", "scale")

    // ─── Pack into the circle ─────────────────────────────────────────
    Reactive.do([center, rim], () => {
        Circles.circleAt(center, Math.max(minRadius, Points.distanceToPoint(center, rim).value), area)
        Pack.circlesInCircle(sizes, area, { padding }, bubbles)
        // All radii are scaled by the same factor.
        const factor = Circles.radius(bubbles[0]).value / Circles.radius(sizes[0]).value
        scale.value  = `bubbles at ${Math.round(100 * factor)} %`
        Points.move(Boxes.bottomLeft(rvg.frame), 20, -20, scale)
    })
}
