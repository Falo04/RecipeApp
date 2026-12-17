// PROTOTYPE: hardcoded data and an in-memory store, nothing here talks to the webserver.
import { useSyncExternalStore } from "react";

export type Tag = { id: string; name: string; color: string };
export type RecipeIngredient = { name: string; amount: number; unit: string };
export type Recipe = {
    id: string;
    name: string;
    description: string;
    minutes: number;
    servings: number;
    difficulty: "Easy" | "Medium" | "Hard";
    tags: string[];
    ingredients: RecipeIngredient[];
    steps: string[];
    updated: string;
    prep: number;
    rating: number;
    lastCooked: number | null;
};

export const TAGS: Tag[] = [
    { id: "veg", name: "Vegetarian", color: "#6E8B4A" },
    { id: "quick", name: "Quick", color: "#C9952E" },
    { id: "pasta", name: "Pasta", color: "#6A7F9E" },
    { id: "spicy", name: "Spicy", color: "#B5452C" },
    { id: "baking", name: "Baking", color: "#7A5240" },
    { id: "soup", name: "Soup", color: "#5B8A82" },
    { id: "weekend", name: "Weekend project", color: "#9A8E80" },
];

// prep, rating and lastCooked are filled in from EXTRA below
export const RECIPES = [
    {
        id: "carbonara",
        name: "Spaghetti Carbonara",
        description: "Roman classic with guanciale, pecorino and egg yolks. No cream, ever.",
        minutes: 25,
        servings: 2,
        difficulty: "Medium",
        tags: ["pasta", "quick"],
        ingredients: [
            { name: "Spaghetti", amount: 200, unit: "g" },
            { name: "Guanciale", amount: 100, unit: "g" },
            { name: "Egg yolk", amount: 3, unit: "pcs" },
            { name: "Pecorino Romano", amount: 50, unit: "g" },
            { name: "Black pepper", amount: 1, unit: "tsp" },
        ],
        steps: [
            "Bring a large pot of salted water to the boil and cook the spaghetti until al dente.",
            "Cut the guanciale into strips and render it slowly in a cold pan until crisp.",
            "Whisk the yolks with the grated pecorino and plenty of black pepper.",
            "Toss the drained pasta with the guanciale off the heat, then stir in the egg mix with a splash of pasta water until glossy.",
        ],
        updated: "2 days ago",
    },
    {
        id: "shakshuka",
        name: "Shakshuka",
        description: "Eggs poached in a smoky, spiced tomato and pepper sauce.",
        minutes: 35,
        servings: 3,
        difficulty: "Easy",
        tags: ["veg", "spicy"],
        ingredients: [
            { name: "Egg", amount: 6, unit: "pcs" },
            { name: "Tomato", amount: 800, unit: "g" },
            { name: "Red pepper", amount: 2, unit: "pcs" },
            { name: "Onion", amount: 1, unit: "pcs" },
            { name: "Garlic", amount: 3, unit: "cloves" },
            { name: "Cumin", amount: 1, unit: "tsp" },
            { name: "Smoked paprika", amount: 2, unit: "tsp" },
        ],
        steps: [
            "Soften the onion and pepper in olive oil for 8 minutes.",
            "Add garlic and spices, cook for one minute until fragrant.",
            "Pour in the tomatoes and simmer for 10 minutes until thick.",
            "Make wells, crack in the eggs, cover and cook until the whites set.",
        ],
        updated: "yesterday",
    },
    {
        id: "minestrone",
        name: "Winter Minestrone",
        description: "A big pot of vegetables, beans and small pasta. Better on day two.",
        minutes: 60,
        servings: 6,
        difficulty: "Easy",
        tags: ["veg", "soup"],
        ingredients: [
            { name: "Carrot", amount: 2, unit: "pcs" },
            { name: "Celery", amount: 2, unit: "stalks" },
            { name: "Onion", amount: 1, unit: "pcs" },
            { name: "Cannellini beans", amount: 400, unit: "g" },
            { name: "Tomato", amount: 400, unit: "g" },
            { name: "Ditalini", amount: 150, unit: "g" },
            { name: "Parmesan rind", amount: 1, unit: "pcs" },
        ],
        steps: [
            "Dice carrot, celery and onion and sweat them gently in olive oil.",
            "Add tomatoes, beans, the parmesan rind and 1.5 l of water. Simmer for 30 minutes.",
            "Add the pasta and cook until tender. Season and serve with olive oil.",
        ],
        updated: "1 week ago",
    },
    {
        id: "focaccia",
        name: "Overnight Focaccia",
        description: "Airy, olive-oil soaked bread with a crackly crust and rosemary.",
        minutes: 840,
        servings: 8,
        difficulty: "Medium",
        tags: ["veg", "baking", "weekend"],
        ingredients: [
            { name: "Flour", amount: 500, unit: "g" },
            { name: "Water", amount: 400, unit: "ml" },
            { name: "Salt", amount: 10, unit: "g" },
            { name: "Dry yeast", amount: 4, unit: "g" },
            { name: "Olive oil", amount: 60, unit: "ml" },
            { name: "Rosemary", amount: 2, unit: "sprigs" },
        ],
        steps: [
            "Mix flour, water, salt and yeast into a shaggy dough. Cover and refrigerate overnight.",
            "Pour oil into a tray, tip the dough in and let it rise for 3 hours.",
            "Dimple with oiled fingers, scatter rosemary and flaky salt.",
            "Bake at 230 C for 22 minutes until deep golden.",
        ],
        updated: "3 weeks ago",
    },
    {
        id: "curry",
        name: "Chickpea Coconut Curry",
        description: "Weeknight curry with spinach, ginger and a squeeze of lime.",
        minutes: 30,
        servings: 4,
        difficulty: "Easy",
        tags: ["veg", "spicy", "quick"],
        ingredients: [
            { name: "Chickpeas", amount: 800, unit: "g" },
            { name: "Coconut milk", amount: 400, unit: "ml" },
            { name: "Spinach", amount: 150, unit: "g" },
            { name: "Onion", amount: 1, unit: "pcs" },
            { name: "Garlic", amount: 3, unit: "cloves" },
            { name: "Ginger", amount: 20, unit: "g" },
            { name: "Curry paste", amount: 2, unit: "tbsp" },
            { name: "Lime", amount: 1, unit: "pcs" },
        ],
        steps: [
            "Fry onion, garlic and ginger until soft.",
            "Stir in curry paste for a minute, then add chickpeas and coconut milk.",
            "Simmer for 15 minutes, fold in the spinach and finish with lime.",
        ],
        updated: "4 days ago",
    },
    {
        id: "salmon",
        name: "Miso Glazed Salmon",
        description: "Sweet-salty glaze, blistered under the grill. Serve with rice.",
        minutes: 20,
        servings: 2,
        difficulty: "Easy",
        tags: ["quick"],
        ingredients: [
            { name: "Salmon fillet", amount: 2, unit: "pcs" },
            { name: "White miso", amount: 2, unit: "tbsp" },
            { name: "Honey", amount: 1, unit: "tbsp" },
            { name: "Soy sauce", amount: 1, unit: "tbsp" },
            { name: "Rice", amount: 150, unit: "g" },
        ],
        steps: [
            "Whisk miso, honey and soy sauce.",
            "Brush the salmon and grill for 8 minutes until caramelised.",
            "Serve over rice with spring onions.",
        ],
        updated: "today",
    },
    {
        id: "arrabbiata",
        name: "Penne all'Arrabbiata",
        description: "Angry tomato sauce: garlic, chilli, done in the time the pasta cooks.",
        minutes: 20,
        servings: 2,
        difficulty: "Easy",
        tags: ["pasta", "spicy", "veg", "quick"],
        ingredients: [
            { name: "Penne", amount: 200, unit: "g" },
            { name: "Tomato", amount: 400, unit: "g" },
            { name: "Garlic", amount: 2, unit: "cloves" },
            { name: "Chilli flakes", amount: 1, unit: "tsp" },
            { name: "Parsley", amount: 1, unit: "handful" },
        ],
        steps: [
            "Cook the penne in salted water.",
            "Gently fry garlic and chilli in olive oil, add tomatoes and simmer.",
            "Toss with the pasta and parsley.",
        ],
        updated: "5 days ago",
    },
    {
        id: "brownies",
        name: "Fudgy Brownies",
        description: "Crackly top, gooey middle. Pull them out earlier than you think.",
        minutes: 45,
        servings: 12,
        difficulty: "Easy",
        tags: ["baking", "veg"],
        ingredients: [
            { name: "Dark chocolate", amount: 200, unit: "g" },
            { name: "Butter", amount: 150, unit: "g" },
            { name: "Sugar", amount: 250, unit: "g" },
            { name: "Egg", amount: 3, unit: "pcs" },
            { name: "Flour", amount: 100, unit: "g" },
            { name: "Cocoa powder", amount: 30, unit: "g" },
        ],
        steps: [
            "Melt chocolate and butter together.",
            "Whisk eggs and sugar until pale, then fold in the chocolate.",
            "Fold in flour and cocoa, pour into a lined tin.",
            "Bake at 180 C for 25 minutes.",
        ],
        updated: "2 weeks ago",
    },
    {
        id: "ramen",
        name: "Weekend Tonkotsu Ramen",
        description: "Twelve-hour pork broth, chashu and jammy eggs. A project.",
        minutes: 780,
        servings: 4,
        difficulty: "Hard",
        tags: ["soup", "weekend"],
        ingredients: [
            { name: "Pork bones", amount: 2, unit: "kg" },
            { name: "Pork belly", amount: 600, unit: "g" },
            { name: "Egg", amount: 4, unit: "pcs" },
            { name: "Ramen noodles", amount: 4, unit: "portions" },
            { name: "Soy sauce", amount: 120, unit: "ml" },
            { name: "Garlic", amount: 1, unit: "head" },
            { name: "Spring onion", amount: 4, unit: "pcs" },
        ],
        steps: [
            "Blanch the bones, scrub them, then boil hard for 12 hours, topping up water.",
            "Roll and braise the pork belly in soy, mirin and sake for 3 hours.",
            "Soft boil the eggs for 6.5 minutes and marinate them in the braising liquid.",
            "Cook noodles, assemble bowls with broth, tare, chashu and eggs.",
        ],
        updated: "1 month ago",
    },
    {
        id: "salad",
        name: "Greek Salad",
        description: "Tomatoes, cucumber, olives and a slab of feta on top.",
        minutes: 10,
        servings: 2,
        difficulty: "Easy",
        tags: ["veg", "quick"],
        ingredients: [
            { name: "Tomato", amount: 3, unit: "pcs" },
            { name: "Cucumber", amount: 1, unit: "pcs" },
            { name: "Red onion", amount: 0.5, unit: "pcs" },
            { name: "Feta", amount: 200, unit: "g" },
            { name: "Kalamata olives", amount: 80, unit: "g" },
            { name: "Oregano", amount: 1, unit: "tsp" },
        ],
        steps: [
            "Cut tomatoes and cucumber into chunks, slice the onion thinly.",
            "Top with olives and the feta slab, finish with oregano and olive oil.",
        ],
        updated: "3 days ago",
    },
] as Recipe[];

