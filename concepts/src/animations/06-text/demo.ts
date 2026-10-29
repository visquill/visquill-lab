//@name Text Animation
//@category Animations

import {Animate, Boxes, Reactive, RvgTextDurationMode, Svg, VisQuill} from "@visquill/visquill-gdk"
import './styles.css'

// ─── Configuration ──────────────────────────────────────────────────────────

const strings = [
    "Hello World!",
    "This is VisQuill",
    "A Graphics Development Kit",
    "For Interactive and Animated",
    "Data Visualizations"];

/**
 * Creates an interactive text animation demonstration.
 * The text transitions sequentially through different strings when the button is clicked.
 *
 * @param div - The div element that will contain the graphic
 */
export function run(div: HTMLDivElement) {
    const rvg = VisQuill.create(div, "demos-")
    const canvas = rvg.layer("animations-text-")

    // ─── Build ──────────────────────────────────────────────────────────────

    // Text label that displays the current string
    const label = canvas.text.labelAt("", [150, 100], "label")

    // Reactive value to track the current string index (-1 means not started)
    const currentIndex = canvas.values.real(-1)

    // React to changes in currentIndex and animate the text to the next string
    Reactive.do([currentIndex], () => {
        Animate.string.animate(label, strings[currentIndex.value], 100, {
            onComplete: () => Animate.after(500,advance),
            durationMode: RvgTextDurationMode.PerCharacter,
            skipWhitespace: true
        })
    }, false)


    // Button to trigger text sequence animation: a box with a label on it
    const button = canvas.visuals.box("button", [20, 20], [120, 46])
    canvas.text.labelAt("Start", Boxes.center(button), "button-label")
    Svg.get(button).addEventListener("click", () => {
        currentIndex.value = 0
    })

    function advance(){
        // Advance to next string if there are more strings to display
        if (currentIndex.value < strings.length - 1) {
            currentIndex.value += 1
        }
    }
}