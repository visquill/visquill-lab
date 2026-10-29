// @name Move a Pin Along a Route
// @category Animations

// Demonstrates Animate.pin.along: an arrow (a layer's anchor pin) travels a
// route, facing the direction of travel, and comes back. The route is read
// every frame, so it can be bent with the handles while the arrow moves.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Circles, Polylines, Animate, type Point,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const duration = 4000

// The two stations at the ends of the route, and the start positions of the
// handles in between, relative to the centre of the frame.
const stationOffsets = [[-320, 80], [320, 80]]
const handleOffsets  = [[-160, -120], [0, 100], [160, -120]]

// The arrow, drawn around the layer origin and pointing right (+x):
// the pin's orientation turns it.
const arrow = [[14, 0], [-10, -10], [-4, 0], [-10, 10]]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-pin-along-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Drag the handles to bend the route while the arrow moves", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Stations: fixed ends of the route, drawn under the arrow ──────
    const stations = stationOffsets.map(() => canvas.values.point())
    const markers  = stations.map(() => canvas.visuals.circle("station"))
    const names    = ["A", "B"].map(name => canvas.text.label(name, "station-name"))
    Reactive.do([rvg.frame], () => {
        const center = Boxes.center(rvg.frame)
        stations.forEach((station, i) => {
            Points.move(center, stationOffsets[i][0], stationOffsets[i][1], station)
            Circles.circleAt(station, 14, markers[i])
            Points.moveDown(station, 30, names[i])
        })
    })

    // ─── Handles ──────────────────────────────────────────────────────
    // Placed once around the centre; when the frame changes they move with
    // its centre, so a resize keeps the route the user made.
    const handles = handleOffsets.map(() => canvas.handles.disk("handle"))
    let center: Point | null = null
    Reactive.do([rvg.frame], () => {
        const next = Boxes.center(rvg.frame)
        handles.forEach((handle, i) => {
            if (center) Points.move(handle, next.x - center.x, next.y - center.y, handle)
            else Points.move(next, handleOffsets[i][0], handleOffsets[i][1], handle)
        })
        center = next
    })

    // ─── Route: a smoothed polyline from A through the handles to B ───
    const guide = canvas.visuals.polyline("guide")
    const route = canvas.visuals.polyline("route")
    Reactive.do([...stations, ...handles], () => {
        const controls = [stations[0], ...handles, stations[1]]
        Polylines.copy(controls, guide)
        Polylines.smooth(controls, 4, route)
    })

    // ─── Arrow: a layer whose anchor pin travels the route ────────────
    // Created after the stations, so it is drawn above them.
    const traveller = canvas.layer()
    traveller.visuals.polygon("arrow", arrow)

    // There and back: from 1 to 0 moves backwards, and the arrow turns round.
    const travel = (forward: boolean) => {
        Animate.pin.along(traveller.anchor, route, duration, {
            from: forward ? 0 : 1,
            to:   forward ? 1 : 0,
            onComplete: () => travel(!forward),
        })
    }
    travel(true)
}
