// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { renderApp, TEST_ACCOUNT } from "@/test/render-app.tsx";
import { startTheme } from "@/theme.ts";
import { AccountPage } from "./account-page.tsx";

afterEach(() => {
    cleanup();
    localStorage.clear();
});

/** A theme running on a fresh root element, with the system asking for a light theme */
function lightSystemTheme() {
    const root = document.createElement("html");
    const darkQuery = { matches: false, addEventListener: () => {} } as unknown as MediaQueryList;
    return { root, theme: startTheme({ storage: localStorage, darkQuery, root }) };
}

describe("AccountPage", () => {
    it("shows the logged-in user's name and email", async () => {
        renderApp(<AccountPage theme={lightSystemTheme().theme} />, "/app/account");

        expect(await screen.findByText(TEST_ACCOUNT.name)).toBeTruthy();
        expect(screen.getByText(TEST_ACCOUNT.email)).toBeTruthy();
    });

    it("switches the theme as soon as an appearance is picked", async () => {
        const { root, theme } = lightSystemTheme();
        renderApp(<AccountPage theme={theme} />, "/app/account");

        expect((await screen.findByRole("radio", { name: "System" })).getAttribute("aria-checked")).toBe("true");

        fireEvent.click(screen.getByRole("radio", { name: "Dark" }));

        expect(root.classList.contains("dark")).toBe(true);
        expect(localStorage.getItem("theme")).toBe("dark");
        expect(screen.getByRole("radio", { name: "Dark" }).getAttribute("aria-checked")).toBe("true");
    });

    it("switches the language as soon as one is picked", async () => {
        const { i18n } = renderApp(<AccountPage theme={lightSystemTheme().theme} />, "/app/account");

        fireEvent.click(await screen.findByRole("radio", { name: "Deutsch" }));

        expect(i18n.language).toBe("de");
    });

    it("has nothing to save", async () => {
        renderApp(<AccountPage theme={lightSystemTheme().theme} />, "/app/account");

        await screen.findByText(TEST_ACCOUNT.name);
        expect(screen.queryByRole("button", { name: /save|update/i })).toBeNull();
    });
});
