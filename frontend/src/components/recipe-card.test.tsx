// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import type { SimpleRecipeWithTags } from "@/api/generated/endpoints.ts";
import { renderApp } from "@/test/render-app.tsx";
import { RecipeCard } from "./recipe-card.tsx";

afterEach(cleanup);

const PESTO: SimpleRecipeWithTags = {
    uuid: "r-pesto",
    name: "Pesto",
    description: "Green and quick",
    ingredients: [],
    tags: [
        { uuid: "t-quick", name: "Quick", color: "Amber" },
        { uuid: "t-veg", name: "Vegetarian", color: "Green" },
    ],
};

describe("RecipeCard", () => {
    it("links to the recipe and names its tags by their dots, leaving the description out", async () => {
        renderApp(<RecipeCard recipe={PESTO} />);

        const link = await screen.findByRole("link", { name: /Pesto/ });
        expect(link.getAttribute("href")).toBe("/app/recipes/r-pesto");
        expect(screen.getByRole("img", { name: "Quick" })).toBeTruthy();
        expect(screen.getByRole("img", { name: "Vegetarian" })).toBeTruthy();
        expect(screen.queryByText("Green and quick")).toBeNull();
    });

    it("shows the favourite heart greyed out, outside the link, going nowhere", async () => {
        const { router } = renderApp(<RecipeCard recipe={PESTO} />);

        const heart = await screen.findByRole("button", { name: "Add to favourites" });
        expect(heart.getAttribute("aria-disabled")).toBe("true");
        expect(heart.closest("a")).toBeNull();

        fireEvent.click(heart);

        expect(router.state.location.pathname).toBe("/");
    });
});