// [prep minutes, rating 0-5, favourite, last cooked in days ago or null]
const EXTRA: Record<string, [number, number, boolean, number | null]> = {
    carbonara: [10, 5, true, 2],
    shakshuka: [10, 4, true, 9],
    minestrone: [20, 4, false, 40],
    focaccia: [30, 5, true, 24],
    curry: [10, 4, false, 4],
    salmon: [5, 3, false, null],
    arrabbiata: [5, 4, false, 12],
    brownies: [15, 5, true, 15],
    ramen: [120, 5, false, null],
    salad: [10, 3, false, 3],
};
for (const r of RECIPES) {
    const [prep, rating, , lastCooked] = EXTRA[r.id];
    Object.assign(r, { prep, rating, lastCooked });
}

export const ME = { name: "Felix Wallner", username: "felix", initials: "FW" };
export const HOUSEMATE = { name: "Anna", initials: "AN" };

// Week of the meal plan: Monday of the current week plus six days.
const monday = new Date();
monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
export const WEEK = [...Array(7)].map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return {
        day: i,
        short: d.toLocaleDateString("en", { weekday: "short" }),
        date: d.getDate(),
        today: d.toDateString() === new Date().toDateString(),
    };
});

export type PlanEntry = { id: string; servings: number };

export const store = {
    fav: new Set(RECIPES.filter((r) => EXTRA[r.id][2]).map((r) => r.id)),
    plan: {
        0: [{ id: "curry", servings: 4 }],
        1: [{ id: "salad", servings: 2 }],
        2: [{ id: "carbonara", servings: 2 }],
        3: [{ id: "shakshuka", servings: 3 }],
        4: [],
        5: [
            { id: "focaccia", servings: 8 },
            { id: "minestrone", servings: 6 },
        ],
        6: [],
    } as Record<number, PlanEntry[]>,
    // recipes put on the shopping list directly, outside the plan
    listRecipes: [] as PlanEntry[],
    extras: [
        { name: "Olive oil", by: HOUSEMATE.initials },
        { name: "Coffee beans", by: HOUSEMATE.initials },
    ],
    bought: new Set<string>(["Onion|pcs"]),
    pantry: new Set(["Egg", "Tomato", "Onion", "Garlic", "Spaghetti", "Pecorino Romano", "Flour"]),
};

