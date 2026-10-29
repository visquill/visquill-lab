// Generated coast for the coast necklace demo: a wavy coastline from left
// to right with land below it, and towns on the land, most of them near
// the coast, each with a made-up name and a population. Coordinates: x from
// -1.6 to 1.6, the coast around y = 0, land up to y = 0.8 (y points down).
// Same seed, same coast.

export interface Town {
    name:       string
    x:          number
    y:          number
    population: number
}

export interface Coast {
    coastline: { x: number, y: number }[]    // from left to right
    towns:     Town[]
}

const names = [
    "Saltby", "Harwick", "Penmor", "Lowen", "Carrow", "Eastholm", "Brinley", "Tolvern",
    "Marsden", "Weyport", "Ashcombe", "Kelby", "Rudhaven", "Stennis", "Orwell", "Fairlie",
]

export function generateCoast(seed: number, count: number): Coast {
    const random = mulberry32(seed)
    // Normal distribution from two uniform numbers (Box-Muller).
    const normal = (mean: number, sd: number) =>
        mean + sd * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())

    // Coastline: a sum of a few waves.
    const phases = [random(), random(), random()].map(p => 2 * Math.PI * p)
    const coastAt = (x: number) =>
        0.12 * Math.sin(1.6 * x + phases[0]) + 0.06 * Math.sin(4.1 * x + phases[1]) + 0.025 * Math.sin(9.3 * x + phases[2])
    const coastline = Array.from({ length: 81 }, (_, k) => {
        const x = -1.6 + 3.2 * k / 80
        return { x, y: coastAt(x) }
    })

    // Towns: most of them close to the coast, with a gap between any two.
    const towns: Town[] = []
    for (let tries = 0; towns.length < count && tries < 10_000; tries++) {
        const x = -1.35 + 2.7 * random()
        const y = coastAt(x) + 0.06 + 0.55 * random() ** 2
        if (towns.every(t => Math.hypot(t.x - x, t.y - y) > 0.14)) {
            towns.push({ name: names[towns.length % names.length], x, y,
                         population: Math.round(15_000 * Math.exp(normal(0, 0.6))) })
        }
    }
    return { coastline, towns }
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
