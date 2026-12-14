// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import type { FullRecipe } from "@/api/generated/endpoints.ts";
import { renderApp, TEST_ACCOUNT } from "@/test/render-app.tsx";
import { RecipeDetailContent } from "./recipe-detail.tsx";

afterEach(cleanup);

const PASTA: FullRecipe = {
    uuid: "11111111-1111-1111-1111-111111111111",
    name: "Pasta al pomodoro",
    description: "Quick tomato pasta",
    user: TEST_ACCOUNT,
    tags: [{ uuid: "22222222-2222-2222-2222-222222222222", name: "Quick", color: "Red" }],
    ingredients: [
        { uuid: "a", name: "Spaghetti", amount: 200, unit: "Gram" },
        { uuid: "b", name: "Tomato", amount: 3, unit: "Piece" },
    ],
    steps: [
        { uuid: "s2", index: 1, step: "Add the sauce" },
        { uuid: "s1", index: 0, step: "Boil the pasta" },
    ],
};

describe("RecipeDetailContent", () => {
    it("shows the tags first, then the description", async () => {
        renderApp(<RecipeDetailContent recipe={PASTA} />);

        const tag = await screen.findByRole("link", { name: "Quick" });
        const description = screen.getByText("Quick tomato pasta");
        expect(tag.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it("links each tag to the recipe list filtered by it", async () => {
        renderApp(<RecipeDetailContent recipe={PASTA} />);

        const tag = await screen.findByRole("link", { name: "Quick" });
        expect(tag.getAttribute("href")).toBe(
            `/app/recipes?tags=${encodeURIComponent(JSON.stringify(["22222222-2222-2222-2222-222222222222"]))}`,
        );
    });

    it("shows the recipe ingredients first on mobile, with the steps hidden", async () => {
        renderApp(<RecipeDetailContent recipe={PASTA} />);

        const ingredients = await screen.findByRole("tab", { name: "Ingredients" });
        expect(ingredients.getAttribute("aria-selected")).toBe("true");
        expect(hiddenOnMobile(screen.getByText("Spaghetti"))).toBe(false);
        expect(hiddenOnMobile(screen.getByText("Boil the pasta"))).toBe(true);
    });

    it("switches to the steps on mobile, hiding the recipe ingredients", async () => {
        renderApp(<RecipeDetailContent recipe={PASTA} />);

        fireEvent.click(await screen.findByRole("tab", { name: "Steps" }));

        expect(screen.getByRole("tab", { name: "Steps" }).getAttribute("aria-selected")).toBe("true");
        expect(hiddenOnMobile(screen.getByText("Boil the pasta"))).toBe(false);
        expect(hiddenOnMobile(screen.getByText("Spaghetti"))).toBe(true);
    });

    it("shows each recipe ingredient as amount, unit and name", async () => {
        renderApp(<RecipeDetailContent recipe={PASTA} />);

        const rows = within(await screen.findByRole("tabpanel", { name: "Ingredients", hidden: true }))
            .getAllByRole("listitem")
            .map((row) => Array.from(row.children).map((cell) => cell.textContent));
        expect(rows).toEqual([
            ["200 Gram", "Spaghetti"],
            ["3 Piece", "Tomato"],
        ]);
    });

    it("numbers the steps in their order", async () => {
        renderApp(<RecipeDetailContent recipe={PASTA} />);

        const steps = within(await screen.findByRole("tabpanel", { name: "Steps", hidden: true }))
            .getAllByRole("listitem")
            .map((step) => step.textContent);
        expect(steps).toEqual(["1Boil the pasta", "2Add the sauce"]);
    });

    it("says so when a recipe has no recipe ingredients or steps", async () => {
        renderApp(<RecipeDetailContent recipe={{ ...PASTA, ingredients: [], steps: [] }} />);

        expect((await screen.findAllByText("None")).length).toBe(2);
    });
});

/** Whether `element` sits in a part of the page that is hidden below the `md` breakpoint */
function hiddenOnMobile(element: HTMLElement) {
    return element.closest(".max-md\\:hidden") !== null;
}
