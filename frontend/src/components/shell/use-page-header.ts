import { createContext, useContext, useEffect } from "react";
import type { PageLink } from "@/components/shell/page-link.ts";

/**
 * A single entry of the breadcrumb trail
 */
export type BreadcrumbEntry = {
    /** The text shown for this entry */
    label: string;
    /** Where this entry links to; the last entry is never a link */
    link?: PageLink;
};

/** Hands the current page's breadcrumb to the app shell; provided by `AppShell` */
export const PageHeaderContext = createContext<(breadcrumbs: Array<BreadcrumbEntry>) => void>(() => {});

/**
 * Set the current page's breadcrumb in the shell's header row; its last entry is also the phone's top bar title
 *
 * Without it the shell shows the current section's name.
 *
 * @param breadcrumbs the trail from the section down to this page, e.g. Recipes > Pasta
 */
export function usePageHeader(breadcrumbs: Array<BreadcrumbEntry>) {
    const setBreadcrumbs = useContext(PageHeaderContext);
    const key = JSON.stringify(breadcrumbs);

    useEffect(() => {
        setBreadcrumbs(JSON.parse(key));
        return () => setBreadcrumbs([]);
    }, [setBreadcrumbs, key]);
}
