// A made-up series: a slow wave plus a smoothed random walk, values in 0 … 1.
// Seeded, so every load shows the same series.

// mulberry32: small seeded random generator
const random = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export function generateSeries(count = 150, seed = 5): number[] {
    const rnd  = random(seed)
    const walk: number[] = []
    let v = 0
    for (let i = 0; i < count; i++) {
        v = 0.85 * v + (rnd() - 0.5) * 0.12
        walk.push(v)
    }
    // Rises slowly from left to right, with a wave on top
    return walk.map((w, i) =>
        Math.min(0.95, Math.max(0.05, 0.3 + 0.35 * i / count + 0.12 * Math.sin(i / 12) + w)))
}
