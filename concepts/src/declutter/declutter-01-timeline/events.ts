// Generated events for the timeline demo: the made-up history of a town,
// 1820 to 2020, each event with a year and an importance from 1 (minor) to
// 5 (major). Same seed, same events.

export interface TownEvent {
    year:       number    // with a fraction, e.g. 1871.4
    name:       string
    importance: number    // 1 to 5
}

// Names: a place and what happened to it, each pair used once.
const places  = ["Bridge", "Mill", "School", "Church tower", "Market hall", "Harbour", "Station", "Library",
    "Theatre", "Hospital", "Brewery", "Town hall", "Museum", "City park", "Stadium", "Post office", "Bank",
    "Swimming pool", "Cinema", "Tram line", "Water tower", "Canal", "Gas works", "Fire station", "Airfield"]
const happened = ["built", "opens", "closes", "rebuilt", "extended", "damaged by flood", "burns down"]

export function generateEvents(seed: number, count: number): TownEvent[] {
    const random = mulberry32(seed)
    // All pairs, shuffled (Fisher-Yates); the first count are used.
    const pairs = places.flatMap(place => happened.map(what => `${place} ${what}`))
    for (let i = pairs.length - 1; i > 0; i--) {
        const k = Math.floor(random() * (i + 1));
        [pairs[i], pairs[k]] = [pairs[k], pairs[i]]
    }
    return pairs.slice(0, count).map(name => {
        // More events after 1880, when the town grows.
        const year = random() < 0.25 ? 1820 + 60 * random() : 1880 + 140 * random()
        // Many minor events, few major ones.
        const importance = 1 + Math.floor(5 * random() ** 2.5)
        return { year, name, importance }
    }).sort((a, b) => a.year - b.year)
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
