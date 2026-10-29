// Made-up readings: three groups, each a loose cloud, positions in 0 … 1.
// Seeded, so every load shows the same points.

export type Reading = { x: number, y: number, group: number }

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

export function generateSample(count = 600, seed = 11): Reading[] {
    const rnd     = random(seed)
    const centres = [{ x: 0.3, y: 0.35 }, { x: 0.68, y: 0.3 }, { x: 0.5, y: 0.7 }]
    const clamp   = (v: number) => Math.min(0.99, Math.max(0.01, v))
    return Array.from({ length: count }, () => {
        const group = Math.floor(rnd() * centres.length)
        return {
            x: clamp(centres[group].x + 0.16 * gaussian(rnd)),
            y: clamp(centres[group].y + 0.16 * gaussian(rnd)),
            group,
        }
    })
}
