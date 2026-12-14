// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import HeadingLayout from "./heading-layout.tsx";
import { renderApp } from "@/test/render-app.tsx";

afterEach(cleanup);

describe("HeadingLayout on a top-level page", () => {
    it("shows the title as the page heading and the account avatar", async () => {
        renderApp(<HeadingLayout heading={"Recipes"} />);

        expect(await screen.findByRole("heading", { level: 1, name: "Recipes" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "Account menu" }).textContent).toContain("AL");
    });

    it("has no back link", async () => {
        renderApp(<HeadingLayout heading={"Recipes"} />);

        await screen.findByRole("heading", { level: 1, name: "Recipes" });
        expect(screen.queryByRole("link", { name: "Back" })).toBeNull();
    });
});

describe("HeadingLayout on a sub-page", () => {
    it("links back to the given page", async () => {
        renderApp(<HeadingLayout heading={"Pasta"} back={{ to: "/app/recipes", search: { page: 1, search: "" } }} />);

        const back = await screen.findByRole("link", { name: "Back" });
        expect(back.getAttribute("href")).toBe("/app/recipes?page=1&search=");
    });

    it("shows the title and the actions next to it", async () => {
        renderApp(
            <HeadingLayout
                heading={"Pasta"}
                back={{ to: "/app/recipes", search: { page: 1, search: "" } }}
                headingChildren={<button>More</button>}
            />,
        );

        await screen.findByRole("link", { name: "Back" });
        expect(screen.getAllByText("Pasta").length).toBeGreaterThan(0);
        expect(screen.getAllByRole("button", { name: "More" }).length).toBeGreaterThan(0);
    });

    it("leaves the avatar to the top-level pages", async () => {
        renderApp(<HeadingLayout heading={"Pasta"} back={{ to: "/app/recipes", search: { page: 1, search: "" } }} />);

        await screen.findByRole("link", { name: "Back" });
        expect(screen.queryByRole("button", { name: "Account menu" })).toBeNull();
    });
});
