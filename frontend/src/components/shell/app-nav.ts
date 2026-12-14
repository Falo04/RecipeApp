import { BookText, type LucideIcon, TagIcon } from "lucide-react";
import type { PageLink } from "@/components/shell/page-link.ts";

/**
 * One top-level section of the app, shown as a bottom tab on mobile and a sidebar entry on desktop
 */
export type NavEntry = {
    /** Stable key of the entry */
    id: string;
    /** Key of the entry's label in the general namespace */
    label: string;
    /** Icon shown next to (sidebar) or above (tab bar) the label */
    Icon: LucideIcon;
    /** Path of the section; every page below it counts as part of the section */
    to: string;
    /** Link to the section's landing page */
    link: PageLink;
};

/**
 * The app's top-level sections in display order, the single source for the tab bar and the sidebar
 */
export const APP_NAV: ReadonlyArray<NavEntry> = [
    {
        id: "recipes",
        label: "menu.recipes",
        Icon: BookText,
        to: "/app/recipes",
        link: { to: "/app/recipes", search: { page: 1, search: "" } },
    },
    {
        id: "tags",
        label: "menu.tags",
        Icon: TagIcon,
        to: "/app/tags",
        link: { to: "/app/tags", search: { page: 1, search: "" } },
    },
];

/**
 * Whether the page at `pathname` belongs to the section at `to`
 *
 * @param pathname the current location's path
 * @param to the section's path
 * @returns true on the section's own page and on every page below it
 */
export function isNavActive(pathname: string, to: string): boolean {
    return pathname === to || pathname.startsWith(`${to}/`);
}

/** Paths of the pages that take the whole screen on mobile, without the tab bar: the recipe form */
const FULL_SCREEN_PAGES = [/^\/app\/recipes\/create\/?$/, /^\/app\/recipes\/[^/]+\/update\/?$/];

/**
 * Whether the page at `pathname` takes the whole screen on mobile, so the tab bar gives way to its own bottom bar
 *
 * @param pathname the current location's path
 * @returns true on the pages to create and edit a recipe
 */
export function isFullScreenPage(pathname: string): boolean {
    return FULL_SCREEN_PAGES.some((page) => page.test(pathname));
}
