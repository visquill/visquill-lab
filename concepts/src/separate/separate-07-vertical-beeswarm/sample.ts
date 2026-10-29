// Generated blobs for the vertical beeswarm demo: a size and a path up and
// down for each blob. Same seed, same blobs.

export interface Blob {
    size:   number    // 0 (small) to 1 (large)
    center: number    // middle height of the path, 0 (bottom) to 1 (top)
    swing:  number    // how far the blob goes up and down from the middle
    turns:  number    // up-and-down cycles per loop of the animation (whole number)
    phase:  number    // where on its path the blob starts, 0 to 1
    color:  number    // 0, 1 or 2
}

export function generateBlobs(seed: number, count: number): Blob[] {
    const random = mulberry32(seed)
    return Array.from({ length: count }, () => {
        const size = random() ** 2
        return {
            size,
            center: 0.3 + 0.4 * random(),
            swing:  0.15 + 0.15 * random(),
            // Large blobs are slow, small ones a little faster.
            turns:  size > 0.4 ? 1 : 1 + Math.floor(random() * 3),
            phase:  random(),
            color:  Math.floor(random() * 3),
        }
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
