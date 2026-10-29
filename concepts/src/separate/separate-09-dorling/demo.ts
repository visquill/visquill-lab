// @name Dorling Cartogram
// @category Separate

// Demonstrates Separate.circles for a Dorling cartogram: each town on a
// generated map is a circle sized by its population, moved apart until no
// circles overlap. The years run from 2000 to 2040 and back; every frame
// starts from the last layout, so the circles keep their neighbours while
// they grow and shrink.

import {
    VisQuill, Reactive, Boxes, Points, Circles, Polygons, Values, Separate, Animate, Svg,
    type Circle, type RvgAnimation,
} from "@visquill/visquill-gdk"
import { generateCountry } from "./towns"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const maxRadius    = 50      // radius of the largest population of all years
const padding      = 1
const firstYear    = 2000
const lastYear     = 2040
const loop         = 24000   // ms, there and back
const buttonWidth  = 70
const buttonHeight = 24

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-separate-dorling-")
    const canvas = rvg.canvas

    // ─── Map: outline and towns at their places ───────────────────────
    const country  = generateCountry(4)
    const towns    = country.towns
    const outline  = canvas.visuals.polygon("outline")
    const homes: Circle[] = towns.map(() => canvas.shapes.circle())
    const bubbles  = towns.map(t => canvas.visuals.circle(`region-${t.region}`))
    const population = (i: number, year: number) => towns[i].population * Math.exp(towns[i].growth * (year - firstYear))
    const largest  = Math.max(...towns.map((_, i) => Math.max(population(i, firstYear), population(i, lastYear))))

    // The map's coordinates (x -1.3 to 1.3, y -0.9 to 0.9) scaled into the
    // frame below the controls.
    const center = canvas.values.point()
    const scale  = canvas.values.real(1)
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Boxes.center(rvg.frame), 35, center)
        scale.value = Math.min(Boxes.width(rvg.frame).value / 2.8, (Boxes.height(rvg.frame).value - 150) / 1.9)
        Polygons.smooth(country.outline.map(p => Points.move(center, p.x * scale.value, p.y * scale.value)), 2, outline)
    })

    // ─── Year and placement ───────────────────────────────────────────
    const yearLabel = canvas.text.label("", "year")
    let year   = firstYear
    let placed = false
    const place = () => {
        towns.forEach((t, i) => Circles.circleAt(Points.move(center, t.x * scale.value, t.y * scale.value),
            Values.sqrtScale(population(i, year), largest, maxRadius), homes[i]))
        Separate.circles(homes, {
            padding,
            previous: placed ? bubbles : undefined,
        }, bubbles)
        placed = true
        yearLabel.value = String(Math.round(year))
    }
    // A new frame size places the circles afresh.
    Reactive.do([center, scale], () => { placed = false; place() })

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

    const button = canvas.visuals.box("button")
    const label  = canvas.text.label("pause", "button-label")
    const note   = canvas.text.label("Circle area = population · the west grows fast, the south shrinks", "note")
    Reactive.do([rvg.frame], () => {
        const left = Points.move(Boxes.topLeft(rvg.frame), 20, 30)
        Boxes.box(left, buttonWidth, buttonHeight, button)
        Boxes.center(button, label)
        Points.move(left, buttonWidth + 16, buttonHeight / 2, note)
        Points.move(Boxes.topRight(rvg.frame), -24, 45, yearLabel)
    })
    Svg.get(button).addEventListener("click", () => {
        if (animation) {
            animation.cancel()
            animation   = null
            label.value = "play"
        } else {
            play()
            label.value = "pause"
        }
    })
    play()
}
