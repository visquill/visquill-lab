// @name Necklace on an Arc
// @category Pack

// Demonstrates Pack.circlesAlongCircle and Pack.circlesAlongArc: a necklace
// map of a generated archipelago on a full circle or on part of one. Each
// island gets a circle sized by its population, placed on the necklace near
// the point closest to its island. On an arc, all circles stay between its
// ends: drag the ends to shorten the arc, and once the circles no longer
// fit, they shrink together. The circles follow their new places along the
// circle line, by their angle around the map. Hover a circle or an island
// to see which belong together.

import {
    VisQuill, Reactive, Boxes, Points, Segments, Circles, Values, Arcs, Polygons, Pack, Animate, Svg,
    type Circle,
} from "@visquill/visquill-gdk"
import { generateArchipelago } from "./islands"
import "./styles.css"

// ─── Layout ───────────────────────────────────────────────────────────────
const islandCount  = 16
const halfWidth    = 1.3     // the archipelago's ellipse, in map units
const halfHeight   = 0.65
const maxRadius    = 0.22    // radius of the largest population, map units
const distance     = 0.25    // necklace distance beyond the archipelago, map units
const padding      = 3       // gap between two circles on the necklace, px
const alpha        = 0.15    // follow: share of the remaining way per frame
const year         = 20      // populations 20 years after the start
const buttonWidth  = 60
const buttonHeight = 24

// The arc's ends at the start: lower left and lower right, so the arc
// leaves a gap below the map. Angle 0 points right; positive angles turn
// clockwise on screen.
const startAngle = Math.PI / 2 + 0.7
const endAngle   = Math.PI / 2 - 0.7

