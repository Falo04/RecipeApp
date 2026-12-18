// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { getGetMeQueryKey } from "@/api/generated/endpoints.ts";
import { renderApp, TEST_ACCOUNT } from "@/test/render-app.tsx";
import { startTheme } from "@/theme.ts";
import { AccountPage } from "./account-page.tsx";

afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
});

/** A theme running on a fresh root element, with the system asking for a light theme */
function lightSystemTheme() {
    const root = document.createElement("html");
    const darkQuery = { matches: false, addEventListener: () => {} } as unknown as MediaQueryList;
    return { root, theme: startTheme({ storage: localStorage, darkQuery, root }) };
}

describe("AccountPage", () => {
    it("shows the logged-in user's name and email", async () => {
        renderApp(<AccountPage />, "/app/account", lightSystemTheme().theme);

        expect(await screen.findByText(TEST_ACCOUNT.name)).toBeTruthy();
        expect(screen.getByText(TEST_ACCOUNT.email)).toBeTruthy();
    });

    it("switches the theme as soon as an appearance is picked", async () => {
        const { root, theme } = lightSystemTheme();
        renderApp(<AccountPage />, "/app/account", theme);

        expect((await screen.findByRole("radio", { name: "System" })).getAttribute("aria-checked")).toBe("true");

        fireEvent.click(screen.getByRole("radio", { name: "Dark" }));

        expect(root.classList.contains("dark")).toBe(true);
        expect(localStorage.getItem("theme")).toBe("dark");
        expect(screen.getByRole("radio", { name: "Dark" }).getAttribute("aria-checked")).toBe("true");
    });

    it("switches the language as soon as one is picked", async () => {
        const { i18n } = renderApp(<AccountPage />, "/app/account", lightSystemTheme().theme);

        fireEvent.click(await screen.findByRole("radio", { name: "Deutsch" }));

        expect(i18n.language).toBe("de");
    });

    it("has nothing to save", async () => {
        renderApp(<AccountPage />, "/app/account", lightSystemTheme().theme);

        await screen.findByText(TEST_ACCOUNT.name);
        expect(screen.queryByRole("button", { name: /save|update/i })).toBeNull();
    });

    it("links to the library pages", async () => {
        renderApp(<AccountPage />, "/app/account", lightSystemTheme().theme);

        expect((await screen.findByRole("link", { name: "Tags" })).getAttribute("href")).toBe("/app/tags");
    });

    it("shows single sign-on as connected", async () => {
        renderApp(<AccountPage />, "/app/account", lightSystemTheme().theme);

        expect(await screen.findByText("Single sign-on")).toBeTruthy();
        expect(screen.getByText("Connected")).toBeTruthy();
    });

    it("greys out editing the profile, the password and the text size", async () => {
        renderApp(<AccountPage />, "/app/account", lightSystemTheme().theme);

        for (const name of ["Edit", /Password/, /Text size/]) {
            expect((await screen.findByRole("button", { name })).getAttribute("aria-disabled")).toBe("true");
        }
        fireEvent.click(screen.getByRole("button", { name: /Password/ }));
        expect(screen.queryByRole("textbox")).toBeNull();
    });

    it("signs out, forgets every cached query and leaves the app", async () => {
        const fetch = vi.fn(async () => new Response("", { status: 200 }));
        vi.stubGlobal("fetch", fetch);
        const { router, queryClient } = renderApp(<AccountPage />, "/app/account", lightSystemTheme().theme);

        fireEvent.click(await screen.findByRole("button", { name: "Sign out" }));

        await waitFor(() => expect(router.state.location.pathname).toBe("/"));
        expect(fetch).toHaveBeenCalledWith("/api/frontend/v1/oidc/logout", expect.objectContaining({ method: "POST" }));
        expect(queryClient.getQueryData(getGetMeQueryKey())).toBeUndefined();
    });
});
