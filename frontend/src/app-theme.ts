import { startTheme } from "@/theme.ts";

/** The app's theme, following the system while the user's choice is `system` */
export const appTheme = startTheme({
    storage: localStorage,
    darkQuery: window.matchMedia("(prefers-color-scheme: dark)"),
    root: document.documentElement,
});
