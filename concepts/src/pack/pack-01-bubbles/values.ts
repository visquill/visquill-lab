// Generated values for the packed bubbles: many small, few large (1 to
// 100). nextValues changes each value by a random factor between about
// 1/3 and 3. Same seed, same values.

let random = mulberry32(1)

export function generateValues(seed: number, count: number): number[] {
    random = mulberry32(seed)
    return Array.from({ length: count }, () => 1 + 99 * random() ** 3)
}

export function nextValues(values: number[]): number[] {
    return values.map(v => Math.min(100, Math.max(1, v * Math.exp(2.2 * (random() - 0.5)))))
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
