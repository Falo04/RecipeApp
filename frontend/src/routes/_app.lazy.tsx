import { createLazyFileRoute, Outlet } from "@tanstack/react-router";
import { Suspense, useEffect } from "react";
import { AppShell } from "@/components/shell/app-shell.tsx";
import { useGetMe } from "@/api/generated/endpoints";
import WS from "@/api/websockets";
import { Spinner } from "@/components/ui/spinner.tsx";

/**
 * Waits for the logged-in account, keeps the websocket open while it is there and frames every page in the app shell
 */
function AppLayout() {
    const { data: account } = useGetMe();

    useEffect(() => {
        if (!account) return;

        WS.connect();
        return () => WS.disconnect();
    }, [account?.uuid]);

    if (!account) {
        return (
            <div className={"flex h-screen items-center justify-center"}>
                <Spinner />
            </div>
        );
    }

    return (
        <AppShell>
            <Suspense>
                <Outlet />
            </Suspense>
        </AppShell>
    );
}

export const Route = createLazyFileRoute("/_app")({
    component: AppLayout,
});
