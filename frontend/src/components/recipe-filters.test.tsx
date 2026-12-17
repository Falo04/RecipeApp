// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { SimpleIngredient, SimpleTag } from "@/api/generated/endpoints.ts";
import { renderApp } from "@/test/render-app.tsx";
import { filterRecipes, NO_FILTER, type RecipeFilter } from "@/utils/recipe-filter.ts";
import { RecipeFilters } from "./recipe-filters.tsx";

beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

const QUICK: SimpleTag = { uuid: "t-quick", name: "Quick", color: "Amber" };
const BASIL: SimpleIngredient = { uuid: "i-basil", name: "Basil" };

/** Render the filters showing `filter`, reporting changes to the returned spy */
function renderFilters(filter: RecipeFilter) {
    const onChange = vi.fn();
    const { router } = renderApp(
        <RecipeFilters
            filter={filter}
            onChange={onChange}
            result={filterRecipes([], filter)}
            tags={[QUICK]}
            ingredients={[BASIL]}
        />,
    );
    return { onChange, router };
}

describe("RecipeFilters", () => {
    it("clears the search text, tags and ingredients on Reset all", async () => {
        const { onChange } = renderFilters({ search: "pasta", tags: [QUICK.uuid], ingredients: [BASIL.uuid] });

        fireEvent.click(await screen.findByRole("button", { name: "Reset all" }));

        expect(onChange).toHaveBeenCalledWith(NO_FILTER);
    });

    it("removes a single chosen tag through its chip", async () => {
        const { onChange } = renderFilters({ search: "pasta", tags: [QUICK.uuid], ingredients: [BASIL.uuid] });

        fireEvent.click(await screen.findByRole("button", { name: "Remove Quick" }));

        expect(onChange).toHaveBeenCalledWith({ search: "pasta", tags: [], ingredients: [BASIL.uuid] });
    });

    it("focuses the search field when the shell's search button led here", async () => {
        const { router } = renderFilters(NO_FILTER);
        const search = await screen.findByRole("searchbox", { name: "Search recipes" });

        await router.navigate({ to: "/app/recipes", state: { focusSearch: true } });

        await waitFor(() => expect(document.activeElement).toBe(search));
    });
});
