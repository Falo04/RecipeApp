import type { QueryClient } from "@tanstack/react-query";
import {
    createRootRouteWithContext,
    type ErrorComponentProps,
    isRedirect,
    Navigate,
    Outlet,
} from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Heading } from "@/components/ui/heading.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Text } from "@/components/ui/text.tsx";
import type { ThemeController } from "@/theme.ts";

/**
 * The root error component
 */
function ErrorComponent(props: ErrorComponentProps) {
    const [t] = useTranslation("error-component");

    // A query whose session ran out redirects to the login
    if (isRedirect(props.error)) {
        return <Navigate {...props.error.options} />;
    }

    return (
        <div className={"flex h-screen w-full items-center justify-center"}>
            <div className={"border-border bg-card flex max-w-xl min-w-sm flex-col gap-6 rounded-lg border p-12"}>
                <Heading>{String(props.error)}</Heading>
                <Text>{t("error.description")}</Text>

                <Button className={"w-full"} onClick={() => props.reset()}>
                    Try again
                </Button>

                <Button onClick={() => history.back()}>Back</Button>
            </div>
        </div>
    );
}

/** What every route gets in its context */
export type RouterContext = {
    /** The client caching every api request */
    queryClient: QueryClient;
    /** The running theme the account page switches */
    theme: ThemeController;
};

export const Route = createRootRouteWithContext<RouterContext>()({
    component: Outlet,
    errorComponent: (err) => <ErrorComponent {...err} />,
});
