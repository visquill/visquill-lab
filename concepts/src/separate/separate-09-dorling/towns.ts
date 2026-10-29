// Generated map for the Dorling demo: a country outline and towns in four
// regions, each with a population in 2000 and a yearly growth rate. One
// region grows fast, one shrinks. Coordinates: x from -1.3 to 1.3, y from
// -0.9 to 0.9, around the centre. Same seed, same map.

export interface Town {
    x:          number
    y:          number
    population: number    // in 2000
    growth:     number    // per year, e.g. 0.03 = 3 %
    region:     0 | 1 | 2 | 3
}

export interface Country {
    outline: { x: number, y: number }[]
    towns:   Town[]
}

export function generateCountry(seed: number): Country {
    const random = mulberry32(seed)
    // Normal distribution from two uniform numbers (Box-Muller).
    const normal = (mean: number, sd: number) =>
        mean + sd * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())

    // Outline: an ellipse with a wavy edge.
    const phases = [random(), random(), random()].map(p => 2 * Math.PI * p)
    const radiusAt = (a: number) =>
        1 + 0.10 * Math.sin(2 * a + phases[0]) + 0.07 * Math.sin(3 * a + phases[1]) + 0.04 * Math.sin(5 * a + phases[2])
    const outline = Array.from({ length: 48 }, (_, k) => {
        const a = 2 * Math.PI * k / 48
        return { x: 1.1 * radiusAt(a) * Math.cos(a), y: 0.72 * radiusAt(a) * Math.sin(a) }
    })
    const inside = (x: number, y: number) => {
        const a = Math.atan2(y / 0.72, x / 1.1)
        return Math.hypot(x / 1.1, y / 0.72) < 0.9 * radiusAt(a)
    }

    // Regions: centre, number of towns, spread, growth per year.
    const regions = [
        { x: -0.6, y: -0.15, count: 22, sd: 0.13, growth:  0.06 },   // grows fast
        { x:  0.45, y: -0.3, count: 18, sd: 0.12, growth:  0.015 },
        { x: -0.1, y:  0.35, count: 20, sd: 0.13, growth: -0.035 },  // shrinks
        { x:  0.7, y:  0.2,  count: 15, sd: 0.11, growth:  0.02 },
    ]
    const towns: Town[] = []
    regions.forEach((r, region) => {
        let placed = 0
        while (placed < r.count) {
            const x = normal(r.x, r.sd), y = normal(r.y, r.sd)
            if (!inside(x, y)) continue
            towns.push({
                x, y,
                population: 20_000 * Math.exp(0.7 * normal(0, 1)),
                growth:     r.growth + normal(0, 0.008),
                region:     region as 0 | 1 | 2 | 3,
            })
            placed++
        }
    })
    return { outline, towns }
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
