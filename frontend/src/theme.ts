/** What the user picked under Appearance */
export type ThemeChoice = "light" | "dark" | "system";

/** The theme actually shown */
export type Theme = "light" | "dark";

/** The storage key holding the {@link ThemeChoice} */
export const THEME_STORAGE_KEY = "theme";

/**
 * Read the user's choice, `system` when none (or an unknown one) is stored
 *
 * @param storage where the choice is kept
 */
export function readThemeChoice(storage: Storage): ThemeChoice {
    const stored = storage.getItem(THEME_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
}

/**
 * Turn the user's choice into the theme to show
 *
 * @param choice the stored choice
 * @param prefersDark whether the operating system asks for a dark theme
 */
export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): Theme {
    if (choice === "system") return prefersDark ? "dark" : "light";
    return choice;
}

/**
 * Set the `.dark` class once, from the stored choice and the system preference
 *
 * Runs as an inline script in `<head>` (see {@link themeScriptBeforePaint}), so it must not use anything outside
 * its own body. It mirrors {@link readThemeChoice} and {@link resolveTheme}; {@link startTheme} takes over once
 * the app has loaded.
 */
function applyThemeBeforePaint() {
    const stored = localStorage.getItem("theme");
    const dark = stored === "dark" || (stored !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

/** The source of an inline script that shows the right theme before the first paint, so it never flashes */
export function themeScriptBeforePaint(): string {
    return `(${applyThemeBeforePaint.toString()})();`;
}

/** What {@link startTheme} works with; the browser's own objects in the app */
export type ThemeEnvironment = {
    /** Where the choice is kept */
    storage: Storage;
    /** The `(prefers-color-scheme: dark)` media query */
    darkQuery: MediaQueryList;
    /** The element carrying the `.dark` class */
    root: HTMLElement;
};

/** The running theme, returned by {@link startTheme} */
export type ThemeController = {
    /** The user's current choice */
    choice: () => ThemeChoice;
    /** Store a new choice and show it immediately */
    setChoice: (choice: ThemeChoice) => void;
    /** Call `listener` after every new choice, until the returned function is called; fits `useSyncExternalStore` */
    subscribe: (listener: () => void) => () => void;
};

/**
 * Show the stored theme and keep following the system while the choice is `system`
 *
 * @param env the storage, media query and root element to use
 */
export function startTheme(env: ThemeEnvironment): ThemeController {
    const { storage, darkQuery, root } = env;
    let choice = readThemeChoice(storage);
    const listeners = new Set<() => void>();

    const apply = () => {
        const theme = resolveTheme(choice, darkQuery.matches);
        root.classList.toggle("dark", theme === "dark");
        root.style.colorScheme = theme;
    };

    darkQuery.addEventListener("change", apply);
    apply();

    return {
        choice: () => choice,
        setChoice: (next) => {
            choice = next;
            storage.setItem(THEME_STORAGE_KEY, next);
            apply();
            listeners.forEach((listener) => listener());
        },
        subscribe: (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
}
