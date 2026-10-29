// Generated sample for the make-room demo: values from 0 to 100 in two
// groups, each roughly normally distributed. Same seed, same sample.

export interface Value {
    value: number    // 0 to 100
    group: 0 | 1
}

export function generateSample(seed: number): Value[] {
    const random = mulberry32(seed)
    // Normal distribution from two uniform numbers (Box-Muller).
    const normal = (mean: number, sd: number) =>
        mean + sd * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
    const clamp = (v: number) => Math.min(100, Math.max(0, v))

    const groups = [
        { size: 90, mean: 30 + random() * 15, sd: 7 + random() * 4 },
        { size: 70, mean: 60 + random() * 15, sd: 4 + random() * 4 },
    ]
    return groups.flatMap((g, group) =>
        Array.from({ length: g.size }, () => ({ value: clamp(normal(g.mean, g.sd)), group: group as 0 | 1 })))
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
