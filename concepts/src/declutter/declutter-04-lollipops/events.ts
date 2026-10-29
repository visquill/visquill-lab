// Generated events for the lollipop timeline: 1820 to 2020, each with a
// year and an importance from 1 (minor) to 5 (major), with a fraction so
// that no two are equal. Same seed, same events.

export interface TimelineEvent {
    year:       number    // with a fraction, e.g. 1871.4
    importance: number    // 1 to 5
}

export function generateEvents(seed: number, count: number): TimelineEvent[] {
    const random = mulberry32(seed)
    return Array.from({ length: count }, () => {
        // More events after 1880
        const year = random() < 0.25 ? 1820 + 60 * random() : 1880 + 140 * random()
        // Many minor events, few major ones
        const importance = 1 + 4 * random() ** 2.5
        return { year, importance }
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
