import type { LinkProps } from "@tanstack/react-router";

/**
 * A link to a page of the app, spread onto a `Link`
 */
export type PageLink = {
    /** The route to link to */
    to: LinkProps["to"];
    /** Params for `to` */
    params?: LinkProps["params"];
    /** Search params for `to` */
    search?: LinkProps["search"];
};
