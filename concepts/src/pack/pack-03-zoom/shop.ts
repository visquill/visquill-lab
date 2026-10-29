// Made-up shop: products in nine departments, each with its sales (1 to
// 100, many small, few large). Same seed, same sales.

export const departments: { name: string, products: string[] }[] = [
    { name: "Fruit", products: ["Apples", "Bananas", "Pears", "Grapes", "Oranges", "Lemons", "Kiwis", "Plums",
        "Cherries", "Mangos", "Peaches", "Melons", "Berries", "Limes", "Figs", "Dates"] },
    { name: "Vegetables", products: ["Potatoes", "Carrots", "Onions", "Tomatoes", "Peppers", "Lettuce", "Cucumbers",
        "Leeks", "Cabbage", "Spinach", "Beans", "Garlic"] },
    { name: "Bakery", products: ["Bread", "Rolls", "Croissants", "Baguettes", "Pretzels", "Muffins", "Cakes",
        "Bagels", "Buns", "Tarts"] },
    { name: "Dairy", products: ["Milk", "Butter", "Cheese", "Yoghurt", "Cream", "Quark", "Eggs", "Kefir",
        "Feta", "Mozzarella", "Ricotta", "Buttermilk", "Custard", "Ghee"] },
    { name: "Drinks", products: ["Water", "Juice", "Cola", "Lemonade", "Tea", "Coffee", "Beer", "Wine"] },
    { name: "Meat", products: ["Chicken", "Beef", "Pork", "Sausages", "Ham", "Salami", "Turkey", "Lamb", "Bacon"] },
    { name: "Frozen", products: ["Pizza", "Ice cream", "Peas", "Fish sticks", "Fries", "Spinach", "Waffles"] },
    { name: "Snacks", products: ["Chips", "Chocolate", "Cookies", "Nuts", "Gummies", "Crackers", "Popcorn",
        "Pretzel sticks", "Muesli bars", "Rice cakes", "Raisins"] },
    { name: "Household", products: ["Soap", "Detergent", "Paper towels", "Sponges", "Candles", "Batteries"] },
]

export interface Product {
    name:       string
    department: number    // index into departments
    sales:      number    // 1 to 100
}

export function generateProducts(seed: number): Product[] {
    const random = mulberry32(seed)
    return departments.flatMap((d, department) => d.products.map(name => ({
        name,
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
