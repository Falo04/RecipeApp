// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { renderApp } from "@/test/render-app.tsx";
import { Login } from "./login.tsx";

afterEach(cleanup);

describe("Login", () => {
    it("signs in through single sign-on", async () => {
        renderApp(<Login />, "/login");

        const sso = await screen.findByRole("link", { name: "Continue with single sign-on" });
        expect(sso.getAttribute("href")).toBe("/api/frontend/v1/oidc/begin-login");
    });

    it("greys out the username and password form", async () => {
        renderApp(<Login />, "/login");

        await screen.findByRole("heading", { name: "Sign in to Taverna" });
        for (const field of [screen.getByPlaceholderText("Username"), screen.getByPlaceholderText("Password")]) {
            expect(field.getAttribute("aria-disabled")).toBe("true");
            expect((field as HTMLInputElement).readOnly).toBe(true);
        }
        expect(screen.getByRole("button", { name: "Sign in" }).getAttribute("aria-disabled")).toBe("true");
    });

    it("shows no app shell", async () => {
        renderApp(<Login />, "/login");

        await screen.findByRole("heading", { name: "Sign in to Taverna" });
        expect(screen.queryByRole("navigation")).toBeNull();
    });
});
