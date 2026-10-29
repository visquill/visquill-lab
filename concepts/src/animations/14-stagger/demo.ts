// @name Staggered Bars
// @category Animations

// Demonstrates Animate.shape.morphAll with stagger: twelve bars move to
// their new places one after another, with one handle for all of them.
// onComplete is called once, after the last bar has arrived.

import {
    VisQuill, Reactive, Boxes, Segments, Points, Values, Animate, EasingFunctions, Svg,
    type Box, type Real, type RvgGraphic, type RvgGroup, type RvgAnimation, type RvgAnchoredText,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const chartWidth         = 660
const chartHeight        = 300
const barGap             = 10
const buttonWidth        = 120
const buttonHeight       = 26
const buttonGap          = 8
const buttonTop          = 60
const sliderHalfWidth    = 120
const sliderBottomOffset = 60
const duration           = 600

// ─── Data (sample) ────────────────────────────────────────────────────────
// Rainfall per month in mm.
const months   = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const rainfall = [62, 48, 55, 41, 58, 70, 82, 77, 54, 63, 71, 66]
const maxValue = 90

const calendar = months.map((_, i) => i)
const sorted   = [...calendar].sort((a, b) => rainfall[b] - rainfall[a])
const orders   = [
    { name: "Calendar order", order: calendar },
    { name: "Sorted",         order: sorted },
]

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-stagger-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label("Switch the order · drag the slider to change the stagger", "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Chart ────────────────────────────────────────────────────────
    const chart    = canvas.shapes.box()
    const baseline = canvas.visuals.segment("baseline")
    const bars     = months.map(() => canvas.visuals.box("bar"))
    const names    = months.map(name => canvas.text.label(name, "month"))
    const values   = rainfall.map(v => canvas.text.label(`${v}`, "value"))
    const status   = canvas.text.label("", "status")

    Reactive.do([rvg.frame], () => {
        Boxes.centeredBox(Points.moveUp(Boxes.center(rvg.frame), 10), chartWidth, chartHeight, chart)
        Segments.segment(Boxes.bottomLeft(chart), Boxes.bottomRight(chart), baseline)
        Points.moveDown(Segments.midPoint(Boxes.bottomSide(chart)), 50, status)
    })

    // Labels follow their bar, wherever it is.
    bars.forEach((bar, i) => Reactive.do([bar], () => {
        Points.moveDown(Segments.midPoint(Boxes.bottomSide(bar)), 14, names[i])
        Points.moveUp(Segments.midPoint(Boxes.topSide(bar)), 12, values[i])
    }))

    // The box of month i when it stands at a given slot.
    const barWidth = (chartWidth - (months.length - 1) * barGap) / months.length
    const barAt = (i: number, slot: number): Box => {
        const height = rainfall[i] / maxValue * chartHeight
        const bottomLeft = Points.moveRight(Boxes.bottomLeft(chart), slot * (barWidth + barGap))
        return Boxes.box(Points.moveUp(bottomLeft, height), barWidth, height)
    }

    // ─── Order: switched with one staggered animation ─────────────────
    const stagger = canvas.values.real(60)
    let current = 0
    let animation: RvgAnimation | null = null

    const show = (index: number, animate: boolean) => {
        current = index
        const order = orders[index].order
        // Bars in the order of their new slots, so the wave runs left to right.
        const shapes  = order.map(i => bars[i])
        const targets = order.map((i, slot) => barAt(i, slot))
        if (!animate) {
            animation?.cancel()
            shapes.forEach((bar, k) => Boxes.copy(targets[k], bar))
            return
        }
        const start = performance.now()
        status.value = "running …"
        animation = Animate.shape.morphAll(shapes, targets, duration, {
            stagger:    stagger.value,
            easing:     EasingFunctions.easeInOutCubic,
            onComplete: () => {
                status.value = `onComplete: all ${months.length} bars arrived after ${Math.round(performance.now() - start)} ms`
            },
        })
    }
    // A new frame size places the bars at once, in the current order.
    Reactive.do([chart], () => show(current, false))

    // ─── Buttons ──────────────────────────────────────────────────────
    const buttons = orders.map(o => ({
        box:   canvas.visuals.box("button"),
        label: canvas.text.label(o.name, "button-label"),
    }))
    Reactive.do([rvg.frame], () => {
        const rowWidth = orders.length * buttonWidth + (orders.length - 1) * buttonGap
        const start    = Points.move(Segments.midPoint(Boxes.topSide(rvg.frame)), -rowWidth / 2, buttonTop)
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(start, i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box)
            Boxes.center(box, label)
        })
    })
    const select = (index: number) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active"
            box.applyStyleDirective(directive)
            label.applyStyleDirective(directive)
        })
        show(index, true)
    }
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    buttons[0].box.applyStyleDirective("@class active")
    buttons[0].label.applyStyleDirective("@class active")

    // ─── Stagger slider ───────────────────────────────────────────────
    const sliderLabel = canvas.text.label("", "slider-label")
    Reactive.do([stagger], () => { sliderLabel.value = `stagger: ${stagger.value} ms` })
    buildSlider(canvas, rvg, stagger, 0, 200, sliderLabel)
}

function buildSlider(
    canvas: RvgGroup,
    rvg:    RvgGraphic,
    value:  Real,
    min:    number,
    max:    number,
    label:  RvgAnchoredText,
) {
    const track = canvas.visuals.segment("slider-track")

    Reactive.do([rvg.frame], () => {
        const bottom = Boxes.bottomSide(rvg.frame)
        const mid    = Points.moveUp(Segments.midPoint(bottom), sliderBottomOffset)
        Points.moveLeft(mid,  sliderHalfWidth, track.at(0))
        Points.moveRight(mid, sliderHalfWidth, track.at(1))
        Points.moveUp(mid, 22, label)
    })

    const handle = canvas.handles.disk("slider-handle")
    Reactive.do([rvg.frame], () => {
        Points.placeOnSegment(track.at(0), track.at(1), (value.value - min) / (max - min), handle)
    })

    Reactive.do([handle], () => {
        Points.closestPointOnSegment(handle, track, handle)
        const t = Points.relativePositionOnSegment(handle, track)
        value.value = Math.round(Values.lerp(min, max, t).value / 10) * 10
    })
}
