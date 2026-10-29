// Generated terrain for the peak labels demo: a sum of random hills,
// sampled at equal steps; the peaks are the local maxima. Same seed, same
// terrain.

export interface Peak {
    index:  number    // sample index of the summit
    name:   string
    metres: number
}

export interface Terrain {
    heights: number[]   // 0 (lowest) to 1 (highest), one per sample
    peaks:   Peak[]     // left to right
}

const names = [
    "Ash Peak", "Bell Crag", "Cold Top", "Dun Fell", "Eagle Knob", "Fir Ridge",
    "Grey Horn", "High Cairn", "Iron Spur", "Juniper Hill", "Kestrel Rock", "Long Tor",
    "Mist Dome", "North Pike", "Owl Point", "Pine Knoll", "Raven Head", "Stony Man",
]

export const maxPeaks = names.length

export function generateTerrain(seed: number, samples = 240): Terrain {
    const random = mulberry32(seed)

    // Two broad hills for the massif, then narrower ones for the summits.
    const hills = [
        ...Array.from({ length: 2 }, () => ({ center: 0.2 + random() * 0.6, width: 0.25, height: 0.4 })),
        ...Array.from({ length: 22 }, () => ({
            center: 0.03 + random() * 0.94,
            width:  0.008 + random() * 0.02,
            height: 0.1 + random() * 0.4,
        })),
    ]
    const raw = Array.from({ length: samples }, (_, i) => {
        const x = i / (samples - 1)
        return hills.reduce((sum, h) => sum + h.height * Math.exp(-(((x - h.center) / h.width) ** 2)), 0)
    })
    const low  = Math.min(...raw)
    const high = Math.max(...raw)
    const heights = raw.map(v => (v - low) / (high - low))

    // A summit is the highest sample within ±window samples.
    const window = 2
    const shuffled = [...names].sort(() => random() - 0.5)
    const peaks: Peak[] = []
    heights.forEach((v, i) => {
        if (v < 0.2 || peaks.length === maxPeaks) return
        const from = Math.max(0, i - window)
        const to   = Math.min(samples - 1, i + window)
        for (let j = from; j <= to; j++) if (heights[j] > v || (heights[j] === v && j < i)) return
        peaks.push({ index: i, name: shuffled[peaks.length], metres: Math.round((800 + v * 1600) / 10) * 10 })
    })
    return { heights, peaks }
}

// Small seeded random number generator (mulberry32).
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
