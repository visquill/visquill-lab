// Generated values for the bubbles: many small, few large (1 to 100).
// Same seed, same values.

export function generateValues(seed: number, count: number): number[] {
    const random = mulberry32(seed)
    return Array.from({ length: count }, () => 1 + 99 * random() ** 3)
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
