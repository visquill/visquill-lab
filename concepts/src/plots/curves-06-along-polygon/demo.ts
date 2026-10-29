// @name Around an Island
// @category Plots
// @group Curves

/**
 * Demonstrates plotting data around a closed outline: wave heights along the
 * coast of a made-up island.
 *
 * Each value has a ratio along the coast, 0 at the first vertex and 1 back at
 * the same place. Curves.alongPolygonAtRatios draws the values as distances
 * from the coast; Curves.filledAlongPolygonAtRatios draws the band between
 * the curve and the coast. With ratios from 0 to 1, both are closed rings.
 *
 * Left and right are seen in the direction of travel around the polygon. On a
 * polygon that runs clockwise on screen, left is outside; so the side for
 * "outside" comes from Polygons.isClockwise. Drag the handles to reshape the
 * island, switch between outside and inside with the buttons.
 */

import {
    VisQuill, Reactive, Boxes, Points, Segments, Polygons, Curves, Svg,
} from "@visquill/visquill-gdk";
import "./styles.css";

// ── Layout ────────────────────────────────────────────────────────────────────

// Clockwise on screen: west, north, east, then back along the south coast
// with a small bay
const CONTROL_POINTS: [number, number][] = [
    [250, 330], [320, 210], [480, 180], [660, 210], [760, 320],
    [690, 440], [560, 420], [440, 470], [300, 440],
];

const SMOOTHING    = 4;
const SAMPLE_COUNT = 160;
const TICK_LENGTH  = 80;

const buttonWidth  = 70;
const buttonHeight = 24;
const buttonGap    = 6;

// ── Simulated data ────────────────────────────────────────────────────────────
//
// Wave heights in px at ratios along the coast. The wind comes from the west,
// so the waves are highest near ratio 0 (the west coast) and in the wrap
// around it. Ratios run from 0 to 1, both included, so the rings close.

const DATA = Array.from({ length: SAMPLE_COUNT + 1 }, (_, i) => {
    const t     = i / SAMPLE_COUNT;
    const fromWest = Math.min(t, 1 - t);
    const v = 10
            + 60 * Math.exp(-(fromWest ** 2) / 0.015)
            + 6 * Math.sin(t * Math.PI * 14)
            + 4 * Math.sin(t * Math.PI * 34 + 1);
    return { pos: t, value: Math.max(4, v) };
});

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-curve-island-");
    const canvas = rvg.canvas;

    // ── Instructions ──────────────────────────────────────────────────────────

    const instructions = canvas.text.label(
        "Drag the handles to reshape the island, switch the side",
        "instructions"
    );
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions);
    });

    // ── Side buttons ──────────────────────────────────────────────────────────

    const outside = canvas.values.bool(true);
    const title   = canvas.text.label("side", "row-title");
    const buttons = ["outside", "inside"].map(name =>
        ({ box: canvas.visuals.box("button"), label: canvas.text.label(name, "button-label") }));
    const note    = canvas.text.label("", "note");
    const notes   = [
        "Outside: the coast runs clockwise on screen, so outside is left of the direction of travel.",
        "Inside: right of the direction of travel. In bays and narrow parts the curve folds over.",
    ];

    Reactive.do([rvg.frame], () => {
        const rowLeft = Points.move(Boxes.bottomLeft(rvg.frame), 20, -70);
        Points.move(rowLeft, 0, buttonHeight / 2, title);
        buttons.forEach(({ box, label }, i) => {
            Boxes.box(Points.moveRight(rowLeft, 50 + i * (buttonWidth + buttonGap)), buttonWidth, buttonHeight, box);
            Boxes.center(box, label);
        });
        Points.move(rowLeft, 50, buttonHeight + 16, note);
    });

    const select = (index: number) => {
        buttons.forEach(({ box, label }, i) => {
            const directive = i === index ? "@class active" : "@class-remove active";
            box.applyStyleDirective(directive);
            label.applyStyleDirective(directive);
        });
        note.value    = notes[index];
        outside.value = index === 0;
    };
    buttons.forEach(({ box }, i) => Svg.get(box).addEventListener("click", () => select(i)));
    select(0);

    // ── Island and plot visuals ───────────────────────────────────────────────

    const control      = canvas.visuals.polygon("control");
    const island       = canvas.visuals.polygon("island");
    const curveFill    = canvas.visuals.polygon("curve-fill");
    const curveOutline = canvas.visuals.polygon("curve-outline");
    const tick         = canvas.visuals.segment("start-tick");
    const startLabel   = canvas.text.label("ratio 0 = 1", "start-label");
    const handles      = CONTROL_POINTS.map(p => canvas.handles.disk("island-handle", p));

    const ratios = DATA.map(d => d.pos);
    const values = DATA.map(d => d.value);

    // ── Reactive update ───────────────────────────────────────────────────────

    Reactive.do([...handles, outside], () => {
        // The handles are control points; smoothing cuts their corners, so
        // the coast runs inside the dashed control outline.
        Polygons.copy(handles, control);
        Polygons.smooth(handles, SMOOTHING, island);

        // Outside is left on a clockwise polygon, right on a counter-clockwise
        // one; dragging a handle across the island can turn the winding.
        const left = Polygons.isClockwise(island).value === outside.value;

        Curves.alongPolygonAtRatios(island, ratios, values, left, curveOutline);
        Curves.filledAlongPolygonAtRatios(island, ratios, values, left, curveFill);

        // Where the ratio starts and wraps
        Polygons.pointBeside(island, 0, 0, left, tick.at(0));
        Polygons.pointBeside(island, 0, TICK_LENGTH, left, tick.at(1));
        Polygons.pointBeside(island, 0, TICK_LENGTH + 24, left, startLabel);
    });
}
