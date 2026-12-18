// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { FullRecipe } from "@/api/generated/endpoints.ts";
import { renderApp, TEST_ACCOUNT } from "@/test/render-app.tsx";
import { RecipeDetail } from "./recipe-detail.tsx";

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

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

const PASTA_PATH = `/app/recipes/${PASTA.uuid}`;

describe("RecipeDetail", () => {
    it("shows the tags, then the name and description, then the author", async () => {
        renderApp(<RecipeDetail recipe={PASTA} />);

        const tag = await screen.findByRole("link", { name: "Quick" });
        const name = screen.getByRole("heading", { level: 1, name: "Pasta al pomodoro" });
        const description = screen.getByText("Quick tomato pasta");
        const author = screen.getByText("By Ada Lovelace");
        expect(tag.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(name.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        expect(description.compareDocumentPosition(author) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it("links each tag to the recipe list filtered by it", async () => {
        renderApp(<RecipeDetail recipe={PASTA} />);

        const tag = await screen.findByRole("link", { name: "Quick" });
        expect(tag.getAttribute("href")).toBe(
            `/app/recipes?tags=${encodeURIComponent(JSON.stringify(["22222222-2222-2222-2222-222222222222"]))}`,
        );
    });

    it("leads back to the recipe list and on to the edit page", async () => {
        renderApp(<RecipeDetail recipe={PASTA} />);

        expect((await screen.findByRole("link", { name: "Back" })).getAttribute("href")).toBe("/app/recipes");
        expect(screen.getByRole("link", { name: "Edit" }).getAttribute("href")).toBe(`${PASTA_PATH}/update`);
    });

    it("shows each recipe ingredient as name, amount and unit", async () => {
        renderApp(<RecipeDetail recipe={PASTA} />);

        const rows = within(await screen.findByRole("region", { name: "Ingredients" }))
            .getAllByRole("listitem")
            .map((row) => row.textContent);
        expect(rows).toEqual(["Spaghetti200 Gram", "Tomato3 Piece"]);
    });

    it("numbers the steps in their order", async () => {
        renderApp(<RecipeDetail recipe={PASTA} />);

        const steps = within(await screen.findByRole("region", { name: "Steps" }))
            .getAllByRole("listitem")
            .map((step) => step.textContent);
        expect(steps).toEqual(["1Boil the pasta", "2Add the sauce"]);
    });

    it("says so when a recipe has no recipe ingredients or steps", async () => {
        renderApp(<RecipeDetail recipe={{ ...PASTA, ingredients: [], steps: [] }} />);

        expect((await screen.findAllByText("None")).length).toBe(2);
    });

    it("greys out what comes later", async () => {
        renderApp(<RecipeDetail recipe={PASTA} />);

        for (const name of ["Favourite", "Change photo", "Start cooking", "Plan", "Shopping list", "I cooked this"]) {
            expect((await screen.findByRole("button", { name })).getAttribute("aria-disabled")).toBe("true");
        }
        for (const label of ["Prep", "Cook", "Servings", "Difficulty"]) {
            const stat = screen.getByText(label).parentElement!;
            expect(stat.textContent).toBe(`${label}–`);
            expect(stat.closest("[aria-disabled=true]")).not.toBeNull();
        }
        expect(screen.getByText("Last cooked –").closest("[aria-disabled=true]")).not.toBeNull();
    });

    it("greys out ticking off the ingredients you have", async () => {
        renderApp(<RecipeDetail recipe={PASTA} />);

        const ingredients = within(await screen.findByRole("region", { name: "Ingredients" }));
        for (const name of ["Have Spaghetti", "Have Tomato"]) {
            const checkbox = ingredients.getByRole("checkbox", { name }) as HTMLInputElement;
            expect(checkbox.getAttribute("aria-disabled")).toBe("true");
            fireEvent.click(checkbox);
            expect(checkbox.checked).toBe(false);
        }
        expect(ingredients.getByText("0/2").closest("[aria-disabled=true]")).not.toBeNull();
    });

    it("asks for an inline confirmation before deleting, and Cancel brings the button back", async () => {
        const fetch = vi.fn(async () => new Response("", { status: 200 }));
        vi.stubGlobal("fetch", fetch);
        renderApp(<RecipeDetail recipe={PASTA} />, PASTA_PATH);

        fireEvent.click(await screen.findByRole("button", { name: "Delete" }));
        expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
        expect(screen.queryByRole("dialog")).toBeNull();

        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
        expect(screen.queryByRole("button", { name: "Delete for good?" })).toBeNull();
        expect(screen.getByRole("button", { name: "Delete" })).toBeTruthy();
        expect(fetch).not.toHaveBeenCalled();
    });

    it("deletes the recipe once confirmed and opens the recipe list", async () => {
        const fetch = vi.fn(async () => new Response("", { status: 200 }));
        vi.stubGlobal("fetch", fetch);
        const { router } = renderApp(<RecipeDetail recipe={PASTA} />, PASTA_PATH);

        fireEvent.click(await screen.findByRole("button", { name: "Delete" }));
        fireEvent.click(screen.getByRole("button", { name: "Delete for good?" }));

        await waitFor(() => expect(router.state.location.pathname).toBe("/app/recipes"));
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining(PASTA.uuid),
            expect.objectContaining({ method: "DELETE" }),
        );
    });

    it("stays on the recipe when deleting fails", async () => {
        const fetch = vi.fn(async () => new Response("", { status: 500 }));
        vi.stubGlobal("fetch", fetch);
        const { router } = renderApp(<RecipeDetail recipe={PASTA} />, PASTA_PATH);

        fireEvent.click(await screen.findByRole("button", { name: "Delete" }));
        fireEvent.click(screen.getByRole("button", { name: "Delete for good?" }));

        await waitFor(() => expect(fetch).toHaveBeenCalled());
        expect(router.state.location.pathname).toBe(PASTA_PATH);
    });
});
