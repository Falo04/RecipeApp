// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { FullRecipe, SimpleTag } from "@/api/generated/endpoints.ts";
import { renderApp } from "@/test/render-app.tsx";
import { RecipeForm } from "./recipe-form.tsx";

const PASTA: FullRecipe = {
    uuid: "recipe-pasta",
    name: "Pasta",
    description: "Quick dinner",
    ingredients: [{ uuid: "ing-1", name: "Spaghetti", amount: 200, unit: "Gram" }],
    steps: [{ uuid: "step-1", index: 0, step: "Boil water" }],
    tags: [],
    user: { uuid: "user-1", name: "Ada Lovelace", email: "ada@example.org" },
};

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
 * Answer every endpoint: listing returns `tags`, a POST or PUT returns `written`
 *
 * @param tags the tags that exist
 * @param written the body of a create or update
 * @returns the stubbed fetch
 */
function stubApi(tags: Array<SimpleTag>, written: unknown = { uuid: "created" }) {
    const fetch = vi.fn(async (_url: string, init?: RequestInit) =>
        Response.json(init?.method === "POST" || init?.method === "PUT" ? written : { list: tags }),
    );
    vi.stubGlobal("fetch", fetch);
    return fetch;
}

/** Fill in the fields a new recipe needs */
async function fillValidRecipe() {
    fireEvent.change(await screen.findByRole("textbox", { name: "Name" }), { target: { value: "Pasta" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Description" }), { target: { value: "Quick dinner" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Ingredient Name" }), { target: { value: "Salt" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Amount" }), { target: { value: "1" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Step" }), { target: { value: "Cook" } });
}

