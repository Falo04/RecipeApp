// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import {
    getGetAllIngredientsQueryKey,
    getGetAllRecipesQueryKey,
    type SimpleIngredient,
    type SimpleRecipeWithTags,
} from "@/api/generated/endpoints.ts";
import { renderApp } from "@/test/render-app.tsx";
import { IngredientsPage } from "./ingredients-page.tsx";

beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

const BASIL: SimpleIngredient = { uuid: "ing-basil", name: "Basil" };
const BUTTER: SimpleIngredient = { uuid: "ing-butter", name: "butter" };
const APPLE: SimpleIngredient = { uuid: "ing-apple", name: "Äpfel" };
const AVOCADO: SimpleIngredient = { uuid: "ing-avocado", name: "Avocado" };
const GARLIC: SimpleIngredient = { uuid: "ing-garlic", name: "Garlic" };
const EGGS: SimpleIngredient = { uuid: "ing-eggs", name: "3 eggs" };

/** A recipe using the ingredients with `ingredients` */
function recipe(name: string, ingredients: Array<SimpleIngredient>): SimpleRecipeWithTags {
    return {
        uuid: `recipe-${name}`,
        name,
        description: "",
        tags: [],
        ingredients: ingredients.map((ingredient) => ingredient.uuid),
    } as SimpleRecipeWithTags;
}

/** Render the ingredients page with the given ingredients and recipes already loaded */
function renderIngredientsPage(ingredients: Array<SimpleIngredient>, recipes: Array<SimpleRecipeWithTags>) {
    const app = renderApp(<IngredientsPage />, "/app/ingredients");
    app.queryClient.setQueryData(getGetAllIngredientsQueryKey(), { list: ingredients });
    app.queryClient.setQueryData(getGetAllRecipesQueryKey(), { list: recipes });
    return app;
}

/** Every letter section as its heading followed by its rows */
async function sections() {
    await screen.findAllByRole("region");
    return screen.getAllByRole("region").map((section) => [
        section.getAttribute("aria-label"),
        ...within(section)
            .getAllByRole("listitem")
            .map((row) => row.textContent),
    ]);
}

describe("IngredientsPage", () => {
    it("groups ingredients into sorted A-Z sections with how many recipes use each", async () => {
        renderIngredientsPage(
            [GARLIC, BUTTER, AVOCADO, BASIL, APPLE, EGGS],
            [
                recipe("Pesto", [BASIL, GARLIC]),
                recipe("Garlic bread", [GARLIC, BUTTER]),
                recipe("Guacamole", [AVOCADO, GARLIC]),
            ],
        );

        expect(await sections()).toEqual([
            ["#", "3 eggs0 recipes"],
            ["A", "Äpfel0 recipes", "Avocado1 recipe"],
            ["B", "Basil1 recipe", "butter1 recipe"],
            ["G", "Garlic3 recipes"],
        ]);
    });

    it("narrows the sections to ingredients whose name contains the search, ignoring case", async () => {
        renderIngredientsPage([GARLIC, BUTTER, AVOCADO, BASIL], [recipe("Pesto", [BASIL, GARLIC])]);

        fireEvent.change(await screen.findByRole("searchbox", { name: "Find an ingredient" }), {
            target: { value: "BA" },
        });

        expect(await sections()).toEqual([["B", "Basil1 recipe"]]);
    });

    it("says nothing was found when the search matches no ingredient", async () => {
        renderIngredientsPage([GARLIC, BASIL], []);

        fireEvent.change(await screen.findByRole("searchbox", { name: "Find an ingredient" }), {
            target: { value: "saffron" },
        });

        expect(await screen.findByText("Nothing found")).toBeTruthy();
        expect(screen.queryAllByRole("region")).toEqual([]);
    });

    it("explains where ingredients come from when there are none", async () => {
        renderIngredientsPage([], []);

        expect(await screen.findByText("No ingredients yet")).toBeTruthy();
        expect(screen.queryByRole("searchbox")).toBeNull();
    });
});
