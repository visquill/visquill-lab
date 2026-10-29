// Made-up towns: a few clusters of settlements plus some scattered ones,
// positions in 0 … 1, populations heavy-tailed (few large, many small).
// Seeded, so every load shows the same region.

export type Town = { x: number, y: number, population: number }

// mulberry32: small seeded random generator
const random = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

// Normal distribution from two uniform numbers (Box-Muller)
const gaussian = (rnd: () => number) =>
    Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd())

export function generateTowns(count = 600, seed = 7): Town[] {
    const rnd   = random(seed)
    const towns: Town[] = []
    const clamp = (v: number) => Math.min(0.98, Math.max(0.02, v))

    for (let c = 0; c < 7; c++) {
        const cx     = 0.12 + 0.76 * rnd()
        const cy     = 0.12 + 0.76 * rnd()
        const spread = 0.02 + 0.04 * rnd()
        const size   = 45 + Math.floor(30 * rnd())
        // The town in the middle of each cluster is the largest
        towns.push({ x: cx, y: cy, population: 150_000 + 600_000 * rnd() })
        for (let i = 0; i < size; i++) {
            towns.push({
                x: clamp(cx + spread * gaussian(rnd)),
                y: clamp(cy + spread * gaussian(rnd)),
                population: Math.min(100_000, 800 * (1 - rnd()) ** -1.6),
            })
        }
    }
    while (towns.length < count) {
        towns.push({ x: clamp(rnd()), y: clamp(rnd()), population: Math.min(100_000, 500 * (1 - rnd()) ** -1.3) })
    }
    return towns.slice(0, count)
}
