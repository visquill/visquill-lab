// Made-up budget of a city: twelve items with their share in 2000 and in
// 2040 (any positive numbers; the demo turns them into percentages). Some
// small items sit next to each other, so their labels would collide; some
// grow or shrink a lot, so the labels regroup over the years.

export interface BudgetItem {
    name: string
    from: number    // share in 2000
    to:   number    // share in 2040
}

export const budget: BudgetItem[] = [
    { name: "Schools",        from: 22,  to: 30 },
    { name: "Libraries",      from: 2,   to: 1 },
    { name: "Museums",        from: 1.5, to: 6 },
    { name: "Theatre",        from: 1,   to: 1 },
    { name: "Health",         from: 14,  to: 6 },
    { name: "Social care",    from: 18,  to: 25 },
    { name: "Roads",          from: 12,  to: 3 },
    { name: "Parks",          from: 2.5, to: 9 },
    { name: "Sports",         from: 2,   to: 1.5 },
    { name: "Police",         from: 9,   to: 5 },
    { name: "Fire service",   from: 3,   to: 1 },
    { name: "Administration", from: 6,   to: 2 },
]
