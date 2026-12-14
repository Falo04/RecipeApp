import { describe, expect, it } from "vitest";
import { parseRecipeListSearch, recipeListLink, recipesWithTag } from "./recipe-list-link.ts";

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

describe("recipesWithTag", () => {
    it("links to the recipe list filtered by one tag", () => {
        expect(recipesWithTag("t-1")).toEqual({ to: "/app/recipes", search: { tags: ["t-1"] } });
    });
});

describe("recipeListLink", () => {
    it("links to the unfiltered recipe list", () => {
        expect(recipeListLink()).toEqual({ to: "/app/recipes", search: {} });
    });
});
