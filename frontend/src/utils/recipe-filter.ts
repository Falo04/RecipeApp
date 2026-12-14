import type { SimpleRecipeWithTags } from "@/api/generated/endpoints.ts";

/**
 * What the recipe list is narrowed by, also its search params; an absent field does not filter
 */
export type RecipeFilter = {
    /** Part of the recipe name, case-insensitive */
    search?: string;
    /** Uuids of tags a recipe must all carry */
    tags?: Array<string>;
    /** Uuids of ingredients a recipe must all use */
    ingredients?: Array<string>;
};

/** A filter that keeps every recipe */
export const NO_FILTER: RecipeFilter = {};

/**
 * Read a filter from the recipe list's search params, dropping empty, unknown and malformed ones
 *
 * @param raw the parsed query string, or a filter to tidy before it goes into the URL
 * @returns the filter, without empty fields
 */
export function parseRecipeListSearch(raw: Record<string, unknown>): RecipeFilter {
    const parsed: RecipeFilter = {};
    if (typeof raw.search === "string" && raw.search !== "") parsed.search = raw.search;
    for (const key of ["tags", "ingredients"] as const) {
        const list = (Array.isArray(raw[key]) ? raw[key] : [raw[key]]).filter(
            (entry): entry is string => typeof entry === "string" && entry !== "",
        );
        if (list.length > 0) parsed[key] = list;
    }
    return parsed;
}

/**
 * The outcome of {@link filterRecipes}
 */
export type FilteredRecipes = {
    /** The matching recipes, in their original order */
    recipes: Array<SimpleRecipeWithTags>;
    /** Per tag uuid, how many matching recipes carry it; tags in none are absent */
    tagCounts: Map<string, number>;
    /** Per ingredient uuid, how many matching recipes use it; ingredients in none are absent */
    ingredientCounts: Map<string, number>;
};

/**
 * Narrow `recipes` to those matching `filter`
 *
 * @param recipes all recipes
 * @param filter what to narrow by
 * @returns the matching recipes and, per tag and ingredient, in how many of them it appears
 */
export function filterRecipes(recipes: Array<SimpleRecipeWithTags>, filter: RecipeFilter): FilteredRecipes {
    const search = (filter.search ?? "").trim().toLowerCase();
    const matching = recipes.filter(
        (recipe) =>
            recipe.name.toLowerCase().includes(search) &&
            (filter.tags ?? []).every((tag) => recipe.tags.some((own) => own.uuid === tag)) &&
            (filter.ingredients ?? []).every((ingredient) => recipe.ingredients.includes(ingredient)),
    );

    const tagCounts = new Map<string, number>();
    const ingredientCounts = new Map<string, number>();
    for (const recipe of matching) {
        for (const tag of recipe.tags) tagCounts.set(tag.uuid, (tagCounts.get(tag.uuid) ?? 0) + 1);
        for (const ingredient of new Set(recipe.ingredients)) {
            ingredientCounts.set(ingredient, (ingredientCounts.get(ingredient) ?? 0) + 1);
        }
    }

    return { recipes: matching, tagCounts, ingredientCounts };
}
