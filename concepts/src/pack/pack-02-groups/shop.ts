// Made-up shop: products in nine departments, each with its sales (1 to
// 100, many small, few large). Same seed, same products.

export const departments = [
    "Fruit", "Vegetables", "Bakery", "Dairy", "Drinks", "Meat", "Frozen", "Snacks", "Household",
]

export interface Product {
    department: number    // index into departments
    sales:      number    // 1 to 100
}

export function generateProducts(seed: number): Product[] {
    const random = mulberry32(seed)
    const counts = [16, 12, 10, 14, 8, 9, 7, 11, 6]
    return counts.flatMap((count, department) => Array.from({ length: count }, () => ({
        department,
        sales: 1 + 99 * random() ** 2.5,
    })))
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
