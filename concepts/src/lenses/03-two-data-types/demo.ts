// @name Two Data Types
// @category Lenses

import {
    VisQuill, Reactive, Animate, Attach, Boxes, Points, Svg,
    type StringValue, type Real, type Polyline, type RvgGroup
} from "@visquill/visquill-gdk"
import {createPoints2D} from "../../utils/decoration"
import './styles.css'

// Configuration
// Each button cycles through its list; the lens animates to the new value.

const radii      = [80, 100, 120, 140]
const spans      = [Math.PI / 1.25, Math.PI]
const rotations  = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]
const barOffsets = [10, 20, 30, 40]
const barWidth   = 20
const BUTTON     = {x: 10, y: 20, width: 140, height: 24, gap: 8}

const colors = ["red", "green", "blue", "orange"]
const shapes = ["circle", "square", "triangle", "diamond"]
const numberOfDataPoints = 100

// Bounding box for scatter points
const pointBox = Boxes.box([150, 50], 800, 600)

/**
 * Creates an interactive lens with two barlines reading different dimensions
 * of the same scattered data points. One barline counts by color, the other by shape.
 * Both barlines are anchored to opposite sides of a single draggable ring.
 *
 * @param div - Container element for the graphic
 */
export function run(div: HTMLDivElement) {
    const rvg = VisQuill.create(div, "demos-")
    const canvas = rvg.layer("lenses-two-hedgehog-paths-")

    // Layers
    const pointLayer = canvas.layer()
    const lens = canvas.layer()
    const handle = canvas.handles.disk("handle", Boxes.center(pointBox))

    // Reactive state, animated by the buttons
    const radius    = lens.values.real(radii[0])
    const span      = lens.values.real(spans[0])
    const rotation  = lens.values.real(rotations[0])
    const barOffset = lens.values.real(barOffsets[0])

    // Shape barline rotation (opposite side, π ahead)
    const shapeRotation = lens.values.real(rotation.value + Math.PI)
    Reactive.do([rotation], () => {
        shapeRotation.value = rotation.value + Math.PI
    })

    // Heights and labels for both barlines
    const colorHeights: Real[] = []
    const colorLabels: StringValue[] = []
    const shapeHeights: Real[] = []
    const shapeLabels: StringValue[] = []
    // Build
    const points = createPoints2D(pointLayer, pointBox, numberOfDataPoints, colors, shapes)
    createLens()
    createInteraction()
    // Buttons last, so they sit above the points and the lens
    const controls = canvas.layer()
    const degrees = (v: number) => `${Math.round(v * 180 / Math.PI)}°`
    const pixels = (v: number) => `${v} px`
    cycleButton(controls, 0, "Radius", radii, pixels, radius)
    cycleButton(controls, 1, "Span", spans, degrees, span)
    cycleButton(controls, 2, "Rotation", rotations, degrees, rotation)
    cycleButton(controls, 3, "Offset", barOffsets, pixels, barOffset)
    function createLens() {
        // Shared circular boundary
        const ring = lens.visuals.circle("ring")
        Attach.circleRadiusToValue(ring, radius)

        // Color barline (top half)
        const colorPolyline = lens.visuals.polyline("barline", 5)
        Attach.polylineToCircle(colorPolyline, ring, span, {distance: 10, angle: rotation})

        const colorBars = barsAlongBaseline(lens, colorPolyline, colors, barOffset)

        colorHeights.push(...colorBars.map(bar => bar.height))
        colorLabels.push(...colorBars.map(bar => bar.count))

        // Shape barline (bottom half, rotated π)
        const shapePolyline = lens.visuals.polyline("barline", 5)
        Attach.polylineToCircle(shapePolyline, ring, span, {distance: 10, angle: shapeRotation})

        const shapeBars = barsAlongBaseline(lens, shapePolyline, shapes, barOffset)

        shapeHeights.push(...shapeBars.map(bar => bar.height))
        shapeLabels.push(...shapeBars.map(bar => bar.count))

        // Pin lens to handle
        Attach.pointToPoint(lens.anchor, handle)
    }

    function createInteraction() {
        // Recount when lens moves or resizes
        Reactive.do([lens.anchor, radius], () => {
            updateBarline(colorHeights, colorLabels, (c, s) => points[c][s])
            updateBarline(shapeHeights, shapeLabels, (c, s) => points[c][s], true)
        })

        function updateBarline(
            heights: Real[],
            labels: StringValue[],
            getPoints: (i: number, j: number) => any[],
            transpose = false
        ) {
            const outerLen = transpose ? shapes.length : colors.length
            const innerLen = transpose ? colors.length : shapes.length

            for (let i = 0; i < outerLen; i++) {
                let count = 0
                for (let j = 0; j < innerLen; j++) {
                    const pts = transpose ? getPoints(j, i) : getPoints(i, j)
                    for (const point of pts) {
                        if (Points.distanceToPoint(point, lens.anchor).value < radius.value) {
                            count += 1
                        }
                    }
                }
                Animate.real.follow(heights[i], count / numberOfDataPoints * 400)
                labels[i].value = count.toString()
            }
        }
    }
}

// ─── Bars along the baseline ──────────────────────────────────────────────────

// One bar per segment of the baseline: a pin on the segment, moved out by
// barOffset, and a rectangle standing on it. The caption sits on the segment,
// the count on top of the bar.
function barsAlongBaseline(group: RvgGroup, baseline: Polyline, names: string[], barOffset: Real) {
    return names.map((name, i) => {
        const height = group.values.real()
        const foot = group.values.pin()
        Attach.pointToShapeSegment(foot, baseline, i, {distance: barOffset})
        const bar = group.visuals.rectangle("bar-" + name)
        Attach.rectangleToPoint(bar, foot, {width: barWidth, height, anchorY: "bottom"})

        const caption = group.text.label(name, "caption", {oriented: true, flip: "auto"})
        Attach.pointToShapeSegment(caption, baseline, i)
        const count = group.text.label("", "value-label", {oriented: true, flip: "auto"})
        Attach.pointToRectangleEdge(count, bar, {distance: 10, orientation: "relative"})
        return {height, count}
    })
}

// ─── Button ───────────────────────────────────────────────────────────────────

// A box with a label "<title>: <value>". A click shows the next value of the list
// and animates the bound value to it.
function cycleButton(group: RvgGroup, row: number, title: string, values: number[],
                     format: (value: number) => string, value: Real): void {
    const top   = BUTTON.y + row * (BUTTON.height + BUTTON.gap)
    const box   = group.visuals.box("button", [BUTTON.x, top], [BUTTON.x + BUTTON.width, top + BUTTON.height])
    const label = group.text.labelAt("", Boxes.center(box), "button-label")
    let index = 0
    const show = () => label.value = `${title}: ${format(values[index])}`
    show()
    Svg.get(box).addEventListener("click", () => {
        index = (index + 1) % values.length
        show()
        Animate.real.eased(value, values[index], 1000)
    })
}
