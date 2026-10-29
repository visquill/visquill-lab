// @name Lanes Beside a Road
// @category Geometry
// @group Polylines

/**
 * Demonstrates road coordinates: a position along a polyline (ratio) and a
 * distance beside it (offset), and the way back from a point.
 *
 * Polylines.parallel draws the lane lines at fixed offsets from the road's
 * centre line. Polylines.pointBeside turns a ratio and an offset into a
 * point; each car is four such points, half a car length before and after
 * its ratio and half a car width beside its lane. Polylines.besideCoordinates
 * is the inverse: it reads the dragged pointer as ratio and offset, and the
 * offset snaps to the nearest lane.
 *
 * Cars are stored in road coordinates only. Reshape the road and they stay in
 * their lanes, at the same share of the road.
 */

import {
    VisQuill, Reactive, Boxes, Points, Segments, Polylines, Animate, Svg,
} from "@visquill/visquill-gdk";
import "./styles.css";

// ── Layout ────────────────────────────────────────────────────────────────────

const CONTROL_POINTS: [number, number][] = [
    [  70, 500], [230, 280], [410, 470], [590, 250], [770, 450], [930, 290],
];

const SMOOTHING = 4;

// Four lanes, 30 px each. Offsets are signed: positive = left of the
// direction of travel (the road runs from its left end to its right end).
const LANE_WIDTH = 30;
const LANES      = [45, 15, -15, -45];

const CAR_LENGTH = 34;
const CAR_WIDTH  = 18;

// The driving car: right lane, one trip in 14 s
const DRIVE_LANE = -15;
const DRIVE_MS   = 14000;

export function run(div: HTMLDivElement) {
    const rvg    = VisQuill.create(div, "demos-polyline-beside-");
    const canvas = rvg.canvas;

    // ── Instructions ──────────────────────────────────────────────────────────

    const instructions = canvas.text.label("Drag the blue car or the road's handles", "instructions");
    Reactive.do([rvg.frame], () => {
        Points.moveDown(Segments.midPoint(Boxes.topSide(rvg.frame)), 25, instructions);
    });

    // ── Road ──────────────────────────────────────────────────────────────────
    //
    // The smoothed centre line is the baseline. Edges and lane lines are its
    // parallels on both sides.

    const road     = canvas.visuals.polyline("surface");
    const center   = canvas.visuals.polyline("center-line");
    const handles  = CONTROL_POINTS.map(p => canvas.handles.disk("road-handle", p));
    const edges    = [true, false].map(left => ({ left, line: canvas.visuals.polyline("edge") }));
    const dividers = [true, false].map(left => ({ left, line: canvas.visuals.polyline("lane-line") }));

    Reactive.do(handles, () => {
        Polylines.smooth(handles, SMOOTHING, road);
        Polylines.copy(road, center);
        edges.forEach(({ left, line }) => Polylines.parallel(road, 2 * LANE_WIDTH, left, line));
        dividers.forEach(({ left, line }) => Polylines.parallel(road, LANE_WIDTH, left, line));
    });

    // ── Cars ──────────────────────────────────────────────────────────────────
    //
    // A car is a ratio and a lane offset. Its corners lie beside the road:
    // half a car length before and after the ratio, half a car width on each
    // side of the lane.

    const placeCar = (ratio: number, offset: number, car: typeof dragged) => {
        const half    = CAR_LENGTH / 2 / Polylines.len(road).value;
        const r       = Math.min(Math.max(ratio, half), 1 - half);
        Polylines.pointBeside(road, r - half, offset + CAR_WIDTH / 2, true, car.at(0));
        Polylines.pointBeside(road, r + half, offset + CAR_WIDTH / 2, true, car.at(1));
        Polylines.pointBeside(road, r + half, offset - CAR_WIDTH / 2, true, car.at(2));
        Polylines.pointBeside(road, r - half, offset - CAR_WIDTH / 2, true, car.at(3));
    };

    const dragged = canvas.visuals.polygon("car", 4);
    const driving = canvas.visuals.polygon("car-driving", 4);

    let carRatio  = 0.3;
    let carLane   = LANES[0];
    let driveRatio = 0;

    const readout = canvas.text.label("", "readout");
    Reactive.do([rvg.frame], () => {
        Points.moveUp(Segments.midPoint(Boxes.bottomSide(rvg.frame)), 30, readout);
    });
    const showCar = (pointer?: [number, number]) => {
        const sign = (v: number) => (v >= 0 ? "+" : "−") + Math.abs(Math.round(v));
        const car  = `ratio ${carRatio.toFixed(2)} · offset ${sign(carLane)} px`;
        readout.value = pointer
            ? `pointer: ratio ${pointer[0].toFixed(2)} · offset ${sign(pointer[1])} px  →  car: ${car}`
            : `car: ${car}`;
    };

    Reactive.do([road], () => {
        placeCar(carRatio, carLane, dragged);
        placeCar(driveRatio, DRIVE_LANE, driving);
    });
    showCar();

    // ── Drag the car: one hidden handle ───────────────────────────────────────
    //
    // besideCoordinates reads the pointer as [ratio, offset]; the offset snaps
    // to the nearest lane.

    const drag   = canvas.handles.disk("drag");
    let dragging = false;
    Svg.get(dragged).addEventListener("pointerdown", () => {
        dragging = true;
        dragged.applyStyleDirective("@class active");
        drag.active.value = true;
    });
    Reactive.do([drag], () => {
        if (!dragging || !drag.active.value) return;
        const pointer = Polylines.besideCoordinates(road, drag);
        carRatio = pointer[0];
        carLane  = LANES.reduce((a, b) => Math.abs(b - pointer[1]) < Math.abs(a - pointer[1]) ? b : a);
        placeCar(carRatio, carLane, dragged);
        showCar(pointer);
    });
    window.addEventListener("pointerup", () => {
        if (!dragging) return;
        dragging = false;
        dragged.applyStyleDirective("@class-remove active");
        showCar();
    });

    // ── The driving car: only its ratio changes ───────────────────────────────

    Animate.progress.repeat(DRIVE_MS, t => {
        driveRatio = t;
        placeCar(driveRatio, DRIVE_LANE, driving);
    });
}
