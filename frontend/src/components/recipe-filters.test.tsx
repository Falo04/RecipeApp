// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { SimpleIngredient, SimpleRecipeWithTags, SimpleTag } from "@/api/generated/endpoints.ts";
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
const PESTO: SimpleRecipeWithTags = {
    uuid: "r-pesto",
    name: "Pesto",
    description: "",
    ingredients: [BASIL.uuid],
    tags: [QUICK],
};

/** Render the filters showing `filter`, reporting changes to the returned spy */
function renderFilters(filter: RecipeFilter) {
    const onChange = vi.fn();
    const { router } = renderApp(
        <RecipeFilters
            filter={filter}
            onChange={onChange}
            result={filterRecipes([PESTO], filter)}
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

    it("unchooses a chosen tag through its pressed chip", async () => {
        const { onChange } = renderFilters({ search: "pasta", tags: [QUICK.uuid], ingredients: [BASIL.uuid] });

        const chip = await screen.findByRole("button", { name: "Quick" });
        expect(chip.getAttribute("aria-pressed")).toBe("true");
        fireEvent.click(chip);

        expect(onChange).toHaveBeenCalledWith({ search: "pasta", tags: [], ingredients: [BASIL.uuid] });
    });

    it("chooses a tag through its chip and clears all tags through All", async () => {
        const { onChange } = renderFilters({ tags: [] });

        expect((await screen.findByRole("button", { name: "All" })).getAttribute("aria-pressed")).toBe("true");
        fireEvent.click(screen.getByRole("button", { name: "Quick" }));
        expect(onChange).toHaveBeenLastCalledWith({ tags: [QUICK.uuid] });

        cleanup();
        const second = renderFilters({ tags: [QUICK.uuid] });
        fireEvent.click(await screen.findByRole("button", { name: "All" }));
        expect(second.onChange).toHaveBeenLastCalledWith({ tags: [] });
    });

    it("opens the ingredient picker inline under the chips and chooses an ingredient there", async () => {
        const { onChange } = renderFilters({ tags: [QUICK.uuid] });

        const chip = await screen.findByRole("button", { name: "Ingredients" });
        expect(chip.getAttribute("aria-expanded")).toBe("false");
        expect(screen.queryByRole("listbox")).toBeNull();

        fireEvent.click(chip);

        expect(chip.getAttribute("aria-expanded")).toBe("true");
        expect(screen.queryByRole("dialog")).toBeNull();
        fireEvent.click(await screen.findByRole("option", { name: /Basil/ }));
        expect(onChange).toHaveBeenCalledWith({ tags: [QUICK.uuid], ingredients: [BASIL.uuid] });

        fireEvent.click(screen.getByRole("button", { name: "Show 1 recipe" }));
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    it("shows the favourites, time and difficulty chips greyed out, changing nothing", async () => {
        const { onChange } = renderFilters(NO_FILTER);

        for (const name of ["Favourites", "≤ 30 min", "≤ 1 h", "Easy", "Medium", "Hard"]) {
            const chip = await screen.findByRole("button", { name });
            expect(chip.getAttribute("aria-disabled")).toBe("true");
            fireEvent.click(chip);
        }

        expect(onChange).not.toHaveBeenCalled();
    });

    it("focuses the search field when the shell's search button led here", async () => {
        const { router } = renderFilters(NO_FILTER);
        const search = await screen.findByRole("searchbox", { name: "Search recipes" });

        await router.navigate({ to: "/app/recipes", state: { focusSearch: true } });

        await waitFor(() => expect(document.activeElement).toBe(search));
    });
});
