import type React from "react";
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRootRouteWithContext, createRouter, RouterProvider } from "@tanstack/react-router";
import i18next from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { getGetMeQueryKey, type SimpleUser } from "@/api/generated/endpoints.ts";
import type { RouterContext } from "@/routes/__root.tsx";
import { startTheme, type ThemeController } from "@/theme.ts";

const englishNamespaces = Object.fromEntries(
    Object.entries(
        import.meta.glob<{ default: Record<string, unknown> }>("../../public/locales/en/*.json", { eager: true }),
    ).map(([path, module]) => [path.replace(/^.*\/(.+)\.json$/, "$1"), module.default]),
);

/** The account the rendered app is logged in as */
export const TEST_ACCOUNT: SimpleUser = {
    uuid: "00000000-0000-0000-0000-000000000001",
    name: "Ada Lovelace",
    email: "ada@example.org",
};

/**
 * Render `ui` as the only page of a router, logged in as {@link TEST_ACCOUNT}, with every English namespace
 *
 * @param ui what every path of the router shows
 * @param path where the router starts
 * @param theme the theme in the router context, by default one on a detached root element
 * @returns the router (to inspect the location), the query client (to inspect the cache) and the i18n instance
 */
export function renderApp(ui: React.ReactNode, path: string = "/", theme?: ThemeController) {
    const queryClient = new QueryClient();
    queryClient.setQueryData(getGetMeQueryKey(), TEST_ACCOUNT);

    const i18n = i18next.createInstance();
    void i18n.use(initReactI18next).init({
        lng: "en",
        resources: { en: englishNamespaces },
        initAsync: false,
        interpolation: { escapeValue: false },
    });

    const router = createRouter({
        routeTree: createRootRouteWithContext<RouterContext>()({ component: () => ui }),
        context: {
            queryClient,
            theme:
                theme ??
                startTheme({
                    storage: localStorage,
                    darkQuery: { matches: false, addEventListener: () => {} } as unknown as MediaQueryList,
                    root: document.createElement("html"),
                }),
        },
        history: createMemoryHistory({ initialEntries: [path] }),
    });

    render(
        <I18nextProvider i18n={i18n}>
            <QueryClientProvider client={queryClient}>
                <RouterProvider router={router} />
            </QueryClientProvider>
        </I18nextProvider>,
    );

    return { router, queryClient, i18n };
}
