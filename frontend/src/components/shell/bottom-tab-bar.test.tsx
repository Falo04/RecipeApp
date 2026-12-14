// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, screen, within } from "@testing-library/react";
import { renderApp } from "@/test/render-app.tsx";
import { BottomTabBar } from "./bottom-tab-bar.tsx";

afterEach(cleanup);

/** The tabs of the rendered tab bar */
async function tabs() {
    const nav = await screen.findByRole("navigation", { name: "Main navigation" });
    return within(nav).getAllByRole("link");
}

describe("BottomTabBar", () => {
    it("has a tab per section, in order", async () => {
        renderApp(<BottomTabBar />, "/app/recipes");

        expect((await tabs()).map((tab) => tab.textContent)).toEqual(["Recipes", "Tags"]);
    });

    it("marks the current section's tab, also on its sub-pages", async () => {
        renderApp(<BottomTabBar />, "/app/tags/1234");

        const [recipes, tags] = await tabs();
        expect(tags.getAttribute("aria-current")).toBe("page");
        expect(recipes.getAttribute("aria-current")).toBeNull();
    });

    it.each(["/app/recipes/create", "/app/recipes/1234/update"])(
        "makes way for the full-screen recipe form on %s",
        async (path) => {
            const { router } = renderApp(<BottomTabBar />, path);

            await router.load();
            expect(screen.queryByRole("navigation", { name: "Main navigation" })).toBeNull();
        },
    );

    it("leads to each section's landing page", async () => {
        renderApp(<BottomTabBar />, "/app/tags");

        const [recipes] = await tabs();
        expect(recipes.getAttribute("href")).toBe("/app/recipes?page=1&search=");
    });
});
