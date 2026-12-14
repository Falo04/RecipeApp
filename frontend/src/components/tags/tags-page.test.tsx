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

    it("edits a tag from its actions without opening the recipe list", async () => {
        const { router } = renderTagsPage([VEGGIE], []);

        fireEvent.click(await screen.findByRole("button", { name: "Actions for Vegetarian" }));
        fireEvent.click(await screen.findByRole("menuitem", { name: "Edit Tag" }));

        const dialog = await screen.findByRole("dialog");
        expect((within(dialog).getByLabelText("Name") as HTMLInputElement).value).toBe("Vegetarian");
        expect(router.state.location.pathname).toBe("/app/tags");
    });
});
