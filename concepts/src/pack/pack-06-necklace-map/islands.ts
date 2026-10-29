// Generated archipelago for the necklace map demo: a chain of islands of
// different sizes, each with a made-up name, a wavy outline, a population in
// 2000 (not tied to its size) and a yearly growth rate: the east grows, the
// west shrinks. Coordinates lie within an ellipse around the centre with
// half-axes width and height. Same seed, same archipelago.

export interface Island {
    name:       string
    x:          number    // centre
    y:          number
    outline:    { x: number, y: number }[]
    population: number    // in 2000
    growth:     number    // per year, e.g. 0.03 = 3 %
}

const names = [
    "Aldra", "Bressa", "Corvin", "Dunmere", "Elska", "Fennel", "Grisholm", "Hovra",
    "Ilsa", "Jorna", "Kestrel", "Lumen", "Morrow", "Norrey", "Oskel", "Pellin",
]

export function generateArchipelago(seed: number, count: number, width: number, height: number): Island[] {
    const random = mulberry32(seed)
    // Normal distribution from two uniform numbers (Box-Muller).
    const normal = (mean: number, sd: number) =>
        mean + sd * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())

    // Island centres and sizes: random places in the ellipse, with a gap
    // between any two islands.
    const placed: { x: number, y: number, size: number }[] = []
    for (let tries = 0; placed.length < count && tries < 10_000; tries++) {
        const size = 0.06 + 0.16 * random() ** 1.5
        const a = 2 * Math.PI * random()
        const d = Math.sqrt(random())
        const x = (width - size) * d * Math.cos(a), y = (height - size) * d * Math.sin(a)
        if (placed.every(p => Math.hypot(p.x - x, p.y - y) > p.size + size + 0.05)) placed.push({ x, y, size })
    }

    return placed.map((p, i) => {
        // Outline: a circle with a wavy edge, slightly stretched.
        const phases  = [random(), random(), random()].map(q => 2 * Math.PI * q)
        const stretch = 0.75 + 0.5 * random()
        const outline = Array.from({ length: 28 }, (_, k) => {
            const a = 2 * Math.PI * k / 28
            const r = p.size * (1 + 0.18 * Math.sin(2 * a + phases[0]) + 0.10 * Math.sin(3 * a + phases[1])
                                  + 0.06 * Math.sin(5 * a + phases[2]))
            return { x: p.x + stretch * r * Math.cos(a), y: p.y + r * Math.sin(a) / stretch }
        })
        return { name: names[i % names.length], x: p.x, y: p.y, outline,
                 population: Math.round(12_000 * Math.exp(normal(0, 0.6))),
                 growth:     0.025 * p.x / width + normal(0, 0.005) }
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
