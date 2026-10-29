// Generated elevation profile for the simplify demo: broad hills for the
// shape, a random walk for the rough detail, sampled at equal steps.
// Same seed, same profile.

export function generateProfile(seed: number, samples = 5000): number[] {
    const random = mulberry32(seed)

    // Broad hills: the shape seen from far away.
    const hills = Array.from({ length: 14 }, () => ({
        center: random(),
        width:  0.02 + random() * 0.08,
        height: 0.2 + random() * 0.8,
    }))

    // Random walk pulled back to zero: the rough detail seen up close.
    let walk = 0
    const raw = Array.from({ length: samples }, (_, i) => {
        const x = i / (samples - 1)
        walk = 0.98 * walk + (random() - 0.5) * 0.05
        return hills.reduce((sum, h) => sum + h.height * Math.exp(-(((x - h.center) / h.width) ** 2)), 0) + walk
    })

    // 0 (lowest) to 1 (highest)
    const low  = Math.min(...raw)
    const high = Math.max(...raw)
    return raw.map(v => (v - low) / (high - low))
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