let version = 0;
const listeners = new Set<() => void>();

/** Call after mutating `store` so every screen re-renders. */
export function bump() {
    version++;
    listeners.forEach((l) => l());
}

export function useStore() {
    useSyncExternalStore(
        (l) => {
            listeners.add(l);
            return () => listeners.delete(l);
        },
        () => version,
    );
    return store;
}

/** The shopping list: every planned or listed recipe's ingredients, scaled and summed per name and unit, plus extras. */
export function shoppingItems() {
    const items = new Map<
        string,
        { key: string; name: string; amount: number; unit: string; from: Set<string>; by?: string }
    >();
    for (const entry of [...Object.values(store.plan).flat(), ...store.listRecipes]) {
        const r = RECIPES.find((x) => x.id === entry.id)!;
        for (const ing of r.ingredients) {
            const key = `${ing.name}|${ing.unit}`;
            const item = items.get(key) ?? { key, name: ing.name, amount: 0, unit: ing.unit, from: new Set<string>() };
            item.amount += (ing.amount * entry.servings) / r.servings;
            item.from.add(r.name);
            items.set(key, item);
        }
    }
    for (const e of store.extras) {
        items.set(e.name, { key: e.name, name: e.name, amount: 0, unit: "", from: new Set(), by: e.by });
    }
    return [...items.values()];
}
