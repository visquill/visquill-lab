// Made-up data for the line reveal demo: yearly visitors to an invented
// lake, in thousands. A rising trend that grows faster over time, plus a
// small yearly wiggle. Same seed, same series.

export const firstYear = 1960
export const visitors  = generateSeries(7, 66)

function generateSeries(seed: number, years: number): number[] {
    const random = mulberry32(seed)
    let wiggle = 0
    return Array.from({ length: years }, (_, i) => {
        const t = i / (years - 1)
        // Wiggle with some memory, so neighbouring years look related.
        wiggle = 0.6 * wiggle + (random() - 0.5) * 8
        return Math.round((60 + 70 * t + 80 * t * t + wiggle) * 10) / 10
    })
}

function mulberry32(seed: number) {
    let a = seed >>> 0
    return () => {
        a = (a + 0x6D2B79F5) >>> 0
        let t = a
        t = Math.imul(t ^ (t >>> 15), t | 1)
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}
