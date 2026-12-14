import type { PageLink } from "@/components/shell/page-link.ts";

/**
 * The recipe list's search params; an absent param does not filter
 */
export type RecipeListSearch = {
    /** Part of the recipe name */
    search?: string;
    /** Uuids of tags a recipe must all carry */
    tags?: Array<string>;
    /** Uuids of ingredients a recipe must all use */
    ingredients?: Array<string>;
};

/**
 * Read the recipe list's search params from the URL, dropping empty, unknown and malformed ones
 *
 * @param raw the parsed query string
 * @returns the search params the recipe list understands
 */
export function parseRecipeListSearch(raw: Record<string, unknown>): RecipeListSearch {
    const parsed: RecipeListSearch = {};
    if (typeof raw.search === "string" && raw.search !== "") parsed.search = raw.search;
    const tags = uuids(raw.tags);
    if (tags.length > 0) parsed.tags = tags;
    const ingredients = uuids(raw.ingredients);
    if (ingredients.length > 0) parsed.ingredients = ingredients;
    return parsed;
}

/**
 * The strings in a list param, which the URL may also carry as a single value
 *
 * @param value the param's parsed value
 * @returns its strings
 */
function uuids(value: unknown): Array<string> {
    const list = Array.isArray(value) ? value : [value];
    return list.filter((entry): entry is string => typeof entry === "string" && entry !== "");
}

/**
 * Link to the recipe list, optionally filtered
 *
 * @param search the filters to open the list with
 * @returns the link, spread onto a `Link`
 */
export function recipeListLink(search: RecipeListSearch = {}): PageLink {
    return { to: "/app/recipes", search };
}

/**
 * Link to the recipe list showing the recipes with one tag
 *
 * @param tagUuid the tag to filter by
 * @returns the link, spread onto a `Link`
 */
export function recipesWithTag(tagUuid: string): PageLink {
    return recipeListLink({ tags: [tagUuid] });
}
