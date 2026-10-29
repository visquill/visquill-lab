// @name Peak Labels
// @category Separate

// Demonstrates Separate.boxes on diagonal labels: all labels start on one
// horizontal line at the same angle. Where a label meets that line, it
// covers an interval; if these intervals don't overlap, the labels don't
// either. So the demo separates the intervals, as boxes along x.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Pins, Vectors, Polygons, Polylines, Circles, Arcs,
    Separate, Svg,
    type Box,
} from "@visquill/visquill-gdk"
import { generateTerrain, maxPeaks } from "./terrain"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const margin       = { left: 110, right: 40, bottom: 30 }
const lineRatio    = 0.5     // height of the label line, as part of the frame
const terrainGap   = 40      // from the label line down to the highest summit
const labelHeight  = 22      // text height of the labels (18px font)
const padding      = 3       // smallest gap between two footprints
const dialRadius   = 50
const minAngle     = 30 * Math.PI / 180    // flattest label angle
const buttonWidth  = 60
const buttonHeight = 24
const buttonGap    = 6

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-peak-labels-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Turn the labels with the handle · switch separation · new terrain", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Label line and the angle dial at its left end ────────────────
    const line   = canvas.visuals.segment("label-line")
    const dial   = canvas.visuals.arc("dial")
    const ray    = canvas.visuals.segment("ray")
    const handle = canvas.handles.disk("handle")
    const angle  = canvas.values.real(-35 * Math.PI / 180 + 2 * Math.PI)   // clockwise on screen: up and right
    const pivot  = canvas.values.point()

    Reactive.do([rvg.frame], () => {
        const f = rvg.frame
        const y = Boxes.topLeft(f).y + Boxes.height(f).value * lineRatio
        Points.copy({ x: Boxes.topLeft(f).x + margin.left - dialRadius - 20, y }, pivot)
        Segments.segment(pivot, { x: Boxes.topRight(f).x - margin.right, y }, line)
        Arcs.arcAt(pivot, dialRadius, 1.5 * Math.PI, 0.5 * Math.PI - minAngle, dial)
        Points.placeOnCircle(pivot, dialRadius, angle, handle)
    })
    // Keep the handle on the dial and write its angle back.
    Reactive.do([handle], () => {
        let a = Points.angleAround(pivot, handle).value
        if (a < 0.75 * Math.PI) a = 2 * Math.PI - minAngle   // right of or below the dial
        a = Math.min(Math.max(a, 1.5 * Math.PI), 2 * Math.PI - minAngle)
        Points.placeOnCircle(pivot, dialRadius, a, handle)
        angle.value = a
        Segments.segment(pivot, handle, ray)
    })

    // ─── Terrain and a pool of peak marks ─────────────────────────────
    const terrainShape = canvas.visuals.polygon("terrain")
    const marks = Array.from({ length: maxPeaks }, () => {
        const pin = canvas.values.pin()
        return {
            pin,
            label:     canvas.text.labelAt("", pin, "label", { anchor: "start", flip: false }),
            leader:    canvas.visuals.polyline("leader"),
            footprint: canvas.visuals.box("footprint"),
            summit:    canvas.visuals.circle("summit"),
        }
    })
    const seed     = canvas.values.real(7)
    const separate = canvas.values.bool(true)
    const placed: Box[] = []

    Reactive.do([rvg.frame, seed, separate, handle], () => {
        const terrain = generateTerrain(seed.value)
        const f       = rvg.frame
        const lineY   = Segments.midPoint(line).y
        const left    = Boxes.topLeft(f).x + margin.left
        const right   = Boxes.topRight(f).x - margin.right
        const top     = lineY + terrainGap
        const bottom  = Boxes.bottomLeft(f).y - margin.bottom
        const at = (i: number) => ({
            x: left + (right - left) * i / (terrain.heights.length - 1),
            y: bottom - (bottom - top) * terrain.heights[i],
        })

        const outline = terrain.heights.map((_, i) => at(i))
        Polygons.polygon([...outline, { x: right, y: bottom }, { x: left, y: bottom }], terrainShape)

        // The labels' direction, and their footprint on the line: a band of
        // height h at angle θ cuts the line in an interval of h / sin θ.
        const direction = Vectors.normalize(Vectors.direction(pivot, handle))
        const sin = -direction.y
        const peaks  = terrain.peaks
        const wanted = peaks.map((peak, i) => {
            marks[i].label.value = `${peak.name} ${peak.metres} m`
            // The footprint ends at the summit's x: there the leader ends
            // and the label's lower left corner sits.
            const width = labelHeight / sin
            return Boxes.box({ x: at(peak.index).x - width, y: lineY - 3 }, width, 6)
        })
        const boxes = separate.value
            ? Separate.boxesAlongAxis(wanted, "x", { padding, min: left, max: right }, placed)
            : wanted

        marks.forEach((mark, i) => {
            const shown = i < peaks.length
            mark.label.mounted.value     = shown
            mark.leader.mounted.value    = shown
            mark.footprint.mounted.value = shown
            mark.summit.mounted.value    = shown
            if (!shown) return
            const summit = at(peaks[i].index)
            const foot   = { x: Boxes.topRight(boxes[i]).x, y: lineY }
            // The pin runs through the middle of the text: half its height
            // to the left of the foot, so that the lower left corner of the
            // text is at the foot.
            Pins.withOrientation(foot, direction, mark.pin)
            Pins.moveLeft(mark.pin, labelHeight / 2, mark.pin)
            Boxes.copy(boxes[i], mark.footprint)
            Circles.circleAt(summit, 3, mark.summit)
            Polylines.polyline([summit, { x: summit.x, y: lineY + 12 }, foot], mark.leader)
        })
    })

    // ─── Buttons: separation on / off, new terrain ────────────────────
    const title   = canvas.text.label("separate", "row-title")
    const buttons = [
        { name: "on",  box: canvas.visuals.box("button"), label: canvas.text.label("on",  "button-label") },
        { name: "off", box: canvas.visuals.box("button"), label: canvas.text.label("off", "button-label") },
        { name: "new terrain", box: canvas.visuals.box("button"), label: canvas.text.label("new terrain", "button-label") },
    ]
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 55)
        Points.move(left, 0, buttonHeight / 2, title)
        let x = 80
        buttons.forEach(({ box, label }, i) => {
            const width = i === 2 ? 2 * buttonWidth : buttonWidth
            if (i === 2) x += 3 * buttonGap
            Boxes.box(Points.moveRight(left, x), width, buttonHeight, box)
            Boxes.center(box, label)
            x += width + buttonGap
        })
    })
    const select = (on: boolean) => {
        buttons.slice(0, 2).forEach(({ box, label }, i) => {
            const directive = (i === 0) === on ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        separate.value = on
    }
    Svg.get(buttons[0].box).addEventListener("click", () => select(true))
    Svg.get(buttons[1].box).addEventListener("click", () => select(false))
    Svg.get(buttons[2].box).addEventListener("click", () => { seed.value = seed.value + 1 })
    select(true)
}
