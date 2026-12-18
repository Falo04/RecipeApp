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
import { startTheme } from "@/theme.ts";
import { filterRecipes, NO_FILTER } from "@/utils/recipe-filter.ts";
import { RecipeFilters } from "@/components/recipe-filters.tsx";
import { AppShell } from "./app-shell.tsx";
import { usePageHeader } from "./use-page-header.ts";

beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    localStorage.clear();
});

/** The sidebar's main navigation */
async function sidebarNav() {
    return within(await screen.findByRole("complementary")).getByRole("navigation", { name: "Main navigation" });
}

describe("AppShell navigation", () => {
    it("lists Recipes, the greyed-out sections and the Library", async () => {
        renderApp(<AppShell>page</AppShell>, "/app/recipes");

        const entries = within(await sidebarNav()).getAllByRole("listitem");
        expect(entries.map((entry) => entry.textContent)).toEqual([
            "Recipes",
            "What to cook",
            "Meal plan",
            "Shopping list",
            "Ingredients",
            "Tags",
        ]);
    });

    it("links the sections that exist and marks the current one", async () => {
        renderApp(<AppShell>page</AppShell>, "/app/recipes/1234");

        const nav = await sidebarNav();
        const recipes = within(nav).getByRole("link", { name: "Recipes" });
        expect(recipes.getAttribute("href")).toBe("/app/recipes");
        expect(recipes.getAttribute("aria-current")).toBe("page");
        expect(within(nav).getByRole("link", { name: "Tags" }).getAttribute("aria-current")).toBeNull();
    });

    it("greys out the sections that come later, without a link", async () => {
        renderApp(<AppShell>page</AppShell>, "/app/recipes");

        const nav = await sidebarNav();
        for (const name of ["What to cook", "Meal plan", "Shopping list"]) {
            expect(within(nav).queryByRole("link", { name })).toBeNull();
            expect(within(nav).getByText(name).closest("[aria-disabled=true]")).not.toBeNull();
        }
    });
});

const VEGGIE: SimpleTag = { uuid: "tag-veggie", name: "Vegetarian", color: TagColors.Green };
const QUICK: SimpleTag = { uuid: "tag-quick", name: "Quick", color: TagColors.Orange };

/** A recipe carrying `tags` */
function recipe(name: string, tags: Array<SimpleTag>): SimpleRecipeWithTags {
    return { uuid: `recipe-${name}`, name, description: "", ingredients: [], tags } as SimpleRecipeWithTags;
}

/** Render the shell at `path` with these tags and recipes already loaded */
function renderShell(path: string, tags: Array<SimpleTag>, recipes: Array<SimpleRecipeWithTags>) {
    const app = renderApp(<AppShell>page</AppShell>, path);
    app.queryClient.setQueryData(getGetAllTagsQueryKey(), { list: tags });
    app.queryClient.setQueryData(getGetAllRecipesQueryKey(), { list: recipes });
    return app;
}

describe("AppShell tag list", () => {
    it("lists every tag by name with how many recipes carry it", async () => {
        renderShell(
            "/app/recipes",
            [VEGGIE, QUICK],
            [recipe("Pesto", [VEGGIE, QUICK]), recipe("Ratatouille", [VEGGIE])],
        );

        const list = within(await screen.findByRole("complementary")).getByRole("list", { name: "Tags" });
        await waitFor(() =>
            expect(
                within(list)
                    .getAllByRole("link")
                    .map((row) => row.textContent),
            ).toEqual(["Quick1", "Vegetarian2"]),
        );
    });

    it("filters the recipe list by the tag that is clicked", async () => {
        const { router } = renderShell("/app/tags", [VEGGIE], [recipe("Pesto", [VEGGIE])]);

        const list = within(await screen.findByRole("complementary")).getByRole("list", { name: "Tags" });
        fireEvent.click(await within(list).findByRole("link", { name: /^Vegetarian/ }));

        await waitFor(() => expect(router.state.location.pathname).toBe("/app/recipes"));
        expect(router.state.location.search).toEqual({ tags: ["tag-veggie"] });
    });
});