type Shape = "circle" | "arc"
const notes: Record<Shape, string> = {
    circle: "Circle: Pack.circlesAlongCircle around the whole map",
    arc:    "Arc: Pack.circlesAlongArc · drag the ends; the circles stay between them",
}

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-pack-necklace-arc-")
    const canvas = rvg.canvas

    // ─── Map, necklace and circles ────────────────────────────────────
    const islands    = generateArchipelago(3, islandCount, halfWidth, halfHeight)
    const population = islands.map(island => island.population * Math.exp(island.growth * year))
    const largest    = Math.max(...population)

    const shapes  = islands.map(() => canvas.visuals.polygon("island"))
    const ring    = canvas.visuals.circle("necklace")
    const arc     = canvas.visuals.arc("necklace")
    const leader  = canvas.visuals.segment("leader")
    const symbols = islands.map(() => canvas.visuals.circle("symbol"))
    // Input circles: centred on their island, radius from the population.
    const homes: Circle[]   = islands.map(() => canvas.shapes.circle())
    const targets: Circle[] = islands.map(() => canvas.shapes.circle())
    const middle  = canvas.values.point()
    const radius  = canvas.values.real(1)
    const hStart  = canvas.handles.disk("end-handle")
    const hEnd    = canvas.handles.disk("end-handle")
    let shape: Shape = "arc"

    // ─── Map in the frame; the arc's ends back at their start ─────────
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Boxes.center(rvg.frame), 40, middle)
        const extent = halfWidth + distance + maxRadius
        const scale  = Math.min(Boxes.width(rvg.frame).value - 40, Boxes.height(rvg.frame).value - 150) / 2 / extent
        radius.value = (halfWidth + distance) * scale
        islands.forEach((island, i) => {
            Polygons.smooth(island.outline.map(p => Points.move(middle, p.x * scale, p.y * scale)), 2, shapes[i])
            Circles.circleAt(Points.move(middle, island.x * scale, island.y * scale),
                Values.sqrtScale(population[i], largest, maxRadius * scale), homes[i])
        })
        Circles.circleAt(middle, radius, ring)
        Points.placeOnCircle(middle, radius, startAngle, hStart)
        Points.placeOnCircle(middle, radius, endAngle, hEnd)
    })

    // ─── The ends stay on the circle line, like a slider on its track ─
    for (const handle of [hStart, hEnd]) {
        Reactive.do([handle], () => {
            Points.placeOnCircle(middle, radius, Points.angleAround(middle, handle), handle)
        })
    }

    // ─── Placement ────────────────────────────────────────────────────
    // The arc runs clockwise from the first handle to the second.
    // Each circle as drawn: its angle around the middle and its radius.
    const angles = islands.map(() => canvas.values.real(0))
    const sizes  = islands.map(() => canvas.values.real(0))
    let placed = false
    const place = () => {
        if (shape === "circle") {
            Pack.circlesAlongCircle(homes, ring, { padding, maxScale: 1 }, targets)
        } else {
            Arcs.arcFromPoints(middle, hStart, hEnd, true, arc)
            Pack.circlesAlongArc(homes, arc, { padding, maxScale: 1 }, targets)
        }
        // Circle and arc lie on the same circle line, so a target is an
        // angle around the middle. The circles follow angle and radius:
        // they move along the line, never across the map. The angle is
        // taken the short way round. The first placement is shown at once.
        targets.forEach((target, i) => {
            const to   = Points.angleAround(middle, Circles.center(target)).value
            const turn = Math.round((angles[i].value - to) / (2 * Math.PI))
            if (placed) {
                Animate.real.follow(angles[i], to + turn * 2 * Math.PI, { alpha })
                Animate.real.follow(sizes[i], Circles.radius(target), { alpha })
            } else {
                angles[i].value = to
                sizes[i].value  = Circles.radius(target).value
            }
        })
        placed = true
    }
    // A new frame size places the circles afresh; dragging an end follows.
    Reactive.do([middle, radius], () => { placed = false; place() })
    Reactive.do([hStart, hEnd], place)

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
        Segments.segment(Circles.center(symbols[i]), Circles.center(homes[i]), leader)
        info.value = `${islands[i].name} · ${Math.round(population[i]).toLocaleString("en-US")} people`
    }
    for (const item of [shapes, symbols]) {
        item.forEach((visual, i) => {
            Svg.get(visual).addEventListener("pointerenter", () => highlight(i))
            Svg.get(visual).addEventListener("pointerleave", () => highlight(-1))
        })
    }

    // ─── Draw each circle at its angle ────────────────────────────────
    symbols.forEach((symbol, i) => Reactive.do([middle, radius, angles[i], sizes[i]], () => {
        Circles.circleAt(Points.placeOnCircle(middle, radius, angles[i]), sizes[i], symbol)
        if (i === active) highlight(i)
    }))

    // ─── Buttons: circle or arc; note and info below ──────────────────
    const buttons = (["circle", "arc"] as Shape[]).map(s => ({
        shape: s, box: canvas.visuals.box("button"), label: canvas.text.label(s, "button-label"),
    }))
    const note = canvas.text.label("", "note")
    const select = (s: Shape) => {
        for (const b of buttons) b.box.applyStyleDirective(b.shape === s ? "@class selected" : "@class-remove selected")
        note.value = notes[s]
        shape = s
        // Only the chosen necklace and its handles are shown.
        const isArc = s === "arc"
        ring.mounted.value   = !isArc
        arc.mounted.value    = isArc
        hStart.mounted.value = isArc
        hEnd.mounted.value   = isArc
        place()
    }
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 20)
        buttons.forEach((b, k) => {
            Boxes.box(Points.moveRight(left, k * (buttonWidth + 6)), buttonWidth, buttonHeight, b.box)
            Boxes.center(b.box, b.label)
        })
        Points.moveDown(left, buttonHeight + 16, note)
        Points.moveDown(left, buttonHeight + 38, info)
    })
    for (const b of buttons) Svg.get(b.box).addEventListener("click", () => select(b.shape))
    select("arc")
    highlight(-1)
}
