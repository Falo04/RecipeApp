// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { SimpleTag } from "@/api/generated/endpoints.ts";
import { renderApp } from "@/test/render-app.tsx";
import { RecipeForm } from "./recipe-form.tsx";

beforeEach(() => {
    vi.stubGlobal(
        "ResizeObserver",
        class {
            observe() {}
            unobserve() {}
            disconnect() {}
        },
    );
    Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

/**
 * Answer the tag endpoints: listing returns `tags`, creating returns `createdUuid`
 *
 * @param tags the tags that exist
 * @param createdUuid uuid of a newly created tag
 * @returns the stubbed fetch
 */
function stubTagsApi(tags: Array<SimpleTag>, createdUuid: string) {
    const fetch = vi.fn(async (_url: string, init?: RequestInit) =>
        Response.json(init?.method === "POST" ? { uuid: createdUuid } : { list: tags }),
    );
    vi.stubGlobal("fetch", fetch);
    return fetch;
}

/** Go one step further through the form's stepper */
async function next() {
    fireEvent.click(await screen.findByRole("button", { name: "Next" }));
}

describe("RecipeForm", () => {
    it("walks through general information, ingredients and instructions one step at a time", async () => {
        renderApp(<RecipeForm navigate={() => {}} />);

        expect(await screen.findByRole("textbox", { name: "Name" })).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Add Ingredient" })).toBeNull();

        await next();
        expect(screen.queryByRole("textbox", { name: "Name" })).toBeNull();
        expect(screen.getByRole("button", { name: "Add Ingredient" })).toBeTruthy();

        await next();
        expect(screen.getByRole("button", { name: "Add Step" })).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Next" })).toBeNull();

        fireEvent.click(screen.getByRole("button", { name: "Back" }));
        expect(screen.getByRole("button", { name: "Add Ingredient" })).toBeTruthy();
    });

    it("can save from every step", async () => {
        renderApp(<RecipeForm navigate={() => {}} />);

        expect(await screen.findByRole("button", { name: "Create Recipe" })).toBeTruthy();
        await next();
        expect(screen.getByRole("button", { name: "Create Recipe" })).toBeTruthy();
        await next();
        expect(screen.getByRole("button", { name: "Create Recipe" })).toBeTruthy();
    });

    it("focuses the name of a newly added recipe ingredient", async () => {
        renderApp(<RecipeForm navigate={() => {}} />);

        await next();
        fireEvent.click(screen.getByRole("button", { name: "Add Ingredient" }));

        const names = screen.getAllByPlaceholderText("Ingredient Name");
        expect(names).toHaveLength(2);
        expect(document.activeElement).toBe(names[1]);
    });

    it("focuses a newly added step", async () => {
        renderApp(<RecipeForm navigate={() => {}} />);

        await next();
        await next();
        fireEvent.click(screen.getByRole("button", { name: "Add Step" }));

        const steps = screen.getAllByRole("textbox", { name: "Step" });
        expect(steps).toHaveLength(2);
        expect(document.activeElement).toBe(steps[1]);
    });

    it("asks for amounts with the decimal keyboard", async () => {
        renderApp(<RecipeForm navigate={() => {}} />);

        await next();

        expect(screen.getByRole("spinbutton", { name: "Amount" }).getAttribute("inputmode")).toBe("decimal");
    });

    it("returns to the first step with a mistake when saving fails validation", async () => {
        renderApp(<RecipeForm navigate={() => {}} />);

        await next();
        await next();
        fireEvent.click(screen.getByRole("button", { name: "Create Recipe" }));

        expect(await screen.findByText("A name is required for the recipe")).toBeTruthy();
        expect(screen.getByRole("textbox", { name: "Name" })).toBeTruthy();
    });

    it("creates a tag that does not exist yet and selects it", async () => {
        const fetch = stubTagsApi([{ uuid: "tag-vegan", name: "Vegan", color: "Green" }], "tag-spicy");
        renderApp(<RecipeForm navigate={() => {}} />);

        fireEvent.click(await screen.findByRole("button", { name: "Add Tags" }));
        fireEvent.change(await screen.findByPlaceholderText("Select Tags"), { target: { value: "Spicy" } });
        fireEvent.click(await screen.findByRole("option", { name: 'Create tag "Spicy"' }));
        fireEvent.click(await screen.findByRole("button", { name: "Red" }));

        await waitFor(() =>
            expect(fetch).toHaveBeenCalledWith(
                "/api/frontend/v1/tags",
                expect.objectContaining({ method: "POST", body: JSON.stringify({ name: "Spicy", color: "Red" }) }),
            ),
        );
        expect(await screen.findByRole("button", { name: "Remove tag Spicy" })).toBeTruthy();
    });

    it("offers to create a tag only for a name that does not exist", async () => {
        stubTagsApi([{ uuid: "tag-vegan", name: "Vegan", color: "Green" }], "unused");
        renderApp(<RecipeForm navigate={() => {}} />);

        fireEvent.click(await screen.findByRole("button", { name: "Add Tags" }));
        fireEvent.change(await screen.findByPlaceholderText("Select Tags"), { target: { value: "vegan" } });

        expect(await screen.findByRole("option", { name: "Vegan" })).toBeTruthy();
        expect(screen.queryByRole("option", { name: /Create tag/ })).toBeNull();
    });
});
