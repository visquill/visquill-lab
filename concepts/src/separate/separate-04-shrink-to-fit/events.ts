// Generated events for the shrink-to-fit demo: a value per event, spread
// over a year, most of them in a few bursts. Same seed, same events.

export interface Event {
    time:  number    // 0 (start of the year) to 1 (end)
    value: number    // 1 to 100
}

export function generateEvents(seed: number): Event[] {
    const random = mulberry32(seed)
    const bursts = Array.from({ length: 4 }, () => 0.1 + random() * 0.8)
    return Array.from({ length: 60 }, (_, i) => {
        // Every fourth event at a random time, the others near a burst.
        const time = i % 4 === 0
            ? random()
            : bursts[i % bursts.length] + (random() - 0.5) * 0.08
        return { time: Math.min(1, Math.max(0, time)), value: 1 + 99 * random() ** 2 }
    })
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
