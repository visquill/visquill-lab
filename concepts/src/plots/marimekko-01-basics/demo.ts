// @name Marimekko Chart
// @category Plots
// @group Marimekko

import {
    VisQuill, Reactive, Boxes, Segments, Points, Values, Grids, Animate, EasingFunctions, Svg,
    type Grid, type Real, type RvgGraphic, type RvgGroup,
} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Layout ───────────────────────────────────────────────────────────────
const chartWidth         = 600
const chartHeight        = 320
const chartLift          = 20
const minLabelWidth      = 34
const minLabelHeight     = 18
const sliderHalfWidth    = 120
const sliderBottomOffset = 55
const buttonWidth        = 56
const buttonHeight       = 26
const buttonGap          = 8
const buttonTop          = 60
const morphDuration      = 700

// ─── Data (sample) ────────────────────────────────────────────────────────
// Sales per market (column width) and, per quarter, the share of each product (segment height).
const products = ["Product A", "Product B", "Product C"]
const markets = [
    { name: "North",   total: 120 },
    { name: "East",    total:  80 },
    { name: "South",   total: 200 },
    { name: "West",    total:  60 },
    { name: "Central", total: 100 },
]
const presets = [
    { name: "Q1", shares: [[0.50, 0.30, 0.20], [0.20, 0.50, 0.30], [0.35, 0.35, 0.30], [0.60, 0.25, 0.15], [0.25, 0.25, 0.50]] },
    { name: "Q2", shares: [[0.40, 0.35, 0.25], [0.25, 0.45, 0.30], [0.30, 0.30, 0.40], [0.50, 0.30, 0.20], [0.30, 0.30, 0.40]] },
    { name: "Q3", shares: [[0.30, 0.30, 0.40], [0.35, 0.35, 0.30], [0.20, 0.30, 0.50], [0.35, 0.35, 0.30], [0.40, 0.35, 0.25]] },
    { name: "Q4", shares: [[0.20, 0.25, 0.55], [0.45, 0.30, 0.25], [0.15, 0.25, 0.60], [0.25, 0.40, 0.35], [0.55, 0.30, 0.15]] },
]
const sliderMarket = markets.length - 1

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-marimekko-basics-")
    const canvas = rvg.canvas

    // ─── Instruction label ────────────────────────────────────────────
    const instructions = canvas.text.label(`Pick a quarter to change the shares · drag the slider to change the sales in ${markets[sliderMarket].name}`, "instructions")
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions)
    })

    // ─── Visuals: one box and one label per segment, one label per market ─
    const segments = markets.map(() => products.map((_, p) => canvas.visuals.box(`segment-${p}`)))
    const percents = markets.map(() => products.map(() => canvas.text.label("", "percent")))
    const names    = markets.map(m => canvas.text.label(m.name, "market"))
    const totals   = markets.map(() => canvas.text.label("", "total"))

    const legend = products.map((name, p) => ({
        swatch: canvas.visuals.box(`segment-${p}`),
        label:  canvas.text.label(name, "legend"),
    }))
    Reactive.do([rvg.frame], () => {
        legend.forEach(({ swatch, label }, p) => {
            const topLeft = Points.move(Boxes.topLeft(rvg.frame), 20, 55 + p * 22)
            Boxes.box(topLeft, 14, 14, swatch)
            Points.move(topLeft, 22, 7, label)
        })
    })

    // ─── Grids ────────────────────────────────────────────────────────
    const chart = canvas.shapes.box()
    Reactive.do([rvg.frame], () => {
        const center = Points.moveUp(Boxes.center(rvg.frame), chartLift)
        Boxes.centeredBox(center, chartWidth, chartHeight, chart)
    })

    // ─── Shares as a polyline, so they can be animated ────────────────
    // One vertex per segment (market by market); its y value is the share.
    const toVertices = (shares: number[][]) => shares.flat().map((share, i): [number, number] => [i, share])
    const shares = canvas.shapes.polyline(toVertices(presets[0].shares))
    const shareOf = (m: number, p: number) => shares.at(m * products.length + p).y

    const buttons = presets.map(preset => ({
        box:   canvas.visuals.box("button"),
        label: canvas.text.label(preset.name, "button-label"),
    }))
    Reactive.do([rvg.frame], () => {
        const rowWidth = presets.length * buttonWidth + (presets.length - 1) * buttonGap
        const start    = Points.move(Boxes.topRight(rvg.frame), -20 - rowWidth, buttonTop)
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
        Animate.shape.morph(shares, toVertices(presets[index].shares), morphDuration, {
            easing: EasingFunctions.easeInOutCubic,
        })
    }
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)))
    buttons[0].box.applyStyleDirective("@class active")
    buttons[0].label.applyStyleDirective("@class active")

    const total   = canvas.values.real(markets[sliderMarket].total)
    const columns: Grid = { x: [], y: [] }
    const stack:   Grid = { x: [], y: [] }

    Reactive.do([chart, total, shares], () => {
        markets[sliderMarket].total = Math.round(total.value)

        // One column per market, as wide as its total.
        Grids.fromWeights(chart, markets.map(m => m.total), [1], columns)

        markets.forEach((market, m) => {
            // Each column gets its own grid: one row per product, as high as its share.
            const column = Grids.cell(columns, { row: 0, column: m })
            const columnShares = products.map((_, p) => shareOf(m, p))
            Grids.fromWeights(column, [1], columnShares, stack)

            columnShares.forEach((share, p) => {
                const box = Grids.cell(stack, { row: p, column: 0 }, segments[m][p])
                const fits = Boxes.width(box).value >= minLabelWidth && Boxes.height(box).value >= minLabelHeight
                percents[m][p].visible.value = fits
                percents[m][p].value = `${Math.round(share * 100)} %`
                Boxes.center(box, percents[m][p])
            })

            const bottom = Boxes.bottomSide(column)
            Points.moveDown(Segments.midPoint(bottom), 16, names[m])
            Points.moveDown(Segments.midPoint(bottom), 32, totals[m])
            totals[m].value = String(market.total)
        })
    })

    buildSlider(canvas, rvg, total, 20, 300)
}

function buildSlider(
    canvas: RvgGroup,
    rvg:    RvgGraphic,
    value:  Real,
    min:    number,
    max:    number,
) {
    const track = canvas.visuals.segment("slider-track")

    Reactive.do([rvg.frame], () => {
        const bottom = Boxes.bottomSide(rvg.frame)
        const mid    = Points.moveUp(Segments.midPoint(bottom), sliderBottomOffset)
        Points.moveLeft(mid,  sliderHalfWidth, track.at(0))
        Points.moveRight(mid, sliderHalfWidth, track.at(1))
    })

    const handle = canvas.handles.disk("slider-handle")
    Reactive.do([rvg.frame], () => {
        Points.placeOnSegment(track.at(0), track.at(1), (value.value - min) / (max - min), handle)
    })

    Reactive.do([handle], () => {
        Points.closestPointOnSegment(handle, track, handle)
        const t = Points.relativePositionOnSegment(handle, track)
        value.value = Math.round(Values.lerp(min, max, t).value)
    })
}
