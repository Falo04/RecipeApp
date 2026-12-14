import { describe, expect, it } from "vitest";
import { APP_NAV, isNavActive } from "./app-nav.ts";

describe("APP_NAV", () => {
    it("lists Recipes then Tags", () => {
        expect(APP_NAV.map((entry) => entry.to)).toEqual(["/app/recipes", "/app/tags"]);
    });
});

describe("isNavActive", () => {
    it("is active on the entry's own page", () => {
        expect(isNavActive("/app/recipes", "/app/recipes")).toBe(true);
        expect(isNavActive("/app/recipes/", "/app/recipes")).toBe(true);
    });

    it("stays active on the entry's sub-pages", () => {
        expect(isNavActive("/app/recipes/create", "/app/recipes")).toBe(true);
        expect(isNavActive("/app/tags/1234/", "/app/tags")).toBe(true);
    });

    it("is not active on other sections", () => {
        expect(isNavActive("/app/tags", "/app/recipes")).toBe(false);
        expect(isNavActive("/app/settings", "/app/recipes")).toBe(false);
    });

    it("does not match a section whose name only starts the same", () => {
        expect(isNavActive("/app/recipes-archive", "/app/recipes")).toBe(false);
    });
});
