// Generated readings for the scatter: 2000 to 2020, each with a time, a
// value with a yearly wave and a slow rise, and a weight from 1 (minor) to
// 5 (major), with a fraction so that no two are equal. Same seed, same
// readings.

export interface Reading {
    year:   number    // with a fraction, e.g. 2007.4
    value:  number    // about 0 to 100
    weight: number    // 1 to 5
}

export function generateReadings(seed: number, count: number): Reading[] {
    const random = mulberry32(seed)
    return Array.from({ length: count }, () => {
        const year  = 2000 + 20 * random()
        const wave  = 25 * Math.sin(2 * Math.PI * year)
        const value = 40 + 1.2 * (year - 2000) + wave + 18 * (random() - 0.5)
        // Many minor readings, few major ones
        const weight = 1 + 4 * random() ** 2.5
        return { year, value, weight }
    })
}

// mulberry32: small seeded random generator
function mulberry32(seed: number) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}
