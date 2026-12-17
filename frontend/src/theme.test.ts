// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { readThemeChoice, resolveTheme, startTheme, themeScriptBeforePaint } from "./theme.ts";

/** A `prefers-color-scheme: dark` query whose answer the test can flip */
function fakeDarkQuery(matches: boolean) {
    const target = new EventTarget();
    const query = Object.assign(target, {
        matches,
        media: "(prefers-color-scheme: dark)",
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
    }) as unknown as MediaQueryList;
    return {
        query,
        osSwitchesTo(dark: boolean) {
            (query as { matches: boolean }).matches = dark;
            target.dispatchEvent(new Event("change"));
        },
    };
}

/** Whether the root shows the dark theme */
function isDark(root: HTMLElement) {
    return root.classList.contains("dark");
}

/** A storage holding the given entries */
function storageWith(entries: Record<string, string> = {}): Storage {
    const map = new Map(Object.entries(entries));
    return {
        get length() {
            return map.size;
        },
        clear: () => map.clear(),
        getItem: (key) => map.get(key) ?? null,
        key: (index) => [...map.keys()][index] ?? null,
        removeItem: (key) => void map.delete(key),
        setItem: (key, value) => void map.set(key, value),
    };
}

describe("readThemeChoice", () => {
    it("defaults to system when nothing is stored", () => {
        expect(readThemeChoice(storageWith())).toBe("system");
    });

    it("returns a stored choice", () => {
        expect(readThemeChoice(storageWith({ theme: "light" }))).toBe("light");
        expect(readThemeChoice(storageWith({ theme: "dark" }))).toBe("dark");
        expect(readThemeChoice(storageWith({ theme: "system" }))).toBe("system");
    });

    it("falls back to system for an unknown value", () => {
        expect(readThemeChoice(storageWith({ theme: "purple" }))).toBe("system");
    });
});

describe("resolveTheme", () => {
    it("uses the stored choice when it is light or dark", () => {
        expect(resolveTheme("light", true)).toBe("light");
        expect(resolveTheme("dark", false)).toBe("dark");
    });

    it("follows the system preference when the choice is system", () => {
        expect(resolveTheme("system", true)).toBe("dark");
        expect(resolveTheme("system", false)).toBe("light");
    });
});

describe("themeScriptBeforePaint", () => {
    /** Run the inline script the way index.html does, with the OS preferring dark or not */
    function runInlineScript(prefersDark: boolean) {
        window.matchMedia = () => fakeDarkQuery(prefersDark).query;
        document.documentElement.className = "";
        new Function(themeScriptBeforePaint())();
        return document.documentElement;
    }

    it("shows the system theme when nothing is stored", () => {
        localStorage.clear();
        expect(isDark(runInlineScript(true))).toBe(true);
        expect(isDark(runInlineScript(false))).toBe(false);
    });

    it("shows a stored fixed theme regardless of the system", () => {
        localStorage.setItem("theme", "dark");
        expect(isDark(runInlineScript(false))).toBe(true);
        localStorage.setItem("theme", "light");
        expect(isDark(runInlineScript(true))).toBe(false);
    });
});

describe("startTheme", () => {
    it("applies the stored choice right away", () => {
        const root = document.createElement("html");
        startTheme({ storage: storageWith({ theme: "dark" }), darkQuery: fakeDarkQuery(false).query, root });
        expect(isDark(root)).toBe(true);
    });

    it("defaults to the system theme and follows it live", () => {
        const root = document.createElement("html");
        const os = fakeDarkQuery(true);
        startTheme({ storage: storageWith(), darkQuery: os.query, root });
        expect(isDark(root)).toBe(true);

        os.osSwitchesTo(false);
        expect(isDark(root)).toBe(false);

        os.osSwitchesTo(true);
        expect(isDark(root)).toBe(true);
    });

    it("ignores system changes while a fixed theme is chosen", () => {
        const root = document.createElement("html");
        const os = fakeDarkQuery(false);
        startTheme({ storage: storageWith({ theme: "light" }), darkQuery: os.query, root });

        os.osSwitchesTo(true);
        expect(isDark(root)).toBe(false);
    });

    it("stores and applies a new choice", () => {
        const root = document.createElement("html");
        const storage = storageWith({ theme: "dark" });
        const os = fakeDarkQuery(false);
        const theme = startTheme({ storage, darkQuery: os.query, root });

        theme.setChoice("system");
        expect(isDark(root)).toBe(false);
        expect(theme.choice()).toBe("system");
        expect(readThemeChoice(storage)).toBe("system");

        os.osSwitchesTo(true);
        expect(isDark(root)).toBe(true);

        theme.setChoice("light");
        expect(isDark(root)).toBe(false);
        expect(readThemeChoice(storage)).toBe("light");
    });

    it("tells every subscriber about a new choice until it unsubscribes", () => {
        const theme = startTheme({
            storage: storageWith(),
            darkQuery: fakeDarkQuery(false).query,
            root: document.createElement("html"),
        });
        const seen: Array<string> = [];
        const unsubscribe = theme.subscribe(() => seen.push(theme.choice()));

        theme.setChoice("dark");
        unsubscribe();
        theme.setChoice("light");

        expect(seen).toEqual(["dark"]);
    });

    it("tells native controls which colour scheme is shown", () => {
        const root = document.createElement("html");
        startTheme({ storage: storageWith({ theme: "dark" }), darkQuery: fakeDarkQuery(false).query, root });
        expect(root.style.colorScheme).toBe("dark");
    });
});