describe("RecipeForm", () => {
    it("shows general information, ingredients and steps on one page", async () => {
        stubApi([]);
        renderApp(<RecipeForm navigate={() => {}} />);

        expect(await screen.findByRole("textbox", { name: "Name" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Add Ingredient" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Add Step" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
        expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    });

    it("focuses the name of a newly added recipe ingredient", async () => {
        stubApi([]);
        renderApp(<RecipeForm navigate={() => {}} />);

        fireEvent.click(await screen.findByRole("button", { name: "Add Ingredient" }));

        const names = screen.getAllByRole("textbox", { name: "Ingredient Name" });
        expect(names).toHaveLength(2);
        expect(document.activeElement).toBe(names[1]);
    });

    it("removes an ingredient row", async () => {
        stubApi([]);
        renderApp(<RecipeForm navigate={() => {}} />);

        fireEvent.click(await screen.findByRole("button", { name: "Add Ingredient" }));
        fireEvent.click(screen.getAllByRole("button", { name: "Remove ingredient" })[0]);

        expect(screen.getAllByRole("textbox", { name: "Ingredient Name" })).toHaveLength(1);
    });

    it("focuses a newly added step and removes one", async () => {
        stubApi([]);
        renderApp(<RecipeForm navigate={() => {}} />);

        fireEvent.click(await screen.findByRole("button", { name: "Add Step" }));

        const steps = screen.getAllByRole("textbox", { name: "Step" });
        expect(steps).toHaveLength(2);
        expect(document.activeElement).toBe(steps[1]);

        fireEvent.click(screen.getAllByRole("button", { name: "Remove step" })[1]);
        expect(screen.getAllByRole("textbox", { name: "Step" })).toHaveLength(1);
    });

    it("takes amounts as whole numbers with the numeric keyboard", async () => {
        stubApi([]);
        renderApp(<RecipeForm navigate={() => {}} />);

        const amount = (await screen.findByRole("textbox", { name: "Amount" })) as HTMLInputElement;
        expect(amount.getAttribute("inputmode")).toBe("numeric");

        fireEvent.change(amount, { target: { value: "2.5" } });
        expect(amount.value).toBe("2");
    });

    it("offers the eight units of the backend", async () => {
        stubApi([]);
        renderApp(<RecipeForm navigate={() => {}} />);

        const unit = await screen.findByRole("combobox", { name: "Unit" });
        expect(Array.from((unit as HTMLSelectElement).options).map((option) => option.value)).toEqual([
            "Cup",
            "Gram",
            "Kilogram",
            "Liter",
            "Milliliter",
            "Tablespoon",
            "Teaspoon",
            "Piece",
        ]);
    });

    it("shows what is missing when saving fails validation", async () => {
        const fetch = stubApi([]);
        renderApp(<RecipeForm navigate={() => {}} />);

        fireEvent.click(await screen.findByRole("button", { name: "Save" }));

        expect(await screen.findByText("A name is required for the recipe")).toBeTruthy();
        expect(fetch).not.toHaveBeenCalledWith("/api/frontend/v1/recipes", expect.objectContaining({ method: "POST" }));
    });

    it("creates a recipe and goes to it", async () => {
        const fetch = stubApi([], { uuid: "recipe-new" });
        const navigate = vi.fn();
        renderApp(<RecipeForm navigate={navigate} />);

        await fillValidRecipe();
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() => expect(navigate).toHaveBeenCalledWith("recipe-new"));
        const [, init] = fetch.mock.calls.find(([, init]) => init?.method === "POST")!;
        expect(JSON.parse(init!.body as string)).toMatchObject({
            name: "Pasta",
            description: "Quick dinner",
            ingredients: [{ name: "Salt", amount: 1, unit: "Gram" }],
            steps: [{ index: 0, step: "Cook" }],
            tags: [],
        });
    });

    it("tells that a recipe with the name exists already", async () => {
        stubApi([], { result: "Err", error: { name_already_exists: true } });
        const navigate = vi.fn();
        renderApp(<RecipeForm navigate={navigate} />);

        await fillValidRecipe();
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("A recipe with this name already exists")).toBeTruthy();
        expect(navigate).not.toHaveBeenCalled();
    });

    it("updates an existing recipe", async () => {
        const fetch = stubApi([], {});
        const navigate = vi.fn();
        renderApp(<RecipeForm formData={PASTA} navigate={navigate} />);

        const name = await screen.findByRole("textbox", { name: "Name" });
        expect((name as HTMLInputElement).value).toBe("Pasta");
        fireEvent.change(name, { target: { value: "Pasta al limone" } });
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() => expect(navigate).toHaveBeenCalledWith("recipe-pasta"));
        const [url, init] = fetch.mock.calls.find(([, init]) => init?.method === "PUT")!;
        expect(url).toBe("/api/frontend/v1/recipes/recipe-pasta");
        expect(JSON.parse(init!.body as string)).toMatchObject({ name: "Pasta al limone" });
    });

    it("selects and deselects existing tags", async () => {
        stubApi([{ uuid: "tag-vegan", name: "Vegan", color: "Green" }]);
        renderApp(<RecipeForm navigate={() => {}} />);

        const vegan = await screen.findByRole("button", { name: "Vegan" });
        expect(vegan.getAttribute("aria-pressed")).toBe("false");
        fireEvent.click(vegan);
        expect(vegan.getAttribute("aria-pressed")).toBe("true");
        fireEvent.click(vegan);
        expect(vegan.getAttribute("aria-pressed")).toBe("false");
    });

    it("creates a tag inline and selects it", async () => {
        const fetch = stubApi([{ uuid: "tag-vegan", name: "Vegan", color: "Green" }], { uuid: "tag-spicy" });
        renderApp(<RecipeForm navigate={() => {}} />);

        fireEvent.click(await screen.findByRole("button", { name: "New tag" }));
        fireEvent.change(screen.getByRole("textbox", { name: "Tag name" }), { target: { value: "Spicy" } });
        fireEvent.click(screen.getByRole("radio", { name: "Red" }));
        fireEvent.click(screen.getByRole("button", { name: "Create tag" }));

        await waitFor(() =>
            expect(fetch).toHaveBeenCalledWith(
                "/api/frontend/v1/tags",
                expect.objectContaining({ method: "POST", body: JSON.stringify({ name: "Spicy", color: "Red" }) }),
            ),
        );
        expect((await screen.findByRole("button", { name: "Spicy" })).getAttribute("aria-pressed")).toBe("true");
        expect(screen.queryByRole("textbox", { name: "Tag name" })).toBeNull();
    });

    it("does not create a tag whose name exists already", async () => {
        stubApi([{ uuid: "tag-vegan", name: "Vegan", color: "Green" }]);
        renderApp(<RecipeForm navigate={() => {}} />);

        await screen.findByRole("button", { name: "Vegan" });
        fireEvent.click(screen.getByRole("button", { name: "New tag" }));
        fireEvent.change(screen.getByRole("textbox", { name: "Tag name" }), { target: { value: "vegan" } });

        expect(screen.getByText("A tag with this name already exists")).toBeTruthy();
        expect(screen.getByRole("button", { name: "Create tag" })).toHaveProperty("disabled", true);
    });

    it("greys out importing, the photo, times, servings and difficulty", async () => {
        stubApi([]);
        renderApp(<RecipeForm navigate={() => {}} />);

        await screen.findByRole("textbox", { name: "Name" });
        for (const name of ["Import from link", "Add a photo", "Prep min", "Cook min", "Servings", "Easy"]) {
            expect(screen.getByText(name).closest("[aria-disabled=true]"), name).toBeTruthy();
        }
    });
});
