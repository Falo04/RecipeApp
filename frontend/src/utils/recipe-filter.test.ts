import { describe, expect, it } from "vitest";
import type { SimpleRecipeWithTags, SimpleTag } from "@/api/generated/endpoints.ts";
import { filterRecipes, NO_FILTER, parseRecipeListSearch, type RecipeFilter } from "./recipe-filter.ts";

const VEGGIE: SimpleTag = { uuid: "t-veggie", name: "vegetarian", color: "Green" };
const QUICK: SimpleTag = { uuid: "t-quick", name: "quick", color: "Amber" };

/** Build a recipe for the tests */
function recipe(name: string, tags: Array<SimpleTag>, ingredients: Array<string>): SimpleRecipeWithTags {
    return { uuid: `r-${name}`, name, description: "", tags, ingredients };
}

const PESTO = recipe("Pasta al pesto", [VEGGIE, QUICK], ["i-pasta", "i-basil"]);
const BOLOGNESE = recipe("Pasta bolognese", [], ["i-pasta", "i-beef", "i-tomato"]);
const SALAD = recipe("Tomato salad", [VEGGIE, QUICK], ["i-tomato", "i-basil"]);
const CHILI = recipe("Chili sin carne", [VEGGIE], ["i-tomato", "i-beans"]);
const ALL = [PESTO, BOLOGNESE, SALAD, CHILI];

/** The names of the matching recipes */
function names(filter: RecipeFilter) {
    return filterRecipes(ALL, { ...NO_FILTER, ...filter }).recipes.map((r) => r.name);
}

describe("filterRecipes", () => {
    it("keeps every recipe without a filter", () => {
        expect(names({})).toEqual(["Pasta al pesto", "Pasta bolognese", "Tomato salad", "Chili sin carne"]);
    });

    it("searches the name, ignoring case and surrounding whitespace", () => {
        expect(names({ search: "  PASTA " })).toEqual(["Pasta al pesto", "Pasta bolognese"]);
        expect(names({ search: "salad" })).toEqual(["Tomato salad"]);
    });

    it("keeps only recipes carrying every chosen tag", () => {
        expect(names({ tags: ["t-veggie"] })).toEqual(["Pasta al pesto", "Tomato salad", "Chili sin carne"]);
        expect(names({ tags: ["t-veggie", "t-quick"] })).toEqual(["Pasta al pesto", "Tomato salad"]);
    });

    it("keeps only recipes using every chosen ingredient", () => {
        expect(names({ ingredients: ["i-tomato"] })).toEqual(["Pasta bolognese", "Tomato salad", "Chili sin carne"]);
        expect(names({ ingredients: ["i-tomato", "i-basil"] })).toEqual(["Tomato salad"]);
    });

    it("combines search, tags and ingredients", () => {
        expect(names({ search: "pasta", tags: ["t-quick"], ingredients: ["i-basil"] })).toEqual(["Pasta al pesto"]);
        expect(names({ search: "pasta", tags: ["t-veggie"], ingredients: ["i-tomato"] })).toEqual([]);
    });

    it("counts in how many matching recipes each tag and ingredient appears", () => {
        const { tagCounts, ingredientCounts } = filterRecipes(ALL, { ...NO_FILTER, search: "pasta" });

        expect(Object.fromEntries(tagCounts)).toEqual({ "t-veggie": 1, "t-quick": 1 });
        expect(Object.fromEntries(ingredientCounts)).toEqual({
            "i-pasta": 2,
            "i-basil": 1,
            "i-beef": 1,
            "i-tomato": 1,
        });
    });

    it("leaves out entries that appear in no matching recipe", () => {
        const { tagCounts, ingredientCounts } = filterRecipes(ALL, { ...NO_FILTER, ingredients: ["i-beef"] });

        expect(tagCounts.size).toBe(0);
        expect(ingredientCounts.has("i-basil")).toBe(false);
        expect(ingredientCounts.get("i-beef")).toBe(1);
    });

    it("counts a recipe once even when it lists an ingredient twice", () => {
        const twice = recipe("Tomato soup", [], ["i-tomato", "i-onion", "i-tomato"]);

        const { ingredientCounts } = filterRecipes([twice, SALAD], NO_FILTER);

        expect(ingredientCounts.get("i-tomato")).toBe(2);
        expect(ingredientCounts.get("i-onion")).toBe(1);
    });
});

describe("parseRecipeListSearch", () => {
    it("reads search, tags and ingredients", () => {
        expect(parseRecipeListSearch({ search: "pasta", tags: ["a", "b"], ingredients: ["c"] })).toEqual({
            search: "pasta",
            tags: ["a", "b"],
            ingredients: ["c"],
        });
    });

    it("drops empty and unknown params, like the old page", () => {
        expect(parseRecipeListSearch({ search: "", tags: [], page: 3 })).toEqual({});
    });

    it("takes a single uuid as a list of one", () => {
        expect(parseRecipeListSearch({ tags: "a" })).toEqual({ tags: ["a"] });
    });

    it("ignores values that are not strings", () => {
        expect(parseRecipeListSearch({ search: 5, tags: ["a", 7, null], ingredients: { x: 1 } })).toEqual({
            tags: ["a"],
        });
    });
});
