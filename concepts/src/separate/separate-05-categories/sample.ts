// Generated sample for the categories demo: values from 0 to 100 in five
// groups, each roughly normally distributed. Same seed, same sample.

export interface Value {
    value: number    // 0 to 100
    group: number    // 0 to 4
}

export const groupCount = 5

export function generateSample(seed: number): Value[] {
    const random = mulberry32(seed)
    // Normal distribution from two uniform numbers (Box-Muller).
    const normal = (mean: number, sd: number) =>
        mean + sd * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
    const clamp = (v: number) => Math.min(100, Math.max(0, v))

    return Array.from({ length: groupCount }, (_, group) => {
        const size = 45 + Math.floor(random() * 21)
        const mean = 25 + group * 12 + (random() - 0.5) * 8
        const sd   = 5 + random() * 4
        return Array.from({ length: size }, () => ({ value: clamp(normal(mean, sd)), group }))
    }).flat()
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
