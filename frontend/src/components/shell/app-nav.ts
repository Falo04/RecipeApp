import type { LinkProps } from "@tanstack/react-router";
import {
    BookOpenIcon,
    CalendarDaysIcon,
    CarrotIcon,
    LightbulbIcon,
    type LucideIcon,
    ShoppingCartIcon,
    TagIcon,
} from "lucide-react";

/**
 * One entry of the app's navigation, shown in the sidebar, the tablet rail and the phone menu
 */
export type NavEntry = {
    /** Stable key of the entry */
    id: string;
    /** Key of the entry's label in the general namespace */
    label: string;
    /** Icon next to the label, alone on the tablet rail */
    Icon: LucideIcon;
    /** `main` entries come first, `library` ones below the "Library" heading */
    group: "main" | "library";
    /** Path of the section's landing page; every page below it counts as part of it. Without one the entry is greyed out */
    to?: LinkProps["to"];
};

/**
 * The app's navigation in display order, the single source for the sidebar, the tablet rail and the phone menu
 */
export const APP_NAV: ReadonlyArray<NavEntry> = [
    { id: "recipes", label: "menu.recipes", Icon: BookOpenIcon, group: "main", to: "/app/recipes" },
    { id: "what-to-cook", label: "label.what-to-cook", Icon: LightbulbIcon, group: "main" },
    { id: "meal-plan", label: "label.meal-plan", Icon: CalendarDaysIcon, group: "main" },
    { id: "shopping-list", label: "label.shopping-list", Icon: ShoppingCartIcon, group: "main" },
    { id: "ingredients", label: "label.ingredients", Icon: CarrotIcon, group: "library", to: "/app/ingredients" },
    { id: "tags", label: "menu.tags", Icon: TagIcon, group: "library", to: "/app/tags" },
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
