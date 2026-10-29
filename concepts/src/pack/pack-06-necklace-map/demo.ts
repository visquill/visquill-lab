// @name Necklace Map
// @category Pack

// Demonstrates Pack.circlesAlongPolygon: a necklace map. Each island of a
// generated archipelago gets a circle sized by its population; the circles
// sit on a necklace around the map, each near the point of the necklace
// closest to its island. The necklace is a ring or the islands' outline
// grown outward (Offsets.convexContour); switching morphs one into the
// other, and the circles are placed on the necklace in every frame. The
// populations run from 2000 to 2040 and back; the circles follow their new
// places with Animate.shape.followAll. Hover a circle or an island to see
// which belong together.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Polygons, Pins, Vectors, Circles, Values, Pack, Offsets, Animate, Svg,
    type Circle, type Point, type RvgAnimation,
} from "@visquill/visquill-gdk"
import { generateArchipelago } from "./islands"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const islandCount  = 16
const halfWidth    = 1.3     // the archipelago's ellipse, in map units
const halfHeight   = 0.65
const maxRadius    = 0.22    // radius of the largest population of all years, map units
const distance     = 0.25    // necklace distance from the islands, map units (more than maxRadius)
const padding      = 3       // gap between two circles on the necklace, px
const alpha        = 0.15    // follow: share of the remaining way per frame
const firstYear    = 2000
const lastYear     = 2040
const loop         = 24000   // ms, there and back
const buttonWidth  = 60
const buttonHeight = 24
const vertices     = 120     // both necklaces as polygons with this many vertices, for the morph
const morphTime    = 1200    // ms

