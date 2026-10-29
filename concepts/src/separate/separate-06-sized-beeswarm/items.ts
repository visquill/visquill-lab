// Generated items for the sized beeswarm demo: a value from 0 to 100 in
// three clusters, and a size from 1 to 100 (many small, few large).
// Sorted by value. Same seed, same items.

export interface Item {
    value: number    // 0 to 100
    size:  number    // 1 to 100
}

export function generateItems(seed: number): Item[] {
    const random = mulberry32(seed)
    // Normal distribution from two uniform numbers (Box-Muller).
    const normal = (mean: number, sd: number) =>
        mean + sd * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
    const clamp = (v: number) => Math.min(100, Math.max(0, v))

    const clusters = [
        { count: 40, mean: 15 + random() * 15, sd: 6 },
        { count: 50, mean: 45 + random() * 10, sd: 8 },
        { count: 30, mean: 70 + random() * 15, sd: 5 },
    ]
    return clusters
        .flatMap(c => Array.from({ length: c.count }, () =>
            ({ value: clamp(normal(c.mean, c.sd)), size: 1 + 99 * random() ** 3 })))
        .sort((a, b) => a.value - b.value)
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
