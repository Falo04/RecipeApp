// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import HeadingLayout from "./heading-layout.tsx";
import { AppShell } from "@/components/shell/app-shell.tsx";
import { renderApp } from "@/test/render-app.tsx";

beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

describe("HeadingLayout on a top-level page", () => {
    it("shows the title as the page heading", async () => {
        renderApp(<HeadingLayout heading={"Recipes"} />);

        expect(await screen.findByRole("heading", { level: 1, name: "Recipes" })).toBeTruthy();
    });

    it("has no back link", async () => {
        renderApp(<HeadingLayout heading={"Recipes"} />);

        await screen.findByRole("heading", { level: 1, name: "Recipes" });
        expect(screen.queryByRole("link", { name: "Back" })).toBeNull();
    });
});

describe("HeadingLayout on a sub-page", () => {
    it("links back to the given page", async () => {
        renderApp(<HeadingLayout heading={"Pasta"} back={{ to: "/app/recipes", search: {} }} />);

        const back = await screen.findByRole("link", { name: "Back" });
        expect(back.getAttribute("href")).toBe("/app/recipes");
    });

    it("shows the title and the actions next to it", async () => {
        renderApp(
            <HeadingLayout
                heading={"Pasta"}
                back={{ to: "/app/recipes", search: {} }}
                headingChildren={<button>More</button>}
            />,
        );

        expect(await screen.findByRole("heading", { level: 1, name: "Pasta" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "More" })).toBeTruthy();
    });
});

describe("HeadingLayout in the app shell", () => {
    it("hands its breadcrumbs to the shell's header row", async () => {
        renderApp(
            <AppShell>
                <HeadingLayout
                    heading={"Pasta"}
                    breadcrumbs={[{ label: "Recipes", link: { to: "/app/recipes", search: {} } }, { label: "Pasta" }]}
                />
            </AppShell>,
            "/app/recipes/1234",
        );

        const breadcrumb = await screen.findByRole("navigation", { name: "breadcrumb" });
        await waitFor(() => expect(within(breadcrumb).getByText("Pasta")).toBeTruthy());
    });
});
