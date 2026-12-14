// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { getGetMeQueryKey } from "@/api/generated/endpoints.ts";
import { renderApp, TEST_ACCOUNT } from "@/test/render-app.tsx";
import { UserMenu } from "./user-menu.tsx";

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

/** Open the account menu through its avatar */
async function openMenu() {
    fireEvent.click(await screen.findByRole("button", { name: "Account menu" }));
    return screen.findByRole("menu");
}

describe("UserMenu", () => {
    it("shows who is logged in", async () => {
        renderApp(<UserMenu variant={"avatar"} />);

        const menu = await openMenu();
        expect(menu.textContent).toContain(TEST_ACCOUNT.name);
        expect(menu.textContent).toContain(TEST_ACCOUNT.email);
    });

    it("links to the account page", async () => {
        renderApp(<UserMenu variant={"avatar"} />);

        await openMenu();
        expect(screen.getByRole("menuitem", { name: "Account" }).getAttribute("href")).toBe("/app/settings");
    });

    it("logs out, forgets every cached query and leaves the app", async () => {
        const fetch = vi.fn(async () => new Response("", { status: 200 }));
        vi.stubGlobal("fetch", fetch);
        const { router, queryClient } = renderApp(<UserMenu variant={"avatar"} />, "/app/recipes");

        await openMenu();
        fireEvent.click(screen.getByRole("menuitem", { name: "Log out" }));

        await waitFor(() => expect(router.state.location.pathname).toBe("/"));
        expect(fetch).toHaveBeenCalledWith("/api/frontend/v1/oidc/logout", expect.objectContaining({ method: "POST" }));
        expect(queryClient.getQueryData(getGetMeQueryKey())).toBeUndefined();
    });
});
