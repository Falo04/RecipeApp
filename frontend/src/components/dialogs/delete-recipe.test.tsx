// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { renderApp } from "@/test/render-app.tsx";
import { DeleteRecipeDialog } from "./delete-recipe.tsx";

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

describe("DeleteRecipeDialog", () => {
    it("deletes the recipe and opens the recipe list", async () => {
        const fetch = vi.fn(async () => new Response("", { status: 200 }));
        vi.stubGlobal("fetch", fetch);
        const { router } = renderApp(<DeleteRecipeDialog recipe_uuid={"r-1"} onClose={() => {}} />, "/app/recipes/r-1");

        fireEvent.click(await screen.findByRole("button", { name: "Delete" }));

        await waitFor(() => expect(router.state.location.pathname).toBe("/app/recipes"));
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining("r-1"),
            expect.objectContaining({ method: "DELETE" }),
        );
    });

    it("stays on the recipe when deleting fails", async () => {
        const fetch = vi.fn(async () => new Response("", { status: 500 }));
        vi.stubGlobal("fetch", fetch);
        const { router } = renderApp(<DeleteRecipeDialog recipe_uuid={"r-1"} onClose={() => {}} />, "/app/recipes/r-1");

        fireEvent.click(await screen.findByRole("button", { name: "Delete" }));

        await waitFor(() => expect(fetch).toHaveBeenCalled());
        expect(router.state.location.pathname).toBe("/app/recipes/r-1");
    });
});
