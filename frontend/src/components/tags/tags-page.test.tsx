// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import {
    getGetAllRecipesQueryKey,
    getGetAllTagsQueryKey,
    type SimpleRecipeWithTags,
    type SimpleTag,
    TagColors,
} from "@/api/generated/endpoints.ts";
import { renderApp } from "@/test/render-app.tsx";
import { TagsPage } from "./tags-page.tsx";

beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

const VEGGIE: SimpleTag = { uuid: "tag-veggie", name: "Vegetarian", color: TagColors.Green };
const QUICK: SimpleTag = { uuid: "tag-quick", name: "Quick", color: TagColors.Orange };
const UNUSED: SimpleTag = { uuid: "tag-unused", name: "Festive", color: TagColors.Red };

/** A recipe carrying `tags` */
function recipe(name: string, tags: Array<SimpleTag>): SimpleRecipeWithTags {
    return { uuid: `recipe-${name}`, name, description: "", ingredients: [], tags } as SimpleRecipeWithTags;
}

/** Render the tags page with the given tags and recipes already loaded */
function renderTagsPage(tags: Array<SimpleTag>, recipes: Array<SimpleRecipeWithTags>) {
    const app = renderApp(<TagsPage />, "/app/tags");
    app.queryClient.setQueryData(getGetAllTagsQueryKey(), { list: tags });
    app.queryClient.setQueryData(getGetAllRecipesQueryKey(), { list: recipes });
    return app;
}

/**
 * Answer the API: listing tags returns `tags`, listing recipes returns none, every write returns `body`
 *
 * @param tags the tags that exist
 * @param body what a write answers
 * @returns the stubbed fetch
 */
function stubTagsApi(tags: Array<SimpleTag>, body: unknown) {
    const fetch = vi.fn(async (url: string, init?: RequestInit) =>
        init?.method !== undefined && init.method !== "GET"
            ? Response.json(body)
            : Response.json({ list: url.endsWith("/tags/all") ? tags : [] }),
    );
    vi.stubGlobal("fetch", fetch);
    return fetch;
}

/** The link of the tag row named `name` */
async function tagLink(name: string) {
    return screen.findByRole("link", { name: new RegExp(`^${name}`) });
}

describe("TagsPage", () => {
    it("lists every tag, sorted by name, with how many recipes carry it", async () => {
        renderTagsPage(
            [VEGGIE, QUICK, UNUSED],
            [recipe("Pesto", [VEGGIE, QUICK]), recipe("Ratatouille", [VEGGIE]), recipe("Steak", [QUICK])],
        );

        const list = await screen.findByRole("list", { name: "Tags" });
        const rows = within(list).getAllByRole("link");
        expect(rows.map((row) => row.textContent)).toEqual([
            "Festive0 recipes",
            "Quick2 recipes",
            "Vegetarian2 recipes",
        ]);
    });

    it("says one recipe, not one recipes", async () => {
        renderTagsPage([VEGGIE], [recipe("Pesto", [VEGGIE])]);

        expect((await tagLink("Vegetarian")).textContent).toContain("1 recipe");
        expect((await tagLink("Vegetarian")).textContent).not.toContain("1 recipes");
    });

    it("opens the recipe list filtered by the tapped tag", async () => {
        const { router } = renderTagsPage([VEGGIE, QUICK], []);

        fireEvent.click(await tagLink("Quick"));

        await waitFor(() => expect(router.state.location.pathname).toBe("/app/recipes"));
        expect(router.state.location.search).toEqual({ tags: [QUICK.uuid] });
    });

    it("offers to create the first tag when there is none", async () => {
        renderTagsPage([], []);

        expect(await screen.findByText("No tags yet")).toBeTruthy();
    });

    it("creates a tag inline, without a dialog", async () => {
        const fetch = stubTagsApi([VEGGIE], { uuid: "tag-new" });
        renderTagsPage([VEGGIE], []);

        fireEvent.click(await screen.findByRole("button", { name: "New tag" }));
        fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Spicy" } });
        fireEvent.click(screen.getByRole("radio", { name: "Red" }));
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() =>
            expect(fetch).toHaveBeenCalledWith(
                "/api/frontend/v1/tags",
                expect.objectContaining({ method: "POST", body: JSON.stringify({ name: "Spicy", color: "Red" }) }),
            ),
        );
        await waitFor(() => expect(screen.queryByRole("textbox", { name: "Name" })).toBeNull());
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("tells when a tag with the name already exists", async () => {
        stubTagsApi([VEGGIE], { result: "Err", error: { name_already_exists: true } });
        renderTagsPage([VEGGIE], []);

        fireEvent.click(await screen.findByRole("button", { name: "New tag" }));
        fireEvent.change(screen.getByRole("textbox", { name: "Name" }), { target: { value: "Vegetarian" } });
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("A tag with this name already exists")).toBeTruthy();
        expect(screen.getByRole("textbox", { name: "Name" })).toBeTruthy();
    });

    it("edits a tag inline without opening the recipe list", async () => {
        const fetch = stubTagsApi([VEGGIE], {});
        const { router } = renderTagsPage([VEGGIE], []);

        fireEvent.click(await screen.findByRole("button", { name: "Edit Vegetarian" }));
        const name = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement;
        expect(name.value).toBe("Vegetarian");
        expect((screen.getByRole("radio", { name: "Green" }) as HTMLInputElement).checked).toBe(true);
        fireEvent.change(name, { target: { value: "Veggie" } });
        fireEvent.click(screen.getByRole("radio", { name: "Lime" }));
        fireEvent.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() =>
            expect(fetch).toHaveBeenCalledWith(
                `/api/frontend/v1/tags/${VEGGIE.uuid}`,
                expect.objectContaining({ method: "PUT", body: JSON.stringify({ name: "Veggie", color: "Lime" }) }),
            ),
        );
        expect(router.state.location.pathname).toBe("/app/tags");
    });

    it("deletes a tag only after the inline confirm", async () => {
        const fetch = stubTagsApi([VEGGIE], {});
        renderTagsPage([VEGGIE], []);

        fireEvent.click(await screen.findByRole("button", { name: "Edit Vegetarian" }));
        fireEvent.click(screen.getByRole("button", { name: "Delete" }));
        fireEvent.click(screen.getByRole("button", { name: "Keep" }));
        fireEvent.click(screen.getByRole("button", { name: "Delete" }));
        fireEvent.click(screen.getByRole("button", { name: "Delete for good?" }));

        await waitFor(() =>
            expect(fetch).toHaveBeenCalledWith(
                `/api/frontend/v1/tags/${VEGGIE.uuid}`,
                expect.objectContaining({ method: "DELETE" }),
            ),
        );
        expect(fetch.mock.calls.filter(([, init]) => init?.method === "DELETE")).toHaveLength(1);
        expect(screen.queryByRole("dialog")).toBeNull();
    });
});
