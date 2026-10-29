// @name Necklace along a Coast
// @category Pack

// Demonstrates Pack.circlesAlongPolyline: a necklace map along an open
// curve. Each town on a generated coast gets a circle sized by its
// population; the circles sit on a line out at sea, each near the point of
// the line closest to its town. Drag the three handles to bend the line or
// move its ends: circles whose towns lie beyond an end are placed next to it.
// When the order changes, the circles move along the line to their new
// places, never across the sea.

import {
    VisQuill, Reactive, Animate, Boxes, Segments, Points, Polygons, Polylines, Circles, Values, Pack, Svg,
    type Circle, type Point,
} from "@visquill/visquill-gdk"
import { generateCoast } from "./towns"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const townCount = 14
const maxRadius = 0.11      // radius of the largest population, map units
const padding   = 3         // gap between two circles on the line, px
const landDepth = 0.8       // land below the coast, map units
const seaDepth  = 0.75      // sea above the coast, map units
const alpha     = 0.15      // follow: share of the remaining way per frame

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-pack-necklace-coast-")
    const canvas = rvg.canvas

    // ─── Map: sea, land, towns ────────────────────────────────────────
    const { coastline, towns } = generateCoast(11, townCount)
    const largest = Math.max(...towns.map(town => town.population))
    const sea     = canvas.visuals.polygon("sea")
    const land    = canvas.visuals.polygon("land")
    const dots    = towns.map(() => canvas.visuals.circle("town"))
    const necklace = canvas.visuals.polyline("necklace")
    const leader  = canvas.visuals.segment("leader")
    // Input circles: centred on their town, radius from the population.
    const homes: Circle[] = towns.map(() => canvas.shapes.circle())
    const symbols = towns.map(() => canvas.visuals.circle("symbol"))
    // Where the packing puts each circle, and where each circle is drawn:
    // a position along the line (0 … 1) and a radius.
    const targets = towns.map(() => canvas.shapes.circle())
    const along   = towns.map(() => canvas.values.real())
    const radius  = towns.map(() => canvas.values.real())

    // ─── Handles: the line's ends and its middle ──────────────────────
    const handles = [0, 1, 2].map(() => canvas.handles.disk("handle"))

    // ─── Instruction and info labels ──────────────────────────────────
    const instructions = canvas.text.label("Drag the handles to bend the line · hover a circle or a town", "instructions")
    const info         = canvas.text.label("", "info")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
        Points.move(Boxes.topLeft(rvg.frame), 20, 30, info)
    })

    // ─── Hover: highlight a town and its circle ───────────────────────
    let active = -1
    const highlight = (i: number) => {
        if (active >= 0) {
            dots[active].applyStyleDirective("@class-remove active")
            symbols[active].applyStyleDirective("@class-remove active")
        }
        active = i
        if (i < 0) {
            leader.applyStyleDirective("@class-remove active")
            info.value = "Circle area = population"
            return
        }
        dots[i].applyStyleDirective("@class active")
        symbols[i].applyStyleDirective("@class active")
        leader.applyStyleDirective("@class active")
        Segments.segment(Circles.center(symbols[i]), Circles.center(homes[i]), leader)
        info.value = `${towns[i].name} · ${towns[i].population.toLocaleString("en-US")} people`
    }
    for (const item of [dots, symbols]) {
        item.forEach((visual, i) => {
            Svg.get(visual).addEventListener("pointerenter", () => highlight(i))
            Svg.get(visual).addEventListener("pointerleave", () => highlight(-1))
        })
    }

    // ─── Map in the frame; handles back to their start ────────────────
    Reactive.do([rvg.frame], () => {
        const middle = Points.moveDown(Boxes.center(rvg.frame), 25)
        const scale  = Math.min(Boxes.width(rvg.frame).value / 3.2,
                                (Boxes.height(rvg.frame).value - 80) / (landDepth + seaDepth))
        const at = (x: number, y: number) => Points.move(middle, x * scale, y * scale)
        const coast: Point[] = coastline.map(p => at(p.x, p.y))
        Polygons.polygon([at(-1.6, -seaDepth), ...coast, at(1.6, -seaDepth)], sea)
        Polygons.polygon([at(-1.6, landDepth), ...coast, at(1.6, landDepth)], land)
        towns.forEach((town, i) => {
            Circles.circleAt(at(town.x, town.y), Values.sqrtScale(town.population, largest, maxRadius * scale), homes[i])
            Circles.circleAt(Circles.center(homes[i]), 3, dots[i])
        })
        Points.copy(at(-1.3, -0.4), handles[0])
        Points.copy(at(0, -0.5), handles[1])
        Points.copy(at(1.3, -0.4), handles[2])
    })

    // ─── Place the circles on the line ────────────────────────────────
    let placed = false
    Reactive.do([...handles], () => {
        Polylines.smooth(handles, 3, necklace)
        // maxScale 1: the circles never grow beyond their given size.
        Pack.circlesAlongPolyline(homes, necklace, { padding, maxScale: 1 }, targets)
        // The circles follow their targets along the line: position and
        // radius move, the circle stays on the line. The first placement
        // is shown at once.
        targets.forEach((target, i) => {
            const position = Polylines.closestPosition(necklace, Circles.center(target))
            if (placed) {
                Animate.real.follow(along[i], position, { alpha })
                Animate.real.follow(radius[i], Circles.radius(target), { alpha })
            } else {
                along[i].value  = position.value
                radius[i].value = Circles.radius(target).value
            }
        })
        placed = true
    })

    // ─── Draw each circle at its position on the line ─────────────────
    symbols.forEach((symbol, i) => Reactive.do([necklace, along[i], radius[i]], () => {
        Circles.circleAt(Polylines.pointAt(necklace, along[i]), radius[i], symbol)
        if (i === active) highlight(i)
    }))
}