type Shape = "ring" | "hull"
const notes: Record<Shape, string> = {
    ring: "Ring: one circle around the whole map",
    hull: "Hull: the necklace follows the outline of the islands",
}

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-pack-necklace-map-")
    const canvas = rvg.canvas

    // ─── Map, necklaces and circles ───────────────────────────────────
    const islands = generateArchipelago(3, islandCount, halfWidth, halfHeight)
    const population = (i: number, year: number) => islands[i].population * Math.exp(islands[i].growth * (year - firstYear))
    const largest = Math.max(...islands.map((_, i) => Math.max(population(i, firstYear), population(i, lastYear))))
    // Both necklaces as polygons with the same number of vertices, so that
    // one can morph into the other; the visual is the necklace as drawn.
    let ring       = Polygons.polygon([])
    let hull       = Polygons.polygon([])
    const contour  = canvas.shapes.polygon()
    const ratios   = Array.from({ length: vertices }, (_, k) => ({ value: k / vertices }))
    const necklace = canvas.visuals.polygon("necklace", ratios.map((): [number, number] => [0, 0]))
    // 0: ring, 1: hull; in between while morphing.
    let mix = 0
    const blend = () => {
        for (let k = 0; k < vertices; k++) Vectors.lerp(ring.at(k), hull.at(k), mix, necklace.at(k))
    }
    const shapes  = islands.map(() => canvas.visuals.polygon("island"))
    const leader  = canvas.visuals.segment("leader")
    // Input circles: centred on their island, radius from the population.
    const homes: Circle[]   = islands.map(() => canvas.shapes.circle())
    const targets: Circle[] = islands.map(() => canvas.shapes.circle())
    const symbols = islands.map(() => canvas.visuals.circle("symbol"))
    const middle  = canvas.values.point()
    const scale   = canvas.values.real(1)
    let year = firstYear

    // ─── Info label: what the circles mean, or the hovered island ─────
    const info = canvas.text.label("", "info")

    // ─── Hover: highlight an island and its circle ────────────────────
    let active = -1
    const highlight = (i: number) => {
        if (active >= 0) {
            shapes[active].applyStyleDirective("@class-remove active")
            symbols[active].applyStyleDirective("@class-remove active")
        }
        active = i
        if (i < 0) {
            leader.applyStyleDirective("@class-remove active")
            info.value = "Circle area = population · hover a circle or an island"
            return
        }
        shapes[i].applyStyleDirective("@class active")
        symbols[i].applyStyleDirective("@class active")
        leader.applyStyleDirective("@class active")
        Segments.segment(Circles.center(targets[i]), Circles.center(homes[i]), leader)
        info.value = `${islands[i].name} · ${Math.round(population(i, year)).toLocaleString("en-US")} people`
    }
    for (const item of [shapes, symbols]) {
        item.forEach((visual, i) => {
            Svg.get(visual).addEventListener("pointerenter", () => highlight(i))
            Svg.get(visual).addEventListener("pointerleave", () => highlight(-1))
        })
    }

    // ─── Map and both necklaces in the frame ──────────────────────────
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Boxes.center(rvg.frame), 40, middle)
        // The ring is the larger necklace: it sets the scale.
        const extent = halfWidth + distance + maxRadius
        scale.value  = Math.min(Boxes.width(rvg.frame).value - 40, Boxes.height(rvg.frame).value - 150) / 2 / extent
        const outlines: Point[] = []
        islands.forEach((island, i) => {
            const outline = island.outline.map(p => Points.move(middle, p.x * scale.value, p.y * scale.value))
            Polygons.smooth(outline, 2, shapes[i])
            outlines.push(...outline)
        })
        // The hull: the convex hull of all outlines, grown outward with
        // rounded corners, sampled at even steps, clockwise like the ring.
        Offsets.convexContour(outlines, distance * scale.value, 4, contour)
        if (!Polygons.isClockwise(contour).value) Polygons.reverse(contour, contour)
        hull = Polygons.polygon(Polygons.pinsAt(contour, ratios).map(pin => Pins.getPosition(pin)))
        // The ring: a regular polygon whose first vertex points at the
        // hull's first vertex, so matching vertices lie in the same direction.
        ring = Polygons.regular(Pins.withLength(Pins.fromSegment(middle, hull.at(0)), (halfWidth + distance) * scale.value),
            vertices)
        blend()
    })

    // ─── Year and placement ───────────────────────────────────────────
    const yearLabel = canvas.text.label("", "year")
    let placed = false
    const place = () => {
        islands.forEach((island, i) =>
            Circles.circleAt(Points.move(middle, island.x * scale.value, island.y * scale.value),
                Values.sqrtScale(population(i, year), largest, maxRadius * scale.value), homes[i]))
        // previous keeps the order of the last placement.
        Pack.circlesAlongPolygon(homes, necklace, { padding, maxScale: 1, previous: placed ? targets : undefined }, targets)
        // The first placement is shown at once; after that the circles
        // follow their new places.
        if (!placed) targets.forEach((target, i) => Circles.copy(target, symbols[i]))
        placed = true
        Animate.shape.followAll(symbols, targets, { alpha })
        yearLabel.value = String(Math.round(year))
        highlight(active)
    }
    // A new frame size places the circles afresh.
    Reactive.do([middle, scale], () => { placed = false; place() })

    // ─── Animation, with pause and play ───────────────────────────────
    // The year eases from 2000 to 2040 and back, so the loop has no jump.
    let progress = 0
    let animation: RvgAnimation | null = null
    const play = () => {
        const start = progress
        animation = Animate.progress.repeat(loop, t => {
            progress = (start + t) % 1
            year = firstYear + (lastYear - firstYear) * (1 - Math.cos(2 * Math.PI * progress)) / 2
            place()
        })
    }

    // ─── Buttons: ring or hull, pause or play; note below ─────────────
    const shapeButtons = (["ring", "hull"] as Shape[]).map(s => ({
        shape: s, box: canvas.visuals.box("button"), label: canvas.text.label(s, "button-label"),
    }))
    const playButton = canvas.visuals.box("button")
    const playLabel  = canvas.text.label("pause", "button-label")
    const note       = canvas.text.label("", "note")
    let morph: RvgAnimation | null = null
    const select = (s: Shape) => {
        for (const b of shapeButtons) b.box.applyStyleDirective(b.shape === s ? "@class selected" : "@class-remove selected")
        note.value = notes[s]
        // Morph the necklace and place the circles on it in every frame.
        morph?.cancel()
        const from = mix, to = s === "ring" ? 0 : 1
        morph = Animate.progress.eased(morphTime, t => {
            mix = from + (to - from) * t
            blend()
            place()
        })
    }
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 20)
        shapeButtons.forEach((b, k) => {
            Boxes.box(Points.moveRight(left, k * (buttonWidth + 6)), buttonWidth, buttonHeight, b.box)
            Boxes.center(b.box, b.label)
        })
        Boxes.box(Points.moveRight(left, 2 * (buttonWidth + 6) + 16), buttonWidth, buttonHeight, playButton)
        Boxes.center(playButton, playLabel)
        Points.moveDown(left, buttonHeight + 16, note)
        Points.moveDown(left, buttonHeight + 38, info)
        Points.move(Boxes.topRight(rvg.frame), -24, 45, yearLabel)
    })
    for (const b of shapeButtons) Svg.get(b.box).addEventListener("click", () => select(b.shape))
    Svg.get(playButton).addEventListener("click", () => {
        if (animation) {
            animation.cancel()
            animation       = null
            playLabel.value = "play"
        } else {
            play()
            playLabel.value = "pause"
        }
    })
    select("ring")
    play()
}
