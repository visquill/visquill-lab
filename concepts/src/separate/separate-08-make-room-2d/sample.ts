// Generated sample for the 2-D make-room demo: bubbles in three clusters,
// each with a position (x and y from -1 to 1, around the centre) and a
// size from 1 to 100 (many small, few large). Same seed, same sample.

export interface Bubble {
    x:     number    // -1 to 1
    y:     number    // -1 to 1
    size:  number    // 1 to 100
    group: 0 | 1 | 2
}

export function generateSample(seed: number): Bubble[] {
    const random = mulberry32(seed)
    // Normal distribution from two uniform numbers (Box-Muller).
    const normal = (mean: number, sd: number) =>
        mean + sd * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
    const clamp = (v: number) => Math.min(1, Math.max(-1, v))

    const clusters = [
        { count: 30, x: -0.45, y: -0.1,  sd: 0.11 },
        { count: 25, x:  0.1,  y:  0.3,  sd: 0.10 },
        { count: 20, x:  0.55, y: -0.2,  sd: 0.09 },
    ]
    return clusters.flatMap((c, group) => Array.from({ length: c.count }, () => ({
        x:     clamp(normal(c.x, c.sd)),
        y:     clamp(normal(c.y, c.sd)),
        size:  1 + 99 * random() ** 3,
        group: group as 0 | 1 | 2,
    })))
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