describe("AppShell theme button", () => {
    it("cycles the theme from light to dark to system", async () => {
        localStorage.setItem("theme", "light");
        const root = document.createElement("html");
        const darkQuery = { matches: false, addEventListener: () => {} } as unknown as MediaQueryList;
        renderApp(<AppShell>page</AppShell>, "/app/recipes", startTheme({ storage: localStorage, darkQuery, root }));

        const sidebar = await screen.findByRole("complementary");
        fireEvent.click(within(sidebar).getByRole("button", { name: "Theme: Light" }));
        expect(root.classList.contains("dark")).toBe(true);

        fireEvent.click(within(sidebar).getByRole("button", { name: "Theme: Dark" }));
        expect(localStorage.getItem("theme")).toBe("system");

        fireEvent.click(within(sidebar).getByRole("button", { name: "Theme: System" }));
        expect(localStorage.getItem("theme")).toBe("light");
        expect(root.classList.contains("dark")).toBe(false);
    });
});

/** A page whose breadcrumb is Recipes > Pasta */
function PastaPage() {
    usePageHeader([{ label: "Recipes", link: { to: "/app/recipes", search: {} } }, { label: "Pasta" }]);
    return <p>Pasta page</p>;
}

describe("AppShell page header", () => {
    it("shows the breadcrumb the page sets", async () => {
        renderApp(
            <AppShell>
                <PastaPage />
            </AppShell>,
            "/app/recipes/1234",
        );

        const breadcrumb = await screen.findByRole("navigation", { name: "breadcrumb" });
        await waitFor(() =>
            expect(within(breadcrumb).getByRole("link", { name: "Recipes" }).getAttribute("href")).toBe("/app/recipes"),
        );
        expect(within(breadcrumb).getByText("Pasta").getAttribute("aria-current")).toBe("page");
    });

    it("shows the last breadcrumb entry as the title of the phone's top bar", async () => {
        renderApp(
            <AppShell>
                <PastaPage />
            </AppShell>,
            "/app/recipes/1234",
        );

        const topBar = await screen.findByRole("banner");
        await waitFor(() => expect(within(topBar).getByText("Pasta")).toBeTruthy());
    });

    it("falls back to the current section when the page sets nothing", async () => {
        renderApp(<AppShell>page</AppShell>, "/app/tags");

        const breadcrumb = await screen.findByRole("navigation", { name: "breadcrumb" });
        expect(breadcrumb.textContent).toBe("Tags");
        expect(within(screen.getByRole("banner")).getByText("Tags")).toBeTruthy();
    });

    it("offers a new recipe in the phone's top bar", async () => {
        renderApp(<AppShell>page</AppShell>, "/app/tags");

        const topBar = await screen.findByRole("banner");
        expect(within(topBar).getByRole("link", { name: "New recipe" }).getAttribute("href")).toBe(
            "/app/recipes/create",
        );
    });
});

/** The recipe list's filters, whose search field the shell's search button focuses */
function SearchPage() {
    return (
        <RecipeFilters
            filter={NO_FILTER}
            onChange={() => {}}
            result={filterRecipes([], NO_FILTER)}
            tags={[]}
            ingredients={[]}
        />
    );
}

describe("AppShell search button", () => {
    it("goes to the recipe list and focuses its search field", async () => {
        const { router } = renderApp(
            <AppShell>
                <SearchPage />
            </AppShell>,
            "/app/tags",
        );

        fireEvent.click(await screen.findByRole("link", { name: "Search" }));

        await waitFor(() => expect(router.state.location.pathname).toBe("/app/recipes"));
        await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("Search recipes")));
    });

    it("leaves the search field alone on a plain visit", async () => {
        renderApp(
            <AppShell>
                <SearchPage />
            </AppShell>,
            "/app/recipes",
        );

        await screen.findByLabelText("Search recipes");
        expect(document.activeElement).not.toBe(screen.getByLabelText("Search recipes"));
    });
});
